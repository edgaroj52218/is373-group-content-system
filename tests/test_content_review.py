import re
import shutil
from pathlib import Path

import pytest

from app.pathways import ImportError_, import_all, match

ROOT = Path(__file__).resolve().parent.parent


@pytest.mark.parametrize("status", ["draft", "approved", "published"])
def test_publication_visibility(tmp_path, status):
    root = tmp_path / "content"
    shutil.copytree(ROOT / "sources", root / "sources")
    (root / "pathways").mkdir()

    page = (ROOT / "pathways/data-analyst.md").read_text()
    page = re.sub(r"^status:.*$", f"status: {status}", page, flags=re.M)
    reviewer = "Independent Reviewer" if status != "draft" else ""
    page = re.sub(r"^reviewer:.*$", f"reviewer: {reviewer}", page, flags=re.M)

    (root / "pathways/data-analyst.md").write_text(page)

    db = tmp_path / "test.sqlite3"
    result = import_all(root, db)
    matches = match(db, "data statistics charts spreadsheets")

    if status == "published":
        assert result["published"] == 1
        assert matches
        assert matches[0]["pathway_id"] == "PW-DATA"
        assert matches[0]["reviewer"] == "Independent Reviewer"
        assert matches[0]["sources"]
    else:
        assert result["published"] == 0
        assert matches == []


def test_publication_requires_reviewer(tmp_path):
    root = tmp_path / "content"
    shutil.copytree(ROOT / "sources", root / "sources")
    (root / "pathways").mkdir()

    page = (ROOT / "pathways/cloud-engineer.md").read_text()
    page = re.sub(r"^status:.*$", "status: published", page, flags=re.M)
    page = re.sub(r"^reviewer:.*$", "reviewer:", page, flags=re.M)
    (root / "pathways/cloud-engineer.md").write_text(page)

    with pytest.raises(ImportError_, match="published pages need a reviewer"):
        import_all(root, tmp_path / "test.sqlite3")
