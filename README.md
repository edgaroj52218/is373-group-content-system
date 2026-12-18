# Pathways — Career Pathway Explorer

An interactive career exploration and learning-planning app for undergraduate IT students. Discover career paths based on interests, compare reviewed occupational research, identify topics to practice, and work toward a portfolio project through a personalized roadmap.

**NJIT IS373 · Group Content System**

[Enhanced student demo](https://pathways.fwang-is373.lol/) · [Original group-hosted demo](https://pathways.mohammedhammoudeh.duckdns.org/) · [Run locally](#run-locally) · [Architecture](#how-it-works) · [Review and publishing](#review-and-publishing) · [Improve](#improve) · [Original course plan](#plan-historical-project-record)

## Student experience

- **Discover:** enter interests or use the guided activity and optional work-preference questions. See up to three ranked, source-backed search matches with explanations; preference reflections do not alter the ranking.
- **Explore:** browse and filter six published career pathways: Software Developer, SOC Analyst, Data Analyst, Cloud Engineer, IT Support Specialist, and Network Administrator.
- **Career profiles:** read reviewed duties, education, pay, employment outlook, attribution, occupational limitations, and original citations. Illustrative workdays and learning suggestions are distinguished from sourced occupational claims.
- **Compare:** select up to three careers, view their education and outlook, compare starter skills and project ideas, and inspect the underlying evidence.
- **My roadmap:** save careers, choose an active plan, track eight career-specific research and project steps, and see the next unfinished milestone. A shared 22-topic, four-level self-reported skills inventory connects to supplemental resources and practice suggestions.
- **Saved careers:** resume a roadmap, track progress, save optional public project links, export/import a local JSON backup, or print the selected roadmap.

Progress stays in the browser; no accounts or additional backend services are required. Recommendations are research starting points, not aptitude assessments, hiring requirements, or guarantees of employment. Pay and outlook retain the original reference periods and occupational caveats.

## Team contributions

| Member | System contribution | Career pathways |
| --- | --- | --- |
| Mohamad Hammoudeh | Original source registration, content importer, TF-IDF match API, and backend hosting. | SOC Analyst and IT Support |
| Edgar Ojeda | Original student search, result explanations, source navigation, usability checks, and incidental single-term matching safeguard. | Network and Computer Systems Administrator and Software Developer |
| Fangze Wang | Editorial review and publication workflow, citation checks, independent backup deployment, final integration, and dashboard/learning-workspace enhancements. | Data Analyst and Cloud Engineer |

The enhanced frontend builds on the original team system and preserves its source records, reviewed material, matching engine, publication rules, and original commit history. See [final integration](docs/final-integration.md) and [the original course plan](#plan-historical-project-record) for ownership and historical review evidence.

## How it works

```text
Registered BLS sources + independently reviewed Markdown
                      |
              Citation-validating importer
                      |
             SQLite section-level TF-IDF index
                      |
            FastAPI match / catalog / profile API
                      |
           Responsive vanilla HTML, CSS, JavaScript
                      |
      Browser-local saved careers, skills and roadmaps
```

1. **Register the source:** the [manifest](sources/manifest.json) tracks publishers, URLs, reuse terms, and date checked. Current occupational sources come from the U.S. Bureau of Labor Statistics (BLS).
2. **Review the content:** each factual section cites registered source IDs. Authors label judgments and experience separately; an independent teammate reviews the content before publication.
3. **Import and rank:** the importer validates citations and publication metadata, storing section-level TF-IDF vectors in SQLite. Cosine similarity ranks pathways by their best-matching section (threshold 0.06); the matcher excludes unpublished and weakly relevant results and guards against incidental single-term prose matches.
4. **Explain and explore:** the API returns the matched section, overlapping interest terms, cited facts and original links. The student interface exposes the reviewed profiles, comparison and planning tools without modifying the retrieval corpus.

## Review and publishing

Pathway Markdown under [pathways/](pathways/) uses `status` and `reviewer` fields. Publication requires a reviewer other than the author. All six current pathway documents have independent reviewer metadata and publication status recorded in the integrated branch; the original drafts remain preserved. The importer enforces citation and publication checks.

- [Content review workflow](docs/content-review.md)
- [Final integration and independent-review record](docs/final-integration.md)
- [Original source register](career-pathway/sources.md)
- [IT Support publication PR](https://github.com/edgaroj52218/is373-group-content-system/pull/1)
- [Editorial workflow PR](https://github.com/edgaroj52218/is373-group-content-system/pull/2)

## Run locally

From the repository root (Python 3.12 recommended):

```sh
python -m pip install -r requirements.txt
python -m pytest -q
python -m app.importer
python -m uvicorn app.main:app --reload
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) for the full student experience. The [API test page](http://127.0.0.1:8000/try) and [OpenAPI documentation](http://127.0.0.1:8000/docs) are also available.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/match?q=...` | Ranked published matches, explanations, and citations |
| `GET /api/catalog` | Career directory; unpublished entries expose only title, ID, and status |
| `GET /api/pathways/{id}` | Independently published profile sections with citations |
| `GET /api/import-record` | Imported content and publication counts |
| `GET /api/chunks/{chunk_id}` | Source trace and section vector metadata |
| `GET /api/sources` | Registered source records |
| `GET /health` | Service health |

The existing [Dockerfile](Dockerfile) and [Compose configuration](compose.yaml) support deployment via Traefik. The original Compose configuration is tied to the original group host and its external proxy network; the enhanced backup deployment has separate host configuration. Deploy deliberately rather than assuming a GitHub merge updates either host.

## Verification

GitHub Actions runs the Python tests and real Chromium/Playwright dashboard checks. The [latest tested application revision](https://github.com/edgaroj52218/is373-group-content-system/actions/runs/50149931321) passed both jobs on December 17, 2026, including desktop/mobile navigation, published-content gates, search and comparison, local progress and skill migration, project tracking, and backup import/export. The browser workflow also captures desktop and mobile previews of the imported published-state dashboard.

To run browser checks locally:

```sh
python -m pip install playwright
python -m playwright install chromium
python career-pathway/tests/dashboard_check.py
```

[Frontend guide](career-pathway/frontend/README.md) · [Automated workflows](https://github.com/edgaroj52218/is373-group-content-system/actions) · [Course checks](career-pathway/checks.md)

## Hosted verification

The prior December 9, 2026 hosted check verified the original search form and IT Support result for `fixing computers and helping people`. The incidental `walking` match was recorded in [issue #5](https://github.com/edgaroj52218/is373-group-content-system/issues/5); the later integrated matching safeguard and regression checks address that limitation. The December 17 enhancement is independently tested in CI; the exact revision running on each host must be verified after deployment. Automated tests do not substitute for user testing with actual students.

Use only synthetic/general interests in tests. GET query strings may appear in server/proxy logs. Personal planning data, optional project links, and JSON backups are processed locally in the browser. Avoid entering sensitive information or private project links.

## Improve

**Review 4 — peer feedback, change, and verification**

- **Reviewer task:** enter an interest in the student-facing search and assess whether the returned career is relevant. During peer testing, Fangze Wang entered `walking`; the system suggested IT Support because a source passage described walking users through troubleshooting steps. See [issue #5 — original peer observation and acceptance checks](https://github.com/edgaroj52218/is373-group-content-system/issues/5).
- **Team decision and change:** Edgar Ojeda added a safeguard requiring an isolated matching term to appear in the pathway title or tags, rather than accepting incidental overlap in prose. This retains the explainable TF-IDF matcher, avoids introducing another model, and still permits relevant matches. See [PR #7 — fix and regression tests](https://github.com/edgaroj52218/is373-group-content-system/pull/7).
- **Verification after the change:** PR #7 reports 20 passing tests, including regressions confirming that `walking` produces no match and `helping people troubleshoot computers` returns IT Support. Subsequent integration preserved the safeguard, and [the December 17 Python and Chromium checks](https://github.com/edgaroj52218/is373-group-content-system/actions/runs/50149931321) passed. These are recorded automated retests; a separate uncoached human retry by the original reviewer is not yet documented.
- **Limitations:** the safeguard reduces incidental single-term matches but does not establish semantic understanding or universal relevance. Matching suggestions remain research starting points; automated checks are not a substitute for human usability testing.

| Shared evidence | Link |
| --- | --- |
| Repository and working demos | [Repository](https://github.com/edgaroj52218/is373-group-content-system) · [Enhanced demo](https://pathways.fwang-is373.lol/) · [Original group demo](https://pathways.mohammedhammoudeh.duckdns.org/) |
| Setup and architecture | [Run locally](#run-locally) · [How it works](#how-it-works) |
| Sources and editorial decisions | [Source manifest](sources/manifest.json) · [Review and publishing](#review-and-publishing) · [Independent-review record](docs/final-integration.md) |
| Checks and changes | [Issue #5](https://github.com/edgaroj52218/is373-group-content-system/issues/5) · [PR #7](https://github.com/edgaroj52218/is373-group-content-system/pull/7) · [Verification](#verification) · [Final enhancement PR #10](https://github.com/edgaroj52218/is373-group-content-system/pull/10) |
| Individual ownership | [Team contributions](#team-contributions) |

## Plan (historical project record)

The original Review 1 plan below is preserved for course evidence. Its pending items and planned scope describe the project's state at the time, not the current release.

**Review 1 · Educational content publishing · Revised December 6, 2026**

The team changed the project from a Linux networking lab guide to career exploration. The [previous Linux networking plan](plan-linux-networking.md) preserves the original proposal. Confirmation of any instructor approval required for the scope change is pending.

| Review material | Location |
| --- | --- |
| Student journey | [Search sketch](career-pathway/sketch.md) |
| Original sources, dates, and reuse | [Career source register](career-pathway/sources.md) |
| Career content | [Network and systems administration draft](career-pathway/pathways/network-systems-administrator.md) · [Software development draft](career-pathway/pathways/software-developer.md) |
| Observations and planned acceptance checks | [Checks and evidence](career-pathway/checks.md) |
| Peer question and decision | [Peer review record](career-pathway/peer-review.md) |

### Reader, problem and useful task

An undergraduate IT student has interests but may struggle to map them to job titles or judge the credibility of career information. The student enters a short interest description, compares up to three pathways and their match explanations, and opens an original source before choosing one pathway to research further. The initial scope is six reviewed career pages, one search screen, one matching endpoint, and one GitHub publishing workflow.

### Search decision

| Approach | Fit | Limitation |
| --- | --- | --- |
| TF-IDF with cosine similarity | Weighted terms and plain-language career tags make a small index and help explain matching evidence. | Matches can miss synonyms and context. |
| Dense semantic search | Embeddings can match interests and career descriptions with different wording. | Adds model setup and evaluation and makes individual matches harder to explain. |
| Graph search | Explicit career, skill, and source relationships support structured browsing. | Requires curated relationships and a way to map free-text interests to nodes. |

The first release uses TF-IDF because the six-page corpus is small and reviewers can inspect the matching terms and sections. Low-scoring searches return an empty result. The peer walkthrough will test whether alternate student phrasing warrants changing the tags or revisiting the search approach. [Method references](career-pathway/sources.md#search-method-references)

### User stories and acceptance checks

| User story | Acceptance check | Owner | Reviewer |
| --- | --- | --- | --- |
| As a student, I want to enter interests and see career options. | A synthetic networking query shows up to three ranked pathways. Blank and no-match states give clear feedback. | Edgar | Mohamad |
| As a student, I want to understand why a result fits and verify its source. | Each result gives a reason and a clickable original source. A reviewer can verify the supporting section. Keyboard navigation and the 360px layout pass. | Edgar | Fangze |
| As an importer, I want matching to use reviewed, cited content. | A valid page imports with source and chunk IDs. The importer rejects a page with a missing citation, and searches exclude unpublished pages. | Mohamad | Fangze |
| As a reviewer, I want to correct a pathway before publication. | A teammate reviews a page they did not write, records a concern, and verifies the author’s revision in the pull request before publication. | Fangze | Edgar |

### Source trace and shared task

1. **Source and draft.** The BLS handbook lists a May 2025 U.S. median annual wage of $99,130 for network and computer systems administrators. The team’s draft carries the value, date, and original link. The source was checked December 6, 2026. Independent citation review is pending. [BLS handbook](https://www.bls.gov/ooh/computer-and-information-technology/network-and-computer-systems-administrators.htm) · [Pathway draft](career-pathway/pathways/network-systems-administrator.md)
2. **Review and import.** A teammate verifies the occupation, claim, and reference period in a pull request. After publication, the importer uses the registered source ID to validate and store the cited section. The demonstration will record the reviewed revision, source ID, and chunk ID.
3. **Search and verify.** A student searches for `network troubleshooting and servers`. The reviewer traces the returned match and source link back to the approved draft and handbook. This end-to-end trace is planned.

The shared task is to take a teammate’s page through citation review, revision, publication, and import, then demonstrate the approved content through the student-facing search. Each member contributes two pages and reviews a teammate’s work.

### Checks, privacy and peer feedback

Recorded checks include BLS source verification and an isolated browser test using simulated API responses. Planned checks include the live API, keyboard source navigation, physical-phone usability, and server log handling. Test with synthetic interests and keep private data out of screenshots and review records. [Checks and evidence](career-pathway/checks.md)

Measure whether students can enter a synthetic interest, choose a relevant result from the first three, explain its match, and open the supporting source without help. The target is at least four successful attempts out of five, recorded in an anonymous spreadsheet.

The vocabulary assumption still needs a peer walkthrough. Record the peer’s observation, GitHub issue, team decision, and resulting change or retest in the [peer review record](career-pathway/peer-review.md).

### Changes and AI assistance

- **December 2, 2026.** The original Linux networking plan defined a lab troubleshooting task. [Archived plan](plan-linux-networking.md)
- **December 6, 2026.** The revised Plan defined the career exploration task, compared search approaches, assigned ownership and review, and prepared cited drafts and a frontend prototype.
- **Next (as recorded in Plan).** Confirm occupation mappings during independent review, record the peer walkthrough, connect the frontend to the match API, and verify the hosted source trace. Hosting is optional at Plan and required at Build.
- **December 9, 2026.** Frontend integration merged in PR #4; hosted search smoke test succeeded and matching feedback was recorded in issue #5. See [Hosted verification](#hosted-verification).

ChatGPT assisted with drafting the Plan, pathway content, frontend prototype, and isolated checks. Teammates are responsible for independent source review, publication decisions, and verifying the deployed system with student tasks.
