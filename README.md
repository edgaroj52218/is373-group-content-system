# Career Pathway Explorer

## Plan

**Review 1 | Educational content publishing | Revised December 6, 2026**

Shared team record: [GitHub](https://github.com/edgaroj52218/is373-group-content-system). The revised Plan is a draft on Edgar's `edgar-review1` branch until reviewed and merged. The [previous Linux networking plan](plan-linux-networking.md) remains part of this record, as do its original sketch, sources and peer-review files. The change is a team decision reported by Edgar; confirmation of any required instructor approval is pending.

| Record | Location |
|---|---|
| Sources and evidence | [Career source register](career-pathway/sources.md) |
| Student task and sketch | [Sketch](career-pathway/sketch.md) |
| Peer challenge and decision | [Peer review record](career-pathway/peer-review.md) |
| Draft career pages | [Network and systems administration](career-pathway/pathways/network-systems-administrator.md), [Software development](career-pathway/pathways/software-developer.md) |
| Frontend | [Prototype and API notes](career-pathway/frontend/README.md) |
| Checks | [Evidence and planned tests](career-pathway/checks.md) |
| Live site | Team backend reportedly hosted; actual URL and integration not yet verified in this record. Local prototype: `http://localhost:8000/career-pathway/frontend/` (planned local URL). |

### Reader, problem and useful task

Reader: an undergraduate IT student who has not settled on a career direction. Problem: the student recognizes their interests but does not know which job titles to research or whether online career claims are credible. Task: enter a short description of interests, inspect up to three relevant IT pathways and the reason for each, then open an original source and choose one pathway to research further. This is an exploration tool, not a hiring prediction or aptitude test.

Scope: six reviewed career pages, one search screen, one match endpoint and one GitHub-based publication workflow. No job applications, accounts, resumes, salary prediction or open-ended AI advice.

### Search and publication decision

| Approach | Fit | Limitation |
|---|---|---|
| Sparse vector search (TF-IDF with similarity) | A small corpus of six pages can be indexed using weighted terms; overlapping terms can support a transparent match explanation. No external embedding API is necessary. | Misses synonyms and context; scores are not probabilities or suitability ratings. |
| Dense semantic vector search | Embeddings can match differently worded interests to relevant descriptions. | Model setup, evaluation and less transparent explanations add work; semantic similarity does not ensure factual accuracy. |
| Graph search | Explicit skill-to-career and career-to-source edges support prerequisite and relationship navigation. | Curating relationships is additional work; free-text interests still need mapping to nodes. |

Choose TF-IDF sparse vector search for the initial six-page corpus. It is the approach reported as built by Mohamad; the exact weighting, score and threshold must be confirmed with him. Graph search is not needed for the first task; source relationships can be stored with each chunk. Compare against synonym queries before considering dense embeddings. See [method references](career-pathway/sources.md#search-method-references). No generative answer is necessary: reviewed content and citations are returned directly. Low or zero relevance should produce an honest no-match response, not fabricated advice.

### Team ownership and review

| Owner | Assigned work | Independent reviewer |
|---|---|---|
| Mohamad | Source manifest, citation-validating import, TF-IDF, match API, hosting; SOC analyst and IT support pages | Fangze (content/import), Edgar (API integration) |
| Edgar | Student-facing search, results, reasons, source links, keyboard and phone checks; network/systems administrator and software developer pages | Mohamad (API), Fangze (content/accessibility) |
| Fangze | Draft/review/publish workflow via PRs, review checklist, review evidence; proposed data analyst and cloud engineer pages; possible O*NET addition | Edgar (workflow/content), Mohamad (source/import compatibility) |

The two proposed career titles for Fangze require confirmation of appropriate occupation mappings before numerical claims are added. Edgar selected software developer rather than web developer for the second page; confirm with the team. Reviewers must not approve their own pages.

### Four user stories

| Story | Acceptance check (planned unless recorded otherwise) | Owner | Reviewer |
|---|---|---|---|
| As a student, I want to enter my interests and see relevant career options. | Submit a synthetic networking query; API returns ranked reviewed pages, frontend shows up to three; blank and no-match states are clear. | Edgar | Mohamad |
| As a student, I want to understand why a result fits and verify its source. | Each result has a reason derived from matching evidence and at least one clickable source; a reviewer can locate the supporting BLS section. Keyboard and 360px checks pass. | Edgar | Fangze |
| As an importer, I want only reviewed, cited pages in the searchable corpus. | Approved valid page imports with source and chunk identifiers; missing-citation page is rejected and unpublished drafts are excluded. | Mohamad | Fangze |
| As a reviewer, I want to correct career content before publication. | A teammate reviews a page they did not write, records one actual issue or questioned assumption, author updates it, and reviewer verifies the revision in a PR; only then is it imported. | Fangze | Edgar |

### Trace one source from input to reviewable output

1. Input: [BLS Network and Computer Systems Administrators](https://www.bls.gov/ooh/computer-and-information-technology/network-and-computer-systems-administrators.htm), Pay section: US median annual wage $99,130, May 2025. Source checked December 6, 2026.
2. Draft: [network/systems administrator page](career-pathway/pathways/network-systems-administrator.md) contains the dated figure and source link. Fangze checks the number, occupation and reference period against BLS.
3. Planned import: Mohamad maps the reviewed page to the existing manifest, rejects missing citations, then stores a chunk with its source ID, page revision, text and section. Actual schema and chunk ID pending.
4. Planned search: query `network troubleshooting and servers` ranks relevant chunks with TF-IDF. The result should carry a title, source-backed reason and source URL. A pay figure may be shown only if it is returned from approved content and retains its date; it is not needed for the basic match.
5. Reviewable output: Edgar's frontend renders the API result and source link; the reviewer compares it with the approved draft and original BLS Pay section. The end-to-end trace has not yet been executed. Capture actual chunk ID, response and PR link at Build.

### Shared task

Each teammate drafts two pages. An independent teammate reviews citations, dates, claims and scope in a GitHub PR. The author revises, reviewer verifies, then approved pages are merged and imported by Mohamad. Edgar connects the search screen to the same reviewed corpus; Fangze records the review decision and retest. The final demonstration must show a real source through this shared publishing and search process, not separate chatbot outputs.

### Checks, privacy and peer feedback

See [checks and evidence](career-pathway/checks.md) for observed source checks, planned keyboard/phone/privacy and a measurable task-success target. See [peer review](career-pathway/peer-review.md) for a draft question about synonym matching. A real peer issue URL, decision and retest must be recorded after the peer actually responds. Do not claim this requirement is completed yet.

### Change log and contribution

- December 2, 2026: original two-person Linux networking lab plan; retained in [previous Plan](plan-linux-networking.md) and Git history.
- December 6, 2026: revised to three-person career exploration; defined roles, four stories, TF-IDF choice, cited two career drafts and prepared the frontend prototype. Checked original BLS facts and permission guidance. Next: verify API and import formats with Mohamad, obtain peer feedback and review/approve pages, integrate and test the hosted system.
- Edgar's planned contribution: student-facing frontend and two pathway pages. Draft implementation prepared with AI assistance; Edgar must inspect, run and verify before describing it as personally checked or built in Canvas.

AI assistance: ChatGPT helped draft the revised Plan, career content and prototype, checked source facts against BLS and ran isolated frontend checks as documented. Team approval, actual publication, real user evaluation and hosted integration are pending. Earlier submissions remain part of the record.
