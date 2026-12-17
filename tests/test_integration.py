"""The student page is served at / and gets the response shape it expects from /api/match."""

import shutil
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import app.main as main
from app.pathways import import_all

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture()
def client(tmp_path, monkeypatch):
    r = tmp_path / "root"
    shutil.copytree(ROOT / "sources", r / "sources")
    shutil.copytree(ROOT / "pathways", r / "pathways")
    db = tmp_path / "t.sqlite3"
    import_all(r, db)
    monkeypatch.setattr(main, "DB", db)
    return TestClient(main.app)


def test_student_page_is_served_at_root(client):
    r = client.get("/")
    assert r.status_code == 200 and 'id="interests"' in r.text
    assert client.get("/app.js").status_code == 200


@pytest.mark.parametrize("interests", [
    "fixing computers and helping people",
    "helping people troubleshoot computers",
])
def test_match_returns_the_fields_the_student_page_needs(client, interests):
    m = client.get("/api/match", params={"q": interests}).json()["matches"]
    assert m and m[0]["title"].startswith("IT support")
    assert m[0]["reason"] and "[BLS" not in m[0]["reason"]
    assert all(s["url"].startswith("https://www.bls.gov/") for s in m[0]["sources"])


@pytest.mark.parametrize("interests", ["baking bread", "walking"])
def test_no_match_returns_empty_list(client, interests):
    assert client.get("/api/match", params={"q": interests}).json()["matches"] == []


def test_api_routes_still_win_over_the_page(client):
    assert client.get("/try").status_code == 200
    assert client.get("/health").json() == {"ok": True}


def test_catalog_returns_all_six_reviewed_careers(client):
    catalog = client.get("/api/catalog").json()
    assert len(catalog) == 6
    assert all(c["status"] == "published" and c["reviewer"] for c in catalog)
    for entry in catalog:
        profile = client.get("/api/pathways/" + entry["id"])
        assert profile.status_code == 200
        content = profile.json()
        assert content["reviewer"] and content["sections"]
        assert all(s["kind"] == "judgment" or s["sources"] for s in content["sections"])
    assert client.get("/api/pathways/not-a-career").status_code == 404


def test_draft_content_stays_private(tmp_path, monkeypatch):
    import re
    root = tmp_path / "draft-fixture"
    shutil.copytree(ROOT / "sources", root / "sources")
    shutil.copytree(ROOT / "pathways", root / "pathways")
    draft = root / "pathways/data-analyst.md"
    draft.write_text(re.sub(r"^status:.*$", "status: draft", draft.read_text(), flags=re.M))
    db = tmp_path / "draft.sqlite3"
    import_all(root, db)
    monkeypatch.setattr(main, "DB", db)
    client = TestClient(main.app)
    row = next(c for c in client.get("/api/catalog").json() if c["id"] == "PW-DATA")
    assert row["status"] == "draft"
    assert set(row) == {"id", "title", "status"}
    assert client.get("/api/pathways/PW-DATA").status_code == 404
