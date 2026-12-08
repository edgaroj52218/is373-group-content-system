# Checks and evidence

## Observed checks (December 6, 2026)

- AI-assisted source verification: opened BLS OOH entries and confirmed duties, education, wages, years and projections for both Edgar drafts; checked the BLS public-domain policy. See [sources](sources.md). Independent human review is still pending.
- JavaScript syntax: `node --check career-pathway/frontend/app.js` passed.
- Isolated Chromium browser test: `python career-pathway/tests/frontend_check.py` passed using actual frontend HTML/CSS/JS with an injected mock fetch response. The first attempt to serve the page over localhost in this environment was blocked by browser policy, so the test was changed to load assets directly in a browser document. This is not an HTTP or live API test.

```text
PASS: keyboard search and link focus, encoded query, title/reason/source, 360px layout
PASS: no matches
PASS: missing and unsafe citation rejected
PASS: server error
PASS: whitespace query
```

The link destination was inspected, not opened by the browser test. The 360px check is an emulated viewport, not a physical phone. These checks do not establish ranking accuracy, end-to-end citation provenance, server privacy, or real student usability. Edgar should rerun them locally and record his own results.

## Planned checks (not yet run)

| Check | Procedure and pass condition | Owner | Reviewer |
|---|---|---|---|
| Integration | Compare real `/api/match` response with proposed schema, submit a synthetic query, record sanitized response and verify title/reason/source match reviewed content. | Edgar | Mohamad |
| Keyboard | Use Tab, Shift+Tab and Enter to submit, reach source link, open it and return; focus visible and no keyboard trap. Repeat on hosted app. | Edgar | Fangze |
| Phone | On a physical phone in portrait, submit and read results and open a source; no horizontal overflow; controls usable. Record device/browser. | Edgar | Fangze |
| Import/trace | Reject a page with a missing citation; confirm unapproved drafts excluded; trace an approved chunk to API output using source ID and revision. | Mohamad | Fangze |
| Privacy | Synthetic queries only. Check server/proxy logging and retention; no raw private inputs, names or IDs in published evidence; HTTPS for deployment. | Mohamad | Edgar |
| Publication | Review a teammate's actual page, log one real issue, revise and retest before approving. | Fangze | Edgar |
| Peer walkthrough | Ask a real peer to question the vocabulary assumption; record issue, decision and change. | Edgar | Fangze |

## Useful measure

Task success rate: number of independent students who can enter a synthetic interest description, identify a relevant result within the first three, explain its reason and open the supporting original source without assistance, divided by total attempts. Proposed target: at least 4 of 5 attempts. Use a spreadsheet to log anonymous scenario IDs, expected relevant occupation (agreed before test), observed result, source-open success, pass/fail and reviewer note. Do not collect names or actual private interests. Supplement with Playwright for repeatable interaction tests. Record actual results separately; no student trials have been completed.
