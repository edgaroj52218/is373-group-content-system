"""Import reviewed pathway pages and match a student's interests to them.

Representation: each section of a pathway page is a chunk with a TF-IDF vector
(word weights) stored in SQLite with its pathway ID, heading, status and the
source IDs it cites. A student's interests become a vector the same way, and
pathways are ranked by their best-matching chunk (cosine similarity).
Only pages with status "published" are ever matched.
"""

from __future__ import annotations

import json
import math
import re
import sqlite3
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

STATUSES = ("draft", "approved", "published")
MIN_SCORE = 0.06
STOP = set(
    "a an and are as at be but by can do does for from has have how i if in into is it its "
    "like love enjoy me my no not of on or our so than that the their them then there these "
    "this to too up us was we what when where which who why will with you your really "
    "want things stuff also more most very".split()
)
CITE = re.compile(r"\[([A-Z0-9-]+)\]")


class ImportError_(ValueError):
    """A pathway page broke a content rule; nothing is imported."""


def tokens(text: str) -> list[str]:
    out = []
    for w in re.findall(r"[a-z0-9]+", text.lower()):
        if w in STOP or len(w) < 2:
            continue
        for suf in ("ing", "ers", "er", "es", "s"):
            if len(w) > len(suf) + 3 and w.endswith(suf):
                w = w[: -len(suf)]
                break
        out.append(w)
    return out


def parse(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8")
    _, meta_block, body = raw.split("---", 2)
    meta = {}
    for line in meta_block.strip().splitlines():
        k, _, v = line.partition(":")
        meta[k.strip()] = v.strip()
    sections = []
    for part in re.split(r"^## ", body, flags=re.M):
        part = part.strip()
        if part:
            heading, _, text = part.partition("\n")
            sections.append((heading.strip(), text.strip()))
    return {"meta": meta, "sections": sections, "raw": raw}


def validate(page: dict, source_ids: set[str], name: str) -> None:
    m = page["meta"]
    for key in ("id", "title", "status", "author", "tags", "sources"):
        if not m.get(key):
            raise ImportError_(f"{name}: missing '{key}'")
    if m["status"] not in STATUSES:
        raise ImportError_(f"{name}: status must be one of {STATUSES}")
    if m["status"] == "published" and not m.get("reviewer"):
        raise ImportError_(f"{name}: published pages need a reviewer")
    if m.get("reviewer") and m["reviewer"] == m["author"]:
        raise ImportError_(f"{name}: the reviewer cannot be the author")
    for heading, text in page["sections"]:
        judgment = text.startswith(("Author's judgment", "Author's experience"))
        cited = set(CITE.findall(text))
        if not cited and not judgment:
            raise ImportError_(f"{name}: section '{heading}' has no [SOURCE] citation")
        unknown = cited - source_ids
        if unknown:
            raise ImportError_(f"{name}: unknown source {sorted(unknown)}")


def connect(db: Path) -> sqlite3.Connection:
    db.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db)
    conn.row_factory = sqlite3.Row
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS sources (id TEXT PRIMARY KEY, title TEXT, publisher TEXT,
            url TEXT, license TEXT, checked TEXT);
        CREATE TABLE IF NOT EXISTS pathways (id TEXT PRIMARY KEY, title TEXT, status TEXT,
            author TEXT, reviewer TEXT, tags TEXT, raw TEXT);
        CREATE TABLE IF NOT EXISTS chunks (id TEXT PRIMARY KEY, pathway_id TEXT, heading TEXT,
            text TEXT, cites TEXT, kind TEXT, vector TEXT);
        CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
        """
    )
    return conn


def import_all(root: Path, db: Path) -> dict:
    """Validate everything first; if any page fails, the database is untouched."""
    manifest = json.loads((root / "sources" / "manifest.json").read_text())["sources"]
    ids = {s["id"] for s in manifest}
    pages = []
    for p in sorted((root / "pathways").glob("*.md")):
        page = parse(p)
        validate(page, ids, p.name)
        pages.append(page)
    rows = []
    for page in pages:
        m = page["meta"]
        for heading, text in page["sections"]:
            slug = re.sub(r"[^a-z0-9]+", "-", heading.lower()).strip("-")
            kind = "judgment" if text.startswith("Author's") else "sourced"
            rows.append((f"{m['id']}#{slug}", m["id"], heading, text,
                         sorted(set(CITE.findall(text))), kind,
                         tokens(f"{m['title']} {m['tags']} {heading} {text}")))
    n = len(rows)
    df = Counter(t for r in rows for t in set(r[6]))
    idf = {t: math.log((1 + n) / (1 + c)) + 1 for t, c in df.items()}
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    with connect(db) as conn:
        for table in ("chunks", "pathways", "sources"):
            conn.execute(f"DELETE FROM {table}")
        for s in manifest:
            conn.execute("INSERT INTO sources VALUES (?,?,?,?,?,?)",
                         (s["id"], s["title"], s["publisher"], s["url"], s["license"], s["checked"]))
        for page in pages:
            m = page["meta"]
            conn.execute("INSERT INTO pathways VALUES (?,?,?,?,?,?,?)",
                         (m["id"], m["title"], m["status"], m["author"], m.get("reviewer", ""),
                          m["tags"], page["raw"]))
        for cid, pid, heading, text, cites, kind, toks in rows:
            tf = Counter(toks)
            v = {t: c / len(toks) * idf[t] for t, c in tf.items()} if toks else {}
            norm = math.sqrt(sum(x * x for x in v.values())) or 1.0
            conn.execute("INSERT INTO chunks VALUES (?,?,?,?,?,?,?)",
                         (cid, pid, heading, text, json.dumps(cites), kind,
                          json.dumps({t: round(x / norm, 6) for t, x in v.items()})))
        record = {"imported_at": now, "sources": len(manifest), "pathways": len(pages),
                  "published": sum(p["meta"]["status"] == "published" for p in pages),
                  "chunks": n}
        conn.execute("INSERT OR REPLACE INTO meta VALUES ('idf', ?)", (json.dumps(idf),))
        conn.execute("INSERT OR REPLACE INTO meta VALUES ('import_record', ?)", (json.dumps(record),))
    return record


def match(db: Path, interests: str, k: int = 3) -> list[dict]:
    """Rank PUBLISHED pathways by their best-matching chunk."""
    with connect(db) as conn:
        row = conn.execute("SELECT v FROM meta WHERE k='idf'").fetchone()
        if row is None:
            return []
        idf = json.loads(row["v"])
        toks = [t for t in tokens(interests) if t in idf]
        if not toks:
            return []
        tf = Counter(toks)
        q = {t: c / len(toks) * idf[t] for t, c in tf.items()}
        norm = math.sqrt(sum(x * x for x in q.values())) or 1.0
        q = {t: x / norm for t, x in q.items()}
        best: dict[str, dict] = {}
        for r in conn.execute(
            "SELECT c.*, p.title, p.reviewer, p.tags FROM chunks c JOIN pathways p ON p.id=c.pathway_id "
            "WHERE p.status='published'"
        ):
            v = json.loads(r["vector"])
            # Keep the original cosine ranking, but reject incidental one-word
            # matches in prose unless they overlap the reviewed career tags/title.
            overlap = set(q) & set(v)
            focus = set(tokens(f'{r["title"]} {r["tags"]}'))
            if not (overlap & focus) and len(overlap) < 2:
                continue
            score = round(sum(x * v.get(t, 0.0) for t, x in q.items()), 3)
            if score > best.get(r["pathway_id"], {}).get("score", -1):
                best[r["pathway_id"]] = {
                    "pathway_id": r["pathway_id"], "title": r["title"], "reviewer": r["reviewer"],
                    "score": score, "matched_chunk": r["id"], "matched_heading": r["heading"],
                    "matched_text": r["text"], "matched_kind": r["kind"],
                    "matched_terms": list(dict.fromkeys(
                        word.lower() for word in re.findall(r"[a-z0-9]+", interests.lower())
                        if set(tokens(word)) & overlap))}
        ranked = sorted(best.values(), key=lambda x: x["score"], reverse=True)
        out = [r for r in ranked if r["score"] >= MIN_SCORE][:k]
        for r in out:
            facts = conn.execute(
                "SELECT heading, text, cites FROM chunks WHERE pathway_id=? AND kind='sourced'",
                (r["pathway_id"],)).fetchall()
            cited = sorted({c for f in facts for c in json.loads(f["cites"])})
            r["sources"] = [dict(s) for s in conn.execute(
                f"SELECT * FROM sources WHERE id IN ({','.join('?' * len(cited))})", cited)]
            r["facts"] = [{"heading": f["heading"], "text": f["text"]} for f in facts]
    return out
