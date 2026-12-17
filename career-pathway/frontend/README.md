# Student-facing frontend prototype

Owner: Edgar. Reviewer: Mohamad (API) and Fangze (content/accessibility). This is a standalone vanilla HTML/CSS/JS draft, not yet part of the hosted application.

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1`, then open `http://localhost:8000/career-pathway/frontend/`. The static server does not provide the match API: a search should show an unavailable message, not invented results. Stop the server with Ctrl+C.

## Proposed API contract (not confirmed)

Same-origin `GET /api/match?q=network+troubleshooting`. The frontend expects this illustrative response shape; the example is a test fixture, not a real match result:

```json
{"matches":[{"title":"Network and Computer Systems Administrator","reason":"Network maintenance overlaps the query.","sources":[{"title":"BLS: Network and Computer Systems Administrators","url":"https://www.bls.gov/ooh/computer-and-information-technology/network-and-computer-systems-administrators.htm"}]}]}
```

The frontend preserves API order, shows at most three results, rejects missing or malformed citations, uses textContent for returned text and accepts HTTPS BLS links only. This is URL validation, not proof that the source supports the claim. If O*NET is approved, update the allowlist after review. The server must exclude drafts and low-relevance matches and return `{"matches":[]}` for no match. Confirm all field names, score/threshold behavior, source IDs, deployment routing and content import format with Mohamad. Adapt the single `normalize` function once the real response is available. Serve frontend assets through the same origin as the API (or explicitly configure a trusted reverse proxy); don't bypass CORS. No database changes are required from Edgar.

## Privacy

No login, storage or analytics in this frontend. Only general interests should be submitted. GET query strings can be recorded in server/proxy logs; Mohamad must verify logging and retention, avoid storing raw queries, and use HTTPS in deployment. Frontend requests set `cache: no-store` but server-side protections still need verification. Use synthetic queries for testing. No student personal details in issues or screenshots.

## Tests

See [checks](../checks.md). Browser fixture tests: from repository root, with Python Playwright and Chromium installed, run `python career-pathway/tests/frontend_check.py`. If Playwright's bundled browser is missing, run `python -m playwright install chromium` first. Test injects a mock fetch response and never contacts the live backend.

## Dashboard enhancement (December 17, 2026)

The integrated vanilla frontend now includes Discover, Explore, profile, Compare, My roadmap, Saved, and About views. It uses the same search form and matching API. The additive `GET /api/catalog` endpoint supplies published summaries and metadata (draft/approved entries expose only planned titles/status), and `GET /api/pathways/{id}` returns published sections and per-section original citations. Saved IDs, comparison selections, and preparation checklist progress are stored locally in the browser. The interest guide submits selected activities to the original matching endpoint.

The enhancement incorporates the previously deployed six-pathway integration (commit `bdf099c`), retaining the original reviewed Markdown, source manifest, review documentation, and tests. All six careers were previously published with independently recorded reviewer metadata. The original Edgar-authored drafts under `career-pathway/pathways/` remain unchanged. Future publication still follows the existing editorial workflow.

The TF-IDF matcher retains Edgar's existing cosine ranking and safeguard against incidental one-word overlaps in section prose. Match explanations now identify actual overlapping query terms and distinguish team perspectives. The existing `matches` response remains compatible and adds the pathway ID.

Run `python -m app.importer` and `python -m uvicorn app.main:app --reload` from the root. Open the local root URL, not the standalone static prototype, to exercise the catalog and profiles. Every feature uses the existing backend; no new service or framework is required.

### Personal preparation workspace

The six reviewed careers now have separate starter projects and eight planning steps each (the original four research steps, plus four project steps). The shared 22-topic skills inventory is self-reported; it highlights unmarked suggested learning topics, not minimum hiring requirements, assessed proficiency, or a prediction of employability. The same skill selections are reflected across saved career plans, profiles, and comparison summaries. All preferences, progress, and selected topics stay in this browser. Existing numeric checklist IDs are preserved, while project step IDs are scoped to an individual career. Removing a saved career hides its plan but does not erase previously completed steps.

Comparison presents concise career summaries derived from the published profiles first, then links to the full reviewed evidence (including the original citations, occupational caveats, and attributed team perspectives). Planning guidance lives separately in the frontend, never in the matching index, source manifest, or publication records. New careers can be browsed and saved with the generic research checklist even before optional starter guidance is added. See the [content expansion queue](../../docs/content-expansion-queue.md) for suggested future review work.

### Supplemental student learning workspace

All six existing care paths now have a four-part illustrative workday, four project deliverables, and an optional public HTTPS project link. These are supplemental examples derived from the team's descriptions; they do not alter the reviewed publication corpus. An optional five-question work-preference guide adds reflection prompts **after** the original TF-IDF match; preferences neither change the retrieval score nor indicate aptitude. The selected activity keywords still use the original API.

The 22 shared learning topics have four self-reported levels (Not started, Learning, Familiar, Practiced), with an original-source tutorial or reference and suggested practice activity for every topic. Previous binary familiar selections migrate to level 2, not level 3. Resource links were checked against provider pages on December 17, 2026; third-party learning resources are not occupational evidence, and access or service terms may change. Users can open the resource in a new tab; no external content is fetched or embedded by Pathways.

Students can export a versioned JSON backup, import it into another browser with an additive merge, or print the selected roadmap and learning resources. Imports only merge recognized published career records and valid step/skill/deliverable IDs; previously existing skill levels and valid project links take precedence. Files are size limited, validated locally, and never uploaded. Links must be HTTPS without embedded credentials. No accounts, database changes, personal records, or additional services were introduced.
