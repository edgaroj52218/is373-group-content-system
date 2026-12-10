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
