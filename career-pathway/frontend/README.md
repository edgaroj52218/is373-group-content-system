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
