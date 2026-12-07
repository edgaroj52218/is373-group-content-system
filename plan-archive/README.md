# Linux Networking Lab Help

## Plan

**Review 1 · Publishing Educational Content · December 2, 2026 · Local sketch**

An introductory networking student can reach a lab service by IP address on an Ubuntu VM, but the same service fails by hostname. The student needs to choose the next read-only check and explain what it can establish. The guide takes one observation, points to one teaching card, and lets the reader open the original source behind it.

| Start here | What you can review |
|---|---|
| [Local demo: follow the sketch](sketch.md#start-the-walkthrough) | Clickable Markdown cards. Open in a Markdown preview locally. |
| [Original sources and dates](sources.md) | Command references, networking standard, reuse notes and AI verification. |
| [Checks and evidence](#checks-and-evidence) | Observations from Plan and the tests proposed for Build. |
| [Peer issue draft](peer-review.md#local-issue) · [Peer decision record](peer-review.md#team-decision) | Walkthrough to give a classmate and the place to record their challenge and the team response. |
| [Repository root, local](./) | This README is the shared record. Edit this Plan in place for later reviews. |
| [GitHub repository](https://github.com/edgaroj52218/review1-plan-group) | The team repository exists. Its README displayed only the repository title when checked on December 2, 2026. |
| GitHub Plan link, planned | [Plan on main](https://github.com/edgaroj52218/review1-plan-group/blob/main/README.md#plan) will point to this section after the team adds the Plan to GitHub. |
| Hosted demo, planned at Build | No URL assigned. Use the local sketch for Plan. |

### What the reader sees

The opening table asks which result the student has already seen. Each answer leads to a short card with a check, an interpretation, and a source. An unavailable resolver has its own exit. The reader can walk the sketch using sample observations without running a command.

### Search decision

| Approach | What it would do with “the IP works but the name fails” | Tradeoff for this guide |
|---|---|---|
| Vector search | Embed the student’s wording and each approved card, then rank cards by similarity. It can retrieve relevant language when a reader never says “DNS.” | “The lookup failed” and “the lookup worked but the site failed” share vocabulary. We would need examples to test whether the ranking preserves that distinction. [Sentence Transformers](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html) |
| Graph search | Start at the symptom, follow the student’s selected observation to a check, then follow the check to its source. | The team must author a link for each result it supports and provide an exit for an unfamiliar result. Each path can be inspected directly. [Neo4j](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) |

**Choice for Build: graph search.** Two students can describe the same starting symptom while needing different next steps. The observed result determines which card applies. A two-person team can maintain this small set of nodes and links and check each one after an edit. The sketch represents the links in Markdown. Build can store observation, check and source IDs in a small adjacency list and follow the matching links. Free-text ranking would become worth testing if the collection grows and readers struggle to find their wording in the choices.

### Trace one source through an edit

| Stage | Evidence |
|---|---|
| Input | The systemd 257 manual describes what `resolvectl status` displays. [Upstream manual](https://www.freedesktop.org/software/systemd/man/257/resolvectl.html) |
| First draft | The first settings card told a student which command to run. Inspect the original with `git show 17ebdb8:sketch.md`. |
| Editorial change | The revised card asks the student to compare the listed settings with the lab sheet, gives three ways to record the observation, and explains the limit of that evidence. Inspect the change with `git diff 17ebdb8 HEAD -- sketch.md`. |
| Reviewable output | Select the failed-lookup observation and open the [settings card](sketch.md#inspect-resolver-settings). A reviewer can check every instruction against its source and flag wording that implies a confirmed diagnosis. Human approval is pending. |

### Four user stories

Steven and **Teammate 2** are the two project roles. Replace the second label with the teammate’s name when confirmed. Ownership identifies who will do the work. The reviewer checks it independently.

| # | User story | Acceptance check | Owner | Reviewer |
|---|---|---|---|---|
| 1 | As an author, I want to turn the manual into a short card so a beginner knows what to check. | A draft includes the symptom, applicable VM setup, one read-only step, how to interpret it, a source, and the date checked. The reviewer verifies the wording against the manual. | Steven | Teammate 2 |
| 2 | As a reviewer, I want to send a card back or approve a specific revision so readers get a checked explanation. | Return a draft with one reason, revise it, and record the reviewer’s approval against the revised commit. In Build, only an approved revision appears in the reader’s guide. | Teammate 2 | Steven |
| 3 | As a lab student, I want to select the result I observed so I can find the next check. | A lookup failure leads to the settings card. An address result leads to address comparison. A missing tool leads to setup help. Each destination explains what the observation establishes. | Teammate 2 | Steven |
| 4 | As a lab student, I want to open the source behind the suggested check so I can explain my reasoning to my lab partner. | From the settings card, open the manual and locate the command description. Complete the same task using a keyboard and a phone. | Steven | Teammate 2 |

**Shared publishing task.** Steven prepares a card change and its source. Teammate 2 checks the change, records a decision and returns unclear wording. Steven revises the same card. Teammate 2 verifies the revised text before publication. The revision and decision stay in Git so a third person can see why the published wording changed.

### Checks and evidence

**Observed on December 2, 2026**

- The systemd manual documents different purposes for `query` and `status`. Canonical describes the Ubuntu resolver setup. RFC 1034 explains why a lookup can succeed from cache. See the [source record](sources.md).
- The original card and its revision are available in Git. The [revised settings card](sketch.md#inspect-resolver-settings) states the limit of the command. This was an editorial check against documentation.
- A local structural check resolved the Markdown file and heading links and followed all four example choices to their intended cards. This checks the sketch’s wiring. No student result has been collected.

**Assumptions to question.** The course VM uses systemd-resolved, the lab sheet provides an expected DNS server and hostname, and a beginner can distinguish a failed hostname lookup from a service that fails after the lookup succeeds. A course-VM check addresses the first assumption. The peer walkthrough addresses the other two.

**Planned checks and proposed measure**

| Check | Procedure and pass condition | Owner | Reviewer |
|---|---|---|---|
| Lab accuracy | On the target Ubuntu VM, use the lab hostname, try the query, and inspect status. Record the image/version, date, and sanitized observations. Compare wording with the tool actually installed. | Steven | Teammate 2 |
| Keyboard | From the start, use Tab or Shift+Tab and Enter to choose the failed-lookup card, open its source, and return. Pass if focus stays visible and each step is reachable. | Steven | Teammate 2 |
| Phone | On a physical phone in portrait, open the sketch or Build preview, choose a card and open its source. Pass if every choice and command is readable and tappable without horizontal scrolling. Record device/browser and any failure. | Teammate 2 | Steven |
| Privacy | Use synthetic observations. Keep raw terminal logs, IPs from the lab, internal hostnames, usernames and screenshots out of cards and issues. Before approval, inspect the Git diff using a draft with a synthetic private-looking hostname. Pass if the reviewer flags it and the published revision omits it. | Teammate 2 | Steven |
| Peer feedback | Give a real peer the [walkthrough](peer-review.md#local-issue). Record the dated comment, the team decision and any revision in the [same record](peer-review.md#team-decision). | Steven | Teammate 2 |
| Task success | In a spreadsheet, record the expected card, first card chosen and whether the reader could explain its limit for each of five scenario attempts. Measure successful unaided attempts divided by attempts. Proposed target: at least 4/5. Results pending. | Teammate 2 | Steven |

### Change log and contribution

**December 2, 2026.** Narrowed Linux networking help to choosing one next check for a hostname problem. Added a reviewable source-backed card, a clickable sketch, four stories and a peer issue draft. Checked the upstream command descriptions and the sketch links. Next, collect a real peer’s challenge, record the decision here, and verify the cards on the course VM.

**Steven’s contribution:** I chose Linux networking lab help as our educational publishing topic and defined the two-person scope for the Plan.

**Help received:** Codex researched the references, drafted the records and performed structural checks. The team still owns command validation on its lab image, independent review, and the publication decision.
