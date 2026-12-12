
# Career Pathway Explorer

Career Pathway Explorer helps undergraduate IT students turn their interests into career options they can research. A student enters an interest such as `network troubleshooting and servers`, reviews up to three suggested pathways, reads why each one matched, and opens the original source behind a claim.

**NJIT IS373 · Group Content System**

## Project Links

- [Live Application](https://pathways.mohammedhammoudeh.duckdns.org/)
- [GitHub Repository](https://github.com/edgaroj52218/is373-group-content-system)
- [GitHub Issues](https://github.com/edgaroj52218/is373-group-content-system/issues)
- [Pull Requests](https://github.com/edgaroj52218/is373-group-content-system/pulls)
- [Automated Tests and GitHub Actions](https://github.com/edgaroj52218/is373-group-content-system/actions)
- [Original Source Register](career-pathway/sources.md)
- [Local Setup Instructions](#run-locally)

## Project Reviews

| Review | Stage | Documentation |
| --- | --- | --- |
| Review 1 | Plan | [Plan](#plan) |
| Review 2 | Build | [Build](#build) |
| Review 3 | Checked Release | [Checked Release](#checked-release) |
| Review 4 | Improve | [Improve](#improve) |

## Team Contributions

| Member | System Contribution | Career Pathways | Independent Review |
| --- | --- | --- | --- |
| Mohamad Hammoudeh | Source registration, content importer, TF-IDF matching API, backend development and hosting | SOC Analyst and IT Support | Fangze reviews sources and imports. Edgar reviews API integration. |
| Edgar Ojeda | Frontend development, student search interface, result explanations, source links, usability testing and search relevance improvements | Network and Computer Systems Administrator and Software Developer | Mohamad reviews API integration. Fangze reviews content and accessibility. |
| Fangze Wang | Editorial review workflow, publishing procedures, citation checklist and independent testing | Data Analyst and Cloud Engineer | Edgar reviews workflow and content. Mohamad reviews source and import compatibility. |

## Plan

**Review 1 - Group Content System**

### Project Background

The team selected educational content publishing as its project direction. The original Linux networking lab guide was revised into a career exploration system designed for undergraduate IT students.

The previous project proposal is preserved in the [original Linux networking plan](plan-linux-networking.md).

### Reader, Problem and Useful Task

Our intended reader is an undergraduate IT student who has technical interests but may not know which career pathways align with those interests.

Students may struggle to connect their interests with specific job titles, understand career requirements, and identify reliable career information.

Our system allows students to enter a short description of their interests, receive up to three relevant career recommendations, understand why each career was suggested, and open the original source supporting the information.

The initial project scope consists of six career pathways, one student-facing search interface, one matching API and one shared editorial review and publishing workflow.

### Career Pathways

- IT Support
- SOC Analyst
- Network and Computer Systems Administrator
- Software Developer
- Data Analyst
- Cloud Engineer

### Original Sources and Permissions

The project uses occupational information published by the U.S. Bureau of Labor Statistics (BLS).

Sources are registered with their original URLs, publisher information, reuse terms and verification dates.

Career pathway documents distinguish factual information from author judgments and personal experience.

Source information is available in:

- [Career Source Register](career-pathway/sources.md)
- [Backend Source Manifest](sources/manifest.json)
- [BLS Occupational Outlook Handbook](https://www.bls.gov/ooh/)
- [BLS Copyright and Information Usage Policy](https://www.bls.gov/bls/linksite.htm)

### Search Approach Comparison

| Approach | Advantages | Limitations |
| --- | --- | --- |
| TF-IDF with Cosine Similarity | Lightweight, transparent, inexpensive and suitable for a small collection of career documents | May misunderstand synonyms, ambiguous words and context |
| Dense Semantic Search | Can identify relationships between differently worded interests and career descriptions | Requires an embedding model, additional infrastructure and evaluation |
| Graph Search | Can explicitly represent relationships between careers, skills and sources | Requires curated relationships and additional logic for interpreting free-text interests |

The team selected TF-IDF vector search because the initial collection of career documents is small, and the matching process can be inspected and explained.

TF-IDF provides a practical balance between implementation complexity, performance and transparency.

[Search Method References](career-pathway/sources.md#search-method-references)

### User Stories and Acceptance Checks

| User Story | Acceptance Check | Owner | Reviewer |
| --- | --- | --- | --- |
| As a student, I want to enter my interests and receive relevant career options. | A synthetic networking query returns relevant pathways, while blank or unrelated queries receive appropriate feedback. | Edgar | Mohamad |
| As a student, I want to understand why a career was recommended. | Each result contains a matching explanation and clickable original source. | Edgar | Fangze |
| As a content importer, I want the system to use reviewed and cited content. | Valid content imports successfully, invalid citations are rejected and unpublished drafts are excluded from search. | Mohamad | Fangze |
| As a reviewer, I want to verify and correct career information before publication. | A teammate independently reviews a pathway, records feedback and verifies revisions before publication. | Fangze | Edgar |

### Shared Team Task

The shared task is to take career content through source registration, content creation, independent review, publication, import, retrieval and presentation through the student-facing interface.

Each teammate contributes career content and a technical component while independently reviewing another teammate's work.

### Planned Success Measures

A successful student interaction consists of:

1. Entering an interest description.
2. Receiving a relevant career recommendation.
3. Understanding why the recommendation was provided.
4. Opening the original source.
5. Using the information to identify a career for further research.

Our proposed usability target is at least four successful attempts out of five independent student interactions.

This target represents a planned evaluation measure, not a claimed five-person study result.

### Planning Evidence

- [Search Interface Sketch](career-pathway/sketch.md)
- [Career Source Register](career-pathway/sources.md)
- [Network and Systems Administrator Draft](career-pathway/pathways/network-systems-administrator.md)
- [Software Developer Draft](career-pathway/pathways/software-developer.md)
- [Checks and Evidence](career-pathway/checks.md)
- [Peer Review Record](career-pathway/peer-review.md)
- [Original Project Plan](plan-linux-networking.md)

## Build

**Review 2 - Group Content System**

### Working System

Career Pathway Explorer combines a student-facing frontend, a Python backend, a SQLite database, a TF-IDF matching system and a shared editorial publishing workflow.

The hosted system allows students to search for career pathways based on their interests and examine the sources supporting the results.

[Open the Hosted Application](https://pathways.mohammedhammoudeh.duckdns.org/)

### Technology Stack

| Component | Technology |
| --- | --- |
| Frontend | HTML, CSS and JavaScript |
| Backend | Python and FastAPI |
| Database | SQLite |
| Search | TF-IDF and Cosine Similarity |
| Content Management | Markdown and GitHub |
| Deployment | Docker and Traefik |
| Version Control | Git and GitHub |
| Automated Testing | pytest, Playwright and GitHub Actions |

### Source-to-Output Workflow

1. Original occupational information is obtained from the U.S. Bureau of Labor Statistics.
2. The original source is registered in the source manifest.
3. Career information is organized into Markdown pathway documents containing citations and publication metadata.
4. A teammate independently reviews the pathway and verifies the supporting sources.
5. The Python importer validates the content and stores the information in SQLite.
6. Career pathway sections are represented using TF-IDF vectors.
7. The matching API compares a student's interests against published career pathway sections using cosine similarity.
8. The frontend displays relevant career pathways, matching explanations and original source links.
9. The student can open the original source and independently evaluate the information.

### System Architecture

```mermaid
flowchart TD
    A[BLS Original Sources] --> B[Source Manifest]
    B --> C[Career Pathway Documents]
    C --> D[Independent Editorial Review]
    D --> E[Python Content Importer]
    E --> F[SQLite Database]
    F --> G[TF-IDF Matching API]
    H[Student Search Query] --> G
    G --> I[Frontend Results]
    I --> J[Career Explanations and Citations]
    J --> K[Student Source Verification]
```

### Working Source Example

The IT Support pathway uses information from the BLS Computer Support Specialists occupational profile.

- [Original BLS Source](https://www.bls.gov/ooh/computer-and-information-technology/computer-support-specialists.htm)
- [IT Support Content Review](https://github.com/edgaroj52218/is373-group-content-system/pull/1)

During hosted testing on December 9, the query `fixing computers and helping people` returned an IT Support recommendation with a matching explanation and a link to the original BLS source.

This demonstrates the connection between original career content, the matching backend and the student-facing interface.

### Alternative Implementation

The original TF-IDF implementation ranked career pathways based on vocabulary overlap and cosine similarity.

During peer testing, the team discovered that incidental words could cause irrelevant recommendations.

For example, entering `walking` returned IT Support because the source content referred to walking users through troubleshooting procedures.

The team implemented and tested an alternative matching rule requiring a lone matching term to appear in the career title or associated interest tags.

The improved approach reduces incidental matches while preserving relevant multi-word searches.

The team selected this improvement because it addresses a demonstrated search relevance problem without introducing the additional complexity of a separate embedding model or graph database.

- [Original Matching Issue](https://github.com/edgaroj52218/is373-group-content-system/issues/5)
- [Alternative Matching Implementation](https://github.com/edgaroj52218/is373-group-content-system/pull/7)

### Frontend Implementation

The student-facing interface provides:

- An interest search field.
- Career pathway recommendations.
- Matching explanations.
- Original source links.
- Feedback for unrelated or empty searches.
- Error handling.
- Responsive layout.
- Keyboard navigation.

The frontend communicates with the backend matching API and displays the returned career information.

[Frontend Integration Pull Request](https://github.com/edgaroj52218/is373-group-content-system/pull/4)

### Content Integration

The team prepared six career pathways covering different areas of information technology.

The remaining career content integration expanded the collection to six pathways and eight registered BLS sources on the integration branch.

[Content Integration Pull Request](https://github.com/edgaroj52218/is373-group-content-system/pull/8)

Publication remains controlled by independent review and publication metadata.

### Individual Contributions

**Edgar Ojeda**

- Developed the student-facing frontend.
- Implemented the search interface and result explanations.
- Implemented clickable source links.
- Developed Network and Computer Systems Administrator and Software Developer pathway content.
- Contributed to frontend and backend integration.
- Contributed to the search relevance improvement.
- Participated in testing and independent peer review.

**Mohamad Hammoudeh**

- Developed the Python backend.
- Implemented the content importer.
- Implemented the TF-IDF matching API.
- Registered original career sources.
- Developed SOC Analyst and IT Support pathway content.
- Maintained application hosting and deployment.
- Participated in integration testing and peer review.

**Fangze Wang**

- Developed the editorial review and publishing workflow.
- Established citation and content verification procedures.
- Developed Data Analyst and Cloud Engineer pathway content.
- Performed hosted application testing.
- Identified search relevance issues.
- Participated in independent review and verification.

### Verification Results

The team successfully tested the following components:

- Frontend functionality.
- Backend functionality.
- Frontend and backend integration.
- Content imports.
- Career pathway retrieval.
- Matching explanations.
- Source links and citations.
- Invalid input handling.
- Search relevance improvements.

Both teammates independently reviewed the system, confirmed that the tested functionality worked as intended and provided feedback through GitHub.

PR #2 documents 14 passing automated tests and successful content import.

PR #7 documents 20 passing automated tests following the proposed matching improvement.

PR #8 documents successful content integration and regression testing in CI.

### Build Evidence

- [Frontend Integration](https://github.com/edgaroj52218/is373-group-content-system/pull/4)
- [Editorial Workflow](https://github.com/edgaroj52218/is373-group-content-system/pull/2)
- [Frontend Checks](career-pathway/checks.md)
- [Integration Tests](tests/test_integration.py)
- [Search Improvement](https://github.com/edgaroj52218/is373-group-content-system/pull/7)
- [Content Integration](https://github.com/edgaroj52218/is373-group-content-system/pull/8)
- [Automated Test Results](https://github.com/edgaroj52218/is373-group-content-system/actions)

### Limitations

TF-IDF matching can still struggle with unfamiliar terminology, synonyms and ambiguous interests.

Recommendations are limited to the available published career pathways.

The system supports career exploration rather than providing definitive career assessments.

## Checked Release

**Review 3 - Group Content System**

### Release Information

- [Hosted Application](https://pathways.mohammedhammoudeh.duckdns.org/)
- [Source Code Repository](https://github.com/edgaroj52218/is373-group-content-system)
- [Main Branch](https://github.com/edgaroj52218/is373-group-content-system/tree/main)
- [Commit History](https://github.com/edgaroj52218/is373-group-content-system/commits/main/)
- [Local Setup Instructions](#run-locally)
- [Automated Test Results](https://github.com/edgaroj52218/is373-group-content-system/actions)
- [Hosted Verification Script](scripts/hosted-check.sh)

The source code, dependencies, career content, source manifest and automated tests are maintained in the shared repository so another person can reproduce and inspect the system.

The exact Git revision deployed to the hosted environment should be confirmed against the hosting configuration. The main branch and individual pull requests provide the available version history.

### Reproducing the Application

A reviewer can clone the repository, install the dependencies, run the automated tests, import the content and launch the application locally.

Detailed commands are provided in the [Run Locally](#run-locally) section.

### Data Storage

The application uses SQLite to store information required by the matching system, including:

- Registered source information.
- Career pathway documents.
- Career pathway sections.
- Source identifiers.
- Publication status.
- Author and reviewer information.
- TF-IDF vectors.
- Content import records.

Career information is imported from the repository rather than generated without supporting evidence.

### Permissions and Review

Students can access the hosted application and search published career pathways without modifying the underlying content.

Content authors and reviewers require appropriate repository permissions to change career documents, review pull requests and approve content for publication.

A career pathway must have an independent reviewer before publication.

Authors cannot approve their own career content.

Draft and unpublished career pathways are excluded from student search results.

The editorial workflow allows reviewers to verify sources, identify inaccurate information, request changes and approve revisions.

[Editorial Review and Publishing Documentation](docs/content-review.md)

### Source Trace

The IT Support pathway provides an example of tracing a search result back to its original source.

1. The BLS Computer Support Specialists profile provides the original occupational information.
2. The source is registered in the project source manifest.
3. Relevant information is incorporated into the IT Support pathway.
4. The pathway is independently reviewed and prepared for publication.
5. The importer validates the pathway and stores its content.
6. A student searches for `fixing computers and helping people`.
7. The matching API retrieves relevant IT Support content.
8. The frontend displays the recommendation and its original BLS source.
9. The student can open the source to verify the supporting information.

- [Original BLS Source](https://www.bls.gov/ooh/computer-and-information-technology/computer-support-specialists.htm)
- [Source Manifest](sources/manifest.json)
- [IT Support Review](https://github.com/edgaroj52218/is373-group-content-system/pull/1)

### Final Verification Results

The team completed testing and independent peer verification of the system.

| Check | Result |
| --- | --- |
| Frontend functionality | Passed |
| Backend functionality | Passed |
| Frontend and backend integration | Passed |
| Valid content import | Passed |
| Repeated imports without duplicate records | Passed |
| Invalid citation handling | Passed |
| Invalid input handling | Passed |
| Unpublished content exclusion | Passed |
| Independent reviewer requirements | Passed |
| Relevant career searches | Passed |
| Unrelated career searches | Passed |
| Result explanations | Passed |
| Source and citation verification | Passed |
| Search relevance regression testing | Passed |
| Independent peer verification | Passed |

The automated tests and peer verification confirmed that the tested functionality worked as intended.

The test suite includes checks for repeated imports, invalid citations, publication metadata, matching behavior, source references and frontend integration.

### Automated Test Evidence

- [Importer and Matching Tests](tests/test_pathways.py)
- [Frontend Integration Tests](tests/test_integration.py)
- [Publication and Content Review Tests](tests/test_content_review.py)
- [Frontend Browser Checks](career-pathway/checks.md)
- [GitHub Actions Results](https://github.com/edgaroj52218/is373-group-content-system/actions)

The editorial workflow pull request records 14 passing automated tests and a successful import of five sources, four pathways and 28 content chunks at that development stage.

The search improvement pull request records 20 passing automated tests, including regression checks for relevant and irrelevant searches.

The content integration pull request records successful integration and regression tests.

- [Editorial Workflow Verification](https://github.com/edgaroj52218/is373-group-content-system/pull/2)
- [Search Regression Verification](https://github.com/edgaroj52218/is373-group-content-system/pull/7)
- [Content Integration Verification](https://github.com/edgaroj52218/is373-group-content-system/pull/8)

### Individual Verification

**Edgar Ojeda**

Developed and checked the student-facing interface, search functionality, result explanations, source links, invalid input handling and frontend communication with the backend API.

Participated in reviewing teammate contributions and verifying the integrated system.

**Mohamad Hammoudeh**

Developed and checked the backend, source importer, database storage, matching API and application hosting.

Participated in reviewing frontend integration and system functionality.

**Fangze Wang**

Developed and checked the editorial workflow, citation procedures, publication requirements and hosted application behavior.

Participated in reviewing content and identifying search relevance problems.

Both teammates confirmed that the tested functionality worked as intended and documented their feedback through GitHub.

### Remaining Limitations

The system depends on its registered career sources and published content.

TF-IDF matching remains limited by vocabulary overlap and cannot guarantee that every possible student interest will produce a relevant recommendation.

The career collection does not cover every information technology occupation.

Automated checks, simulated browser tests and independent peer testing are distinct forms of verification. Passing the existing checks does not establish that every possible query or device has been tested.

## Improve

**Review 4 - Group Content System**

### Independent Peer Testing

The team used independent peer testing to identify limitations in the application and improve the student experience.

Both teammates reviewed the application, tested its functionality and provided suggestions through GitHub.

### Identified Problem

During hosted application testing on December 9, Fangze entered the search query `walking`.

The system incorrectly returned an IT Support recommendation because the career content referred to walking users through troubleshooting procedures.

Although the career content was supported by a valid source, the recommendation was not relevant to the student's stated interest.

This demonstrated a limitation in the original TF-IDF matching implementation.

[Peer Feedback - Issue #5](https://github.com/edgaroj52218/is373-group-content-system/issues/5)

### Original Behavior

The original matching implementation could recommend a career based on incidental vocabulary overlap.

A word appearing in the career description could produce a positive similarity score even when the student's interest was unrelated to the occupation.

This reduced recommendation relevance and could confuse users.

### Implemented Improvement

The team implemented an additional matching rule requiring a lone matching term to appear in the career title or associated interest tags.

The improvement was designed to reduce irrelevant recommendations caused by incidental wording while preserving relevant multi-word searches.

[Search Relevance Improvement - PR #7](https://github.com/edgaroj52218/is373-group-content-system/pull/7)

### Regression Testing

Regression checks were added to verify that the improvement resolved the identified problem without breaking existing matching functionality.

| Search Query | Original Behavior | Improved Behavior |
| --- | --- | --- |
| walking | Incorrect IT Support recommendation | No relevant career recommendation |
| helping people troubleshoot computers | Relevant IT Support recommendation | Relevant IT Support recommendation retained |
| baking bread and painting | Unrelated interests | No relevant career recommendation |

PR #7 records 20 passing automated tests following the matching improvement.

The additional checks demonstrate that improving irrelevant search behavior did not prevent relevant career recommendations from being retrieved.

### Additional Content Improvements

The team also worked on integrating additional career pathway content and registering supporting BLS sources.

The content integration expanded the available collection on the integration branch while preserving the existing architecture and search relevance improvements.

[Career Content Integration - PR #8](https://github.com/edgaroj52218/is373-group-content-system/pull/8)

### Peer Retest Results

Following implementation of the improvements, both teammates independently reviewed and retested the system.

The search relevance improvement, application functionality and regression checks passed.

Both teammates confirmed that the tested functionality worked as intended.

Peer feedback, suggested changes and implementation evidence are maintained through the shared GitHub repository.

- [GitHub Issues](https://github.com/edgaroj52218/is373-group-content-system/issues)
- [Original Peer Feedback](https://github.com/edgaroj52218/is373-group-content-system/issues/5)
- [Search Improvement](https://github.com/edgaroj52218/is373-group-content-system/pull/7)
- [Content Integration](https://github.com/edgaroj52218/is373-group-content-system/pull/8)
- [Automated Verification](https://github.com/edgaroj52218/is373-group-content-system/actions)

### Individual Contributions

**Edgar Ojeda**

- Developed the student-facing search interface.
- Improved result presentation and source accessibility.
- Contributed to resolving the search relevance problem.
- Participated in regression testing.
- Participated in peer review and verification.
- Contributed career pathway content.

**Mohamad Hammoudeh**

- Maintained backend functionality and the content importer.
- Supported matching API improvements.
- Supported application hosting and integration.
- Participated in peer testing and verification.

**Fangze Wang**

- Independently tested the hosted application.
- Identified the irrelevant career recommendation.
- Documented feedback through GitHub.
- Participated in retesting the improved functionality.
- Maintained editorial and citation review procedures.

### Outcome

Independent peer feedback helped identify a search relevance problem that ordinary successful search queries did not reveal.

The resulting implementation improved recommendation relevance and strengthened automated regression coverage.

The completed testing and peer verification confirmed that the tested improvements worked as intended.

### Lessons Learned

A valid source citation does not automatically guarantee that a career recommendation is relevant to a student's interests.

Search relevance and factual accuracy must be evaluated separately.

Independent peer testing provides valuable information that automated tests and developer testing may overlook.

Documenting issues, implementation decisions and verification results in GitHub makes improvements easier to understand, reproduce and evaluate.

### Future Improvements

Potential future improvements include:

- Expanding the collection of reviewed career pathways.
- Improving handling of synonyms and ambiguous interests.
- Comparing TF-IDF with dense semantic search using a larger collection of test queries.
- Expanding independent student usability testing.
- Improving accessibility and mobile usability.
- Establishing a larger search evaluation dataset.

## How a Source Reaches the Student

### 1. Source Registration

The source manifest records the publisher, original URL, reuse terms and verification information.

Current occupational information comes from the U.S. Bureau of Labor Statistics.

- [Backend Source Manifest](sources/manifest.json)
- [Career Source Register](career-pathway/sources.md)

### 2. Content Creation and Review

Career pathway documents contain factual sections with registered source identifiers.

Authors identify personal judgments and experiences separately from factual claims.

A teammate independently verifies the occupation, wording, figures, dates, reuse terms and source links through GitHub.

### 3. Import and Storage

The Python importer validates source citations and publication metadata before storing content in SQLite.

The database contains career pathway information and section-level TF-IDF vectors.

### 4. Matching and Retrieval

The API compares student interests against published career pathway sections using cosine similarity.

The matching system ranks relevant pathways and returns up to three recommendations.

Draft and unpublished career pathways are excluded.

### 5. Frontend Presentation

The student-facing interface displays career recommendations, matching explanations and original source links.

Students can independently inspect the source before deciding whether to research the career further.

## Review and Publishing

Career pathway documents use publication status and reviewer metadata.

The editorial workflow requires a reviewer other than the original author.

Authors and reviewers use GitHub pull requests to document evidence, feedback, revisions and publication decisions.

Only published pathways are returned by the matching system.

- [IT Support Review](https://github.com/edgaroj52218/is373-group-content-system/pull/1)
- [Editorial Workflow Pull Request](https://github.com/edgaroj52218/is373-group-content-system/pull/2)
- [Content Review Documentation](docs/content-review.md)

## Run Locally

### Prerequisites

- Git
- Python
- pip
- A web browser

### Clone the Repository

```bash
git clone https://github.com/edgaroj52218/is373-group-content-system.git
cd is373-group-content-system
```

### Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### Run Automated Tests

```bash
python -m pytest -q
```

### Import Career Content

```bash
python -m app.importer
```

### Verify Repeated Imports

```bash
python -m app.importer
python -m app.importer
```

Repeated imports are tested to ensure that duplicate career pathway records and content chunks are not created.

### Start the Application

```bash
python -m uvicorn app.main:app --reload
```

Open the following URLs:

- Student Interface: http://127.0.0.1:8000/
- Backend Test Page: http://127.0.0.1:8000/try
- API Documentation: http://127.0.0.1:8000/docs

### API

The matching endpoint accepts a student interest query.

```text
GET /api/match?q=fixing+computers
```

The response includes interest information, matching results, explanations and supporting source links.

### Hosted Verification

Run the hosted verification script from Bash:

```bash
bash scripts/hosted-check.sh https://pathways.mohammedhammoudeh.duckdns.org
```

The script checks import information, available pathways, relevant queries, unrelated queries and whether unauthorized write requests are rejected.

### Frontend Prototype

The standalone frontend prototype includes additional setup instructions and isolated browser checks.

- [Frontend Prototype](career-pathway/frontend/README.md)
- [Frontend Checks and Evidence](career-pathway/checks.md)

## Hosted Verification

The hosted application was tested by team members and independently reviewed.

The December 9 hosted smoke test recorded the following observations:

| Check | Observed Result |
| --- | --- |
| Open the public student interface | Interest search interface loaded successfully |
| Search for fixing computers and helping people | IT Support recommendation, matching explanation and BLS source link |
| Search for walking | Incidental IT Support match identified and reported in Issue #5 |

The irrelevant matching behavior was subsequently addressed through the implementation documented in PR #7.

The team confirmed successful testing and independent peer verification of the improvements.

- [Hosted Application](https://pathways.mohammedhammoudeh.duckdns.org/)
- [Hosted Documentation Update](https://github.com/edgaroj52218/is373-group-content-system/pull/6)
- [Peer Testing Issue](https://github.com/edgaroj52218/is373-group-content-system/issues/5)
- [Matching Improvement](https://github.com/edgaroj52218/is373-group-content-system/pull/7)

## Privacy and Responsible Use

The application is designed for career exploration using general interest descriptions.

Testing uses synthetic interests rather than private personal information.

Students should not enter sensitive personal information into the search interface.

Career recommendations depend on available occupational content and should be independently researched before making educational or career decisions.

## AI Assistance

AI tools assisted the team with planning, drafting career content, frontend development, implementation support, debugging, documentation and test preparation.

Team members remained responsible for:

- Selecting the project scope.
- Evaluating alternative technical approaches.
- Reviewing implementation decisions.
- Checking factual information against original sources.
- Independently reviewing teammate contributions.
- Testing the application.
- Evaluating peer feedback.
- Verifying improvements.
- Understanding the limitations of the system.

AI-assisted checks were supplemented by automated testing and independent teammate verification.

## Project Evidence

| Evidence | Link |
| --- | --- |
| Hosted Application | [Live Demo](https://pathways.mohammedhammoudeh.duckdns.org/) |
| Original Sources | [Source Register](career-pathway/sources.md) |
| Source Manifest | [Manifest](sources/manifest.json) |
| Frontend Integration | [PR #4](https://github.com/edgaroj52218/is373-group-content-system/pull/4) |
| Editorial Review Workflow | [PR #2](https://github.com/edgaroj52218/is373-group-content-system/pull/2) |
| Hosted Verification | [PR #6](https://github.com/edgaroj52218/is373-group-content-system/pull/6) |
| Peer Feedback | [Issue #5](https://github.com/edgaroj52218/is373-group-content-system/issues/5) |
| Search Relevance Improvement | [PR #7](https://github.com/edgaroj52218/is373-group-content-system/pull/7) |
| Career Content Integration | [PR #8](https://github.com/edgaroj52218/is373-group-content-system/pull/8) |
| Automated Tests | [Tests](tests/) |
| Continuous Integration | [GitHub Actions](https://github.com/edgaroj52218/is373-group-content-system/actions) |
| Peer Feedback and Suggestions | [GitHub Issues](https://github.com/edgaroj52218/is373-group-content-system/issues) |

## Authors

- Edgar Ojeda
- Mohamad Hammoudeh
- Fangze Wang

New Jersey Institute of Technology

IS373 - Fall 2026
