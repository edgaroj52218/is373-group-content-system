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


def test_match_returns_the_fields_the_student_page_needs(client):
    m = client.get("/api/match", params={"q": "fixing computers and helping people"}).json()["matches"]
    assert m and m[0]["title"].startswith("IT support")
    assert m[0]["reason"] and "[BLS" not in m[0]["reason"]
    assert all(s["url"].startswith("https://www.bls.gov/") for s in m[0]["sources"])


def test_no_match_returns_empty_list(client):
    assert client.get("/api/match", params={"q": "baking bread"}).json()["matches"] == []


def test_api_routes_still_win_over_the_page(client):
    assert client.get("/try").status_code == 200
    assert client.get("/health").json() == {"ok": True}


def test_catalog_exposes_draft_titles_but_no_draft_content(client):
    catalog = client.get("/api/catalog").json()
    assert len(catalog) == 6
    assert all(set(c) == {"id", "title", "status"} for c in catalog if c["status"] != "published")
    assert any(c["id"] == "PW-SOFTWARE" for c in catalog)
    assert any(c["id"] == "PW-NETWORK" for c in catalog)


def test_profile_only_returns_published_content(client):
    profile = client.get("/api/pathways/PW-SUPPORT")
    assert profile.status_code == 200
    content = profile.json()
    assert content["reviewer"] and content["sections"]
    assert all(s["kind"] == "judgment" or s["sources"] for s in content["sections"])
    assert client.get("/api/pathways/PW-DATA").status_code == 404
    assert client.get("/api/pathways/not-a-career").status_code == 404


def test_incidental_walking_query_does_not_match(client):
    assert client.get("/api/match", params={"q": "walking"}).json()["matches"] == []
