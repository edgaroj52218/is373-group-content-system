import json
import re
import shutil
from pathlib import Path

import pytest

from app.pathways import ImportError_, connect, import_all, match

ROOT = Path(__file__).resolve().parent.parent


def make_root(tmp_path, publish=True, edit=None):
    r = tmp_path / "root"
    shutil.copytree(ROOT / "sources", r / "sources")
    shutil.copytree(ROOT / "pathways", r / "pathways")
    for p in (r / "pathways").glob("*.md"):
        s = p.read_text()
        status = "published" if publish else "draft"
        reviewer = "reviewer: Test Reviewer" if publish else "reviewer:"
        s = re.sub(r"^status:.*$", f"status: {status}", s, count=1, flags=re.M)
        s = re.sub(r"^reviewer:.*$", reviewer, s, count=1, flags=re.M)
        if edit:
            s = edit(p.name, s)
        p.write_text(s)
    return r

@pytest.fixture()
def db(tmp_path):
    path = tmp_path / "t.sqlite3"
    import_all(make_root(tmp_path), path)
    return path


def test_import_counts_and_reimport_no_duplicates(tmp_path, db):
    with connect(db) as c:
        first = c.execute("SELECT COUNT(*) FROM chunks").fetchone()[0]
    import_all(make_root(tmp_path / "again"), db)
    with connect(db) as c:
        assert c.execute("SELECT COUNT(*) FROM chunks").fetchone()[0] == first
        expected = len(list((ROOT / "pathways").glob("*.md")))
        assert c.execute("SELECT COUNT(*) FROM pathways").fetchone()[0] == expected


@pytest.mark.parametrize("interests,expected", [
    ("I like investigating attacks and watching networks for threats", "PW-SOC"),
    ("I enjoy fixing computers and helping people with their problems", "PW-SUPPORT"),
])
def test_interests_match_expected_pathway(db, interests, expected):
    assert match(db, interests)[0]["pathway_id"] == expected


def test_every_result_shows_its_sources(db):
    for r in match(db, "security and troubleshooting"):
        assert r["sources"] and all(s["url"].startswith("https://www.bls.gov/") for s in r["sources"])


def test_unrelated_interests_return_nothing(db):
    assert match(db, "baking sourdough bread and painting") == []


def test_drafts_are_never_matched(tmp_path):
    path = tmp_path / "d.sqlite3"
    import_all(make_root(tmp_path, publish=False), path)
    assert match(path, "fixing computers and helping people") == []


def test_uncited_section_is_refused(tmp_path):
    bad = make_root(tmp_path, edit=lambda n, s: s.replace("[BLS-OOH-CSS]", "", 1)
                    if n == "it-support.md" else s)
    with pytest.raises(ImportError_, match="no \\[SOURCE\\] citation"):
        import_all(bad, tmp_path / "x.sqlite3")


def test_unknown_source_is_refused(tmp_path):
    bad = make_root(tmp_path, edit=lambda n, s: s.replace("[BLS-OOH-ISA]", "[MADE-UP]", 1))
    with pytest.raises(ImportError_, match="unknown source"):
        import_all(bad, tmp_path / "x.sqlite3")


def test_author_cannot_review_own_page(tmp_path):
    bad = make_root(tmp_path, edit=lambda n, s: s.replace(
        "reviewer: Test Reviewer", "reviewer: Mohamad Hammoudeh"))
    with pytest.raises(ImportError_, match="reviewer cannot be the author"):
        import_all(bad, tmp_path / "x.sqlite3")


def test_failed_import_leaves_database_untouched(tmp_path, db):
    bad = make_root(tmp_path / "b", edit=lambda n, s: s.replace("[BLS-OOH-ISA]", "[MADE-UP]", 1))
    with pytest.raises(ImportError_):
        import_all(bad, db)
    assert match(db, "investigating attacks")[0]["pathway_id"] == "PW-SOC"
