"""Trusted import command (server shell only): python -m app.importer"""

import json
import os
import sys
from pathlib import Path

from app.pathways import ImportError_, import_all

ROOT = Path(__file__).resolve().parent.parent
if __name__ == "__main__":
    db = Path(os.environ.get("APP_DB", ROOT / "data" / "pathways.sqlite3"))
    try:
        print(json.dumps(import_all(ROOT, db), indent=2))
    except ImportError_ as e:
        print(f"IMPORT REFUSED: {e}", file=sys.stderr)
        sys.exit(1)
