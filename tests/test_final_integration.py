"""Final integration checks: six importable pages, citations, review gates, and relevance."""

import json
import shutil
from pathlib import Path

import pytest

from app.pathways import connect, import_all, match

ROOT = Path(__file__).resolve().parent.parent


def test_six_careers_import_with_valid_registered_sources(tmp_path):
    root = tmp_path / "library"
    shutil.copytree(ROOT / "sources", root / "sources")
    shutil.copytree(ROOT / "pathways", root / "pathways")
    db = tmp_path / "pathways.db"
    record = import_all(root, db)
    assert record["pathways"] == 6
    assert record["sources"] == 8
    assert record["published"] == 1
    with connect(db) as conn:
        actual = {r["id"]: r["status"] for r in conn.execute("SELECT id,status FROM pathways")}
        assert len(actual) == 6
        assert actual["PW-NETWORK"] == "draft"
        assert actual["PW-SOFTWARE"] == "draft"
        assert conn.execute("SELECT COUNT(*) FROM chunks").fetchone()[0] == record["chunks"]
        for row in conn.execute("SELECT cites FROM chunks WHERE kind='sourced'"):
            ids = json.loads(row["cites"])
            assert ids
            assert all(conn.execute("SELECT 1 FROM sources WHERE id=?", (id_,)).fetchone() for id_ in ids)
    assert match(db, "programming applications debugging") == []
    assert match(db, "network administrator Linux servers") == []
    assert match(db, "walking") == []
    assert match(db, "baking sourdough bread") == []
    assert match(db, "helping people troubleshoot computers")[0]["pathway_id"] == "PW-SUPPORT"


def test_reviewed_career_specific_and_broad_queries_can_return_multiple(tmp_path):
    root = tmp_path / "library"
    shutil.copytree(ROOT / "sources", root / "sources")
    shutil.copytree(ROOT / "pathways", root / "pathways")
    # Test-only status fixtures, not publication approval or production metadata.
    for name in ("software-developer.md", "network-systems-administrator.md"):
        p = root / "pathways" / name
        raw = p.read_text().replace("status: draft", "status: published").replace(
            "reviewer:\n", "reviewer: Synthetic Test Reviewer\n"
        )
        p.write_text(raw)
    db = tmp_path / "test.db"
    import_all(root, db)
    assert any(r["pathway_id"] == "PW-SOFTWARE" for r in match(db, "software programming and debugging"))
    assert any(r["pathway_id"] == "PW-NETWORK" for r in match(db, "network administration and servers"))
    results = match(db, "troubleshooting computers networks servers", k=6)
    assert len({r["pathway_id"] for r in results}) >= 2
    assert all(r["sources"] and all(s["url"].startswith("https://www.bls.gov/") for s in r["sources"]) for r in results)
