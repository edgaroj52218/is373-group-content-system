# Content review for IT Career Pathway Explorer

1. **Open a PR.** The author creates a branch for the content change and opens a pull request using the PR template. Summarize the change, link the specific BLS sources and any team-approved supplemental sources, and record what you checked and when.
2. **Review the claims.** A different teammate opens the citations and checks claims and figures against the sources. Confirm that the statistics include relevant context, such as the data year or projection period, geography, units, and what the figure measures. Check the verification dates, student-friendly wording, and the shared content format once established.
3. **Resolve corrections.** The reviewer requests changes in the PR if needed. The author updates the branch and replies in the relevant threads. The reviewer verifies the corrections against the sources before approving.
4. **Approve and merge.** The reviewer records approval in GitHub and merges the reviewed changes. Merged content becomes eligible for the application's import and publication process. Verify actual publication separately by checking the updated content in the application and recording the result and date in the PR.

Keep review evidence in the GitHub PR so teammates can revisit it after merge. Record source links, verification dates, and check results in the PR description or review comments. Keep correction requests and responses in review threads. GitHub retains the approval and merge record in the PR timeline.

## Publication lifecycle

The application recognizes three content statuses:

| Status | Meaning | Visible in matching results |
| --- | --- | --- |
| `draft` | Content awaiting independent review | No |
| `approved` | Content checked and accepted by a teammate | No |
| `published` | Reviewed content authorized for publication | Yes, after import |

### Publication procedure

1. The author submits a pathway with `status: draft` and an empty `reviewer:` field.
2. An independent teammate verifies the content and records their findings in the pull request.
3. Following successful review, the reviewer records their name and marks the content `approved`.
4. When the content is ready for release, the reviewer may change its status to `published` in the same pull request.
5. Run `python -m pytest -q` and validate the content with `python -m app.importer`.
6. Approve and merge the pull request.
7. Reimport the merged content on the hosted application and verify that the published pathway appears in matching results.

### Enforcement and limitations

The importer rejects published pages without a reviewer,
pages where the author and reviewer are the same, and
sections with missing or unknown source citations.

Draft and approved pathways are excluded from matching results.

GitHub review records provide evidence of independent review.
The importer validates metadata but does not independently
authenticate reviewer identities or fact-check cited claims.

### Content format

- Store pathway pages in `pathways/`.
- Register permitted sources in `sources/manifest.json`.
- Include the required front matter fields.
- Cite factual sections using registered `[SOURCE-ID]` references.
- Clearly label personal judgment or experience.
- Distinguish related BLS occupations from specific career titles
  when reporting occupational statistics.
