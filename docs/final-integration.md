# Final integration: six-pathway import and guarded matching

The integration branch begins at Edgar Ojeda's PR #7 head commit `6bc8c4b` and therefore retains his incidental single-term safeguard and tests. PR #7 is still independently attributable to Edgar; this integration does not replace his original contribution.

The existing importer reads `pathways/*.md`. Two original Edgar drafts remain under `career-pathway/pathways/`; adapted versions now live under `pathways/` with source IDs, importer-compatible metadata and section citations. The original drafts are unchanged. New BLS manifest entries record the source URLs and original December 6 check dates. Adaptation is not approval.

The imported library contains six pathways. A pathway appears in student search only if its status is `published`, with independent reviewer evidence recorded in GitHub. Four pathways are now authorized for publication on this branch. Fangze Wang confirmed independent approval of Edgar's Software Developer and Network Administrator pages and Mohamad's SOC Analyst page on December 10, 2026. IT Support retains its existing publication metadata. Data Analyst and Cloud Engineer remain drafts pending independent teammate approval. Live publication is not yet verified.

## Independent-review queue

- Data Analyst and Cloud Engineer (Fangze): Edgar or Mohamad must independently review.
- Record the reviewer confirmations in the integration PR before merge.

After actual review, the reviewer should record their approval in a PR, fill in the exact reviewer name, change status to `approved` or `published` as appropriate, and merge the content. Never fill reviewer metadata in anticipation of approval.

## Checks

```sh
python -m pip install -r requirements.txt
python -m pytest -q
python -m app.importer
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Verify `/api/import-record`: six imported pathways; `published` is the real reviewed subset. Check `/api/match?q=walking` returns no matches, `?q=helping%20people%20troubleshoot%20computers` returns IT Support, unrelated interests produce no matches, and source links are BLS. For broader searches, more than one result requires more than one independently published relevant pathway.

The deployment currently uses a backup Compose project. Do not restart Traefik, change other containers, or assume the live site reflects this PR until verified after a deliberate deployment.
