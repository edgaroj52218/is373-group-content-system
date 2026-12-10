# Career Pathway Explorer

Career Pathway Explorer helps undergraduate IT students turn their interests into career options they can research. A student enters an interest such as `network troubleshooting and servers`, reviews up to three suggested pathways, reads why each one matched, and opens the original source behind a claim.

**NJIT IS373 · Group Content System**

[Live demo](https://pathways.mohammedhammoudeh.duckdns.org/) · [Hosted verification](#hosted-verification) · [Review 1 Plan](#plan) · [Run locally](#run-locally) · [Frontend prototype](career-pathway/frontend/README.md) · [Review and publishing](#review-and-publishing)

## Team contributions

| Member | System contribution | Career pathways | Independent review |
| --- | --- | --- | --- |
| Mohamad Hammoudeh | Registers original sources, builds the content importer and TF-IDF match API, and maintains backend hosting. | SOC Analyst and IT Support | Fangze reviews sources and import. Edgar reviews the API integration. |
| Edgar Ojeda | Builds student search, result explanations, and source links, and checks keyboard and phone usability. | Network and Computer Systems Administrator and Software Developer | Mohamad reviews the API integration. Fangze reviews content and accessibility. |
| Fangze Wang | Defines the GitHub pull-request review and publishing workflow, citation checklist, and review evidence. | Data Analyst and Cloud Engineer | Edgar reviews the workflow and content. Mohamad reviews source and import compatibility. |

## How a source reaches the student

1. **Register the source.** The manifest records the publisher, original URL, reuse terms, and date checked. Current career sources come from the U.S. Bureau of Labor Statistics (BLS). [Backend source manifest](https://github.com/edgaroj52218/is373-group-content-system/blob/main/sources/manifest.json) · [Career source register](career-pathway/sources.md)
2. **Write and review a pathway.** Factual sections cite registered source IDs. Authors label personal experience and judgments. A teammate checks the occupation, wording, figures, dates, reuse terms, and links in a pull request.
3. **Import and match.** The importer validates citations and publication metadata, then stores section-level TF-IDF vectors in SQLite. The API ranks published pathways by their best-matching section and returns up to three results. The current threshold is 0.06 cosine similarity.
4. **Explain and link.** The API returns a matched section, cited facts, and original source links. The integrated student-facing interface displays a short matching explanation and original source links. Frontend integration was merged in [PR #4](https://github.com/edgaroj52218/is373-group-content-system/pull/4).

## Review and publishing

Pathway pages use `status` and `reviewer` fields. Drafts can be reviewed in GitHub, and the matcher returns only `published` pages. Publication requires a reviewer other than the author. The author and reviewer use the pull request to record evidence, revisions, and the decision before the merged content is imported for the hosted site.

- **Publishing example.** The IT Support pathway was reviewed and marked published in Git. A hosted student search on December 9 returned IT Support; the exact deployed revision and import record still need verification. [IT Support PR](https://github.com/edgaroj52218/is373-group-content-system/pull/1)
- **Editorial workflow.** Use the pull-request template to record citation checks, independent review, and publication evidence. The Data Analyst and Cloud Engineer drafts document how their titles relate to broader BLS occupations. [Content review workflow](docs/content-review.md) · [Editorial workflow PR](https://github.com/edgaroj52218/is373-group-content-system/pull/2)

## Run locally

### Backend

From a checkout that includes the backend files, run these commands at the repository root.

```sh
python -m pip install -r requirements.txt
python -m pytest -q
python -m app.importer
python -m uvicorn app.main:app --reload
```

Open the [local student interface](http://127.0.0.1:8000/) or the [local backend test page](http://127.0.0.1:8000/try). The `GET /api/match?q=...` endpoint returns `interests`, `results`, `matches`, and `message`. A result includes the matched section, cited facts, and source links. Use synthetic interests for testing.

The configured deployment uses Traefik on the course droplet. Run the hosted smoke check from Bash with `bash scripts/hosted-check.sh https://pathways.mohammedhammoudeh.duckdns.org`. A hosted frontend smoke test has succeeded; exact deployed revision and broader verification remain outstanding. [Hosted backend test page](https://pathways.mohammedhammoudeh.duckdns.org/try) · [Smoke-check script](https://github.com/edgaroj52218/is373-group-content-system/blob/main/scripts/hosted-check.sh)

### Frontend prototype

The standalone [frontend prototype](career-pathway/frontend/README.md) includes launch instructions and an isolated Playwright test. The fixture uses a proposed `matches` and `reason` structure. The integrated backend now also provides `matches` for the student interface. The standalone prototype instructions and isolated tests remain useful; live source navigation still needs verification.

## Hosted verification

**December 9, 2026 — Fangze Wang**

| Check | Observed result |
| --- | --- |
| Open the public student interface | Loaded the interest form. |
| Search `fixing computers and helping people` | Returned one IT Support / Computer user support specialist pathway with a skills-and-qualities explanation and a BLS Computer Support Specialists link. |
| Search `walking` | Returned an incidental IT Support match; reported in [issue #5](https://github.com/edgaroj52218/is373-group-content-system/issues/5). |

These observations establish that the hosted search works for one relevant query and identify a relevance limitation. They do not establish that the linked source was opened, all pathways are published, or the full acceptance suite passed. The six-reviewed-page scope remains a team target. Further checks include source trace, unrelated queries, keyboard and phone usability, deployed revision, and a retest of issue #5 after any fix.

## Plan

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
