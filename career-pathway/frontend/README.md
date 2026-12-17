# Student-facing Pathways dashboard

Original frontend: Edgar Ojeda (API review: Mohamad Hammoudeh; content/accessibility review: Fangze Wang). Dashboard and learning-workspace enhancements: Fangze Wang. The integrated frontend is served at `/` by FastAPI, uses vanilla HTML/CSS/JavaScript, and retains the original matching endpoint and citation checks.

## Run and test

Run from the repository root:

```sh
python -m pip install -r requirements.txt
python -m app.importer
python -m uvicorn app.main:app --reload
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). A standalone static server does not provide the API and cannot exercise the integrated experience.

The same-origin `GET /api/match?q=...` response retains the original `matches` array with titles, reasons, and citations, plus pathway IDs. The frontend preserves rank order, shows at most three results, validates HTTPS BLS citation URLs, rejects invalid/missing citations, and renders text safely. URL validation alone does not prove a claim; the editorial workflow checks support.

```sh
python -m pip install playwright
python -m playwright install chromium
python career-pathway/tests/dashboard_check.py
```

The isolated fixture test at `career-pathway/tests/frontend_check.py` uses simulated API responses; the dashboard test uses a real API and temporary content records.

## Privacy

No login or account service. Saved paths, comparisons, skill levels, project progress and optional project links stay in browser localStorage. Import/export is local. GET interest queries can appear in server/proxy logs, so enter general interests only; server log retention is separate from browser-local planning.

## Dashboard enhancement (December 17, 2026)

The integrated vanilla frontend now includes Discover, Explore, profile, Compare, My roadmap, Saved, and About views. It uses the same search form and matching API. The additive `GET /api/catalog` endpoint supplies published summaries and metadata (draft/approved entries expose only planned titles/status), and `GET /api/pathways/{id}` returns published sections and per-section original citations. Saved IDs, comparison selections, and preparation checklist progress are stored locally in the browser. The interest guide submits selected activities to the original matching endpoint.

The enhancement incorporates the previously deployed six-pathway integration (commit `bdf099c`), retaining the original reviewed Markdown, source manifest, review documentation, and tests. All six current career documents contain publication status and independently recorded reviewer metadata. The original Edgar-authored drafts under `career-pathway/pathways/` remain unchanged. Future publication still follows the existing editorial workflow.

The TF-IDF matcher retains Edgar's existing cosine ranking and safeguard against incidental one-word overlaps in section prose. Match explanations now identify actual overlapping query terms and distinguish team perspectives. The existing `matches` response remains compatible and adds the pathway ID.

Run `python -m app.importer` and `python -m uvicorn app.main:app --reload` from the root. Open the local root URL, not the standalone static prototype, to exercise the catalog and profiles. Every feature uses the existing backend; no new service or framework is required.

### Personal preparation workspace

The six reviewed careers now have separate starter projects and eight planning steps each (the original four research steps, plus four project steps). The shared 22-topic skills inventory is self-reported; it highlights unmarked suggested learning topics, not minimum hiring requirements, assessed proficiency, or a prediction of employability. The same skill selections are reflected across saved career plans, profiles, and comparison summaries. All preferences, progress, and selected topics stay in this browser. Existing numeric checklist IDs are preserved, while project step IDs are scoped to an individual career. Removing a saved career hides its plan but does not erase previously completed steps.

Comparison presents concise career summaries derived from the published profiles first, then links to the full reviewed evidence (including the original citations, occupational caveats, and attributed team perspectives). Planning guidance lives separately in the frontend, never in the matching index, source manifest, or publication records. New careers can be browsed and saved with the generic research checklist even before optional starter guidance is added. See the [content expansion queue](../../docs/content-expansion-queue.md) for suggested future review work.

### Supplemental student learning workspace

All six existing career paths now have a four-part illustrative workday, four project deliverables, and an optional public HTTPS project link. These are supplemental examples derived from the team's descriptions; they do not alter the reviewed publication corpus. An optional five-question work-preference guide adds reflection prompts **after** the original TF-IDF match; preferences neither change the retrieval score nor indicate aptitude. The selected activity keywords still use the original API.

The 22 shared learning topics have four self-reported levels (Not started, Learning, Familiar, Practiced), with an original-source tutorial or reference and suggested practice activity for every topic. Previous binary familiar selections migrate to level 2, not level 3. Resource links were checked against provider pages on December 17, 2026; third-party learning resources are not occupational evidence, and access or service terms may change. Users can open the resource in a new tab; no external content is fetched or embedded by Pathways.

Students can export a versioned JSON backup, import it into another browser with an additive merge, or print the selected roadmap and learning resources. Imports only merge recognized published career records and valid step/skill/deliverable IDs; previously existing skill levels and valid project links take precedence. Files are size limited, validated locally, and never uploaded. Links must be HTTPS without embedded credentials. No accounts, database changes, personal records, or additional services were introduced.


### Final usability refinements

The career profile uses one comparison action that adds the career and opens comparison, with capacity guarded at three. The directory searches published starter skill labels as well as titles and tags. The first search result is identified as the top search match, not a predicted fit. A contextual comparison bar is visible while browsing. Reviewed education and pay sections appear prominently with their citations and occupational caveats. The active roadmap emphasizes the next incomplete step and checklist, with expandable learning resources and project deliverables, a career-focused skills inventory, and saved-career progress/resume actions.
