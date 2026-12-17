"""Career Pathway Explorer: import + matching API, and it serves Edgar's student page at /."""

import json
import os
import re
from html import escape
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from app.pathways import connect, match

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = Path(os.environ.get("FRONTEND_DIR", ROOT / "career-pathway" / "frontend"))
DB = Path(os.environ.get("APP_DB", ROOT / "data" / "pathways.sqlite3"))
app = FastAPI(title="Career Pathway Explorer")


@app.get("/api/match")
def api_match(q: str):
    q = q.strip()[:300]
    results = match(DB, q)
    return {"interests": q, "results": results,
            "matches": [for_student(r) for r in results],
            "message": None if results else
            "No published pathway matches these interests closely enough yet."}


def for_student(r: dict) -> dict:
    """The shape Edgar's page reads: title, a one-line reason, and source links."""
    text = re.sub(r"\s*\[[A-Z0-9-]+\]", "", r["matched_text"]).strip()
    text = re.sub(r"^Author's (judgment|experience), not a sourced fact:\s*", "", text)
    first = re.split(r"(?<=[.!?])\s", text, maxsplit=1)[0]
    terms = ", ".join(r.get("matched_terms", [])[:5])
    prefix = f"Matched interest terms: {terms}. " if terms else ""
    label = "Team perspective: " if r.get("matched_kind") == "judgment" else ""
    return {"id": r["pathway_id"], "title": r["title"],
            "reason": f'{prefix}{label}{first}', 
            "sources": [{"title": s["title"], "url": s["url"]} for s in r["sources"]]}


@app.get("/api/pathways")
def api_pathways():
    with connect(DB) as c:
        return [dict(r) | {"raw": None} for r in c.execute(
            "SELECT id,title,status,author,reviewer,tags FROM pathways ORDER BY id")]


@app.get("/api/catalog")
def api_catalog():
    """Career directory: drafts expose planned titles only, never their content."""
    with connect(DB) as c:
        records = []
        for row in c.execute("SELECT id,title,status,author,reviewer,tags FROM pathways ORDER BY id"):
            record = {"id": row["id"], "title": row["title"], "status": row["status"]}
            if row["status"] == "published":
                record.update(tags=row["tags"], author=row["author"], reviewer=row["reviewer"])
                sections = c.execute(
                    "SELECT heading,text FROM chunks WHERE pathway_id=? AND kind='sourced'",
                    (row["id"],)).fetchall()
                intro = next((r["text"] for r in sections if r["heading"].lower() in
                              ("career overview", "what the job is", "what the role involves")), "")
                record["summary"] = re.sub(r"\s*\[[A-Z0-9-]+\]", "", intro).strip()
            records.append(record)
        return records


@app.get("/api/pathways/{pathway_id}")
def api_pathway_detail(pathway_id: str):
    """Read a published career and its actual reviewed sections and citations."""
    with connect(DB) as c:
        row = c.execute(
            "SELECT id,title,status,author,reviewer,tags FROM pathways WHERE id=? AND status='published'",
            (pathway_id,)).fetchone()
        if row is None:
            raise HTTPException(404, detail="Published pathway not found")
        sections = []
        for chunk in c.execute("SELECT id,heading,text,cites,kind FROM chunks WHERE pathway_id=? ORDER BY rowid",
                               (pathway_id,)):
            cites = json.loads(chunk["cites"])
            sources = [dict(r) for sid in cites
                       for r in c.execute("SELECT * FROM sources WHERE id=?", (sid,))]
            sections.append({"id": chunk["id"], "heading": chunk["heading"],
                             "text": chunk["text"], "kind": chunk["kind"], "sources": sources})
        return dict(row) | {"sections": sections}


@app.get("/api/sources")
def api_sources():
    with connect(DB) as c:
        return [dict(r) for r in c.execute("SELECT * FROM sources ORDER BY id")]


@app.get("/api/import-record")
def api_import_record():
    with connect(DB) as c:
        r = c.execute("SELECT v FROM meta WHERE k='import_record'").fetchone()
    return json.loads(r["v"]) if r else {"imported": False}


@app.get("/api/chunks/{chunk_id:path}")
def api_chunk(chunk_id: str):
    with connect(DB) as c:
        r = c.execute("SELECT * FROM chunks WHERE id=?", (chunk_id,)).fetchone()
    if r is None:
        raise HTTPException(404)
    vec = json.loads(r["vector"])
    return {"id": r["id"], "pathway_id": r["pathway_id"], "heading": r["heading"],
            "text": r["text"], "cites": json.loads(r["cites"]), "kind": r["kind"],
            "vector_terms": len(vec),
            "top_vector_weights": dict(sorted(vec.items(), key=lambda kv: -kv[1])[:10])}


@app.get("/try", response_class=HTMLResponse)
def try_page(q: str = ""):
    """Plain test page for the matching API (not the team's styled UI)."""
    body = ""
    if q:
        res = match(DB, q[:300])
        for r in res:
            srcs = "".join(f"<li><a href='{escape(s['url'])}'>{escape(s['title'])}</a> "
                           f"(checked {escape(s['checked'])})</li>" for s in r["sources"])
            facts = "".join(f"<p><b>{escape(f['heading'])}:</b> {escape(f['text'])}</p>"
                            for f in r["facts"])
            body += (f"<section><h2>{escape(r['title'])}</h2><p>score {r['score']} · matched "
                     f"<code>{escape(r['matched_chunk'])}</code> · reviewed by "
                     f"{escape(r['reviewer'])}</p>{facts}<p>Sources:</p><ul>{srcs}</ul></section>")
        body = body or "<p>No published pathway matches these interests closely enough yet.</p>"
    return f"""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Pathway match test</title>
<body style="font-family:system-ui;max-width:760px;margin:24px auto;padding:0 16px;line-height:1.5">
<h1>Pathway match (API test page)</h1><form><label for="q">Your interests</label><br>
<input id="q" name="q" value="{escape(q)}" style="width:100%;padding:8px" maxlength="300">
<button>Match</button></form>{body}</body></html>"""


@app.get("/health")
def health():
    return {"ok": True}


# Edgar's student page. Mounted last, so every API route above takes priority.
if FRONTEND.is_dir():
    app.mount("/", StaticFiles(directory=FRONTEND, html=True), name="frontend")
