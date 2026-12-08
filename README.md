# Career Pathway Explorer: sources, import and matching

IS373 group project (Mohamad Hammoudeh, Edgar Ojeda, Fangze Wang).
A new IT student types their interests and gets back matching career pathways. Every fact is cited to a permitted public source.

**This repo is Mohamad's part:** the source manifest, the pathway import, the vector matching API, and hosting. It also includes two pathway pages (SOC analyst, IT support). The review/publish workflow, the student-facing UI and the other pathway pages belong to teammates.

## How a source reaches the student
1. `sources/manifest.json` lists each permitted source (URL, license, date checked). BLS publications are public-domain U.S. government works.
2. `pathways/*.md` are pathway pages. Every section must cite a source ID like `[BLS-OOH-CSS]`, or be labelled "Author's judgment/experience, not a sourced fact".
3. `python -m app.importer` validates every page and refuses the whole import if any page has an uncited section, an unknown source, or a reviewer who is also the author. It then splits pages into sections (chunks) and stores a TF-IDF vector per chunk in SQLite.
4. `GET /api/match?q=...` turns the interests into a vector and ranks **published** pathways by their best-matching chunk (cosine). Below a score of 0.06 it returns nothing rather than guessing.
5. Each result returns the matched chunk, the sourced facts, and the source links.

## Vector choice
Interests are short and use everyday words ("fixing computers", "helping people"), and each page has a `tags` line written in those words. TF-IDF is small, runs on a 1 GB droplet, and lets you see exactly why something matched (`/api/chunks/{id}` shows the top weighted terms). Limit: it doesn't know synonyms ("hacking" won't match "attacks" unless a tag says so).

## Status workflow hook
`status: draft | approved | published` and `reviewer:` live in each page's front matter. Only `published` pages are matched. Publishing requires a reviewer who isn't the author.

## Run
    pip install -r requirements.txt
    pytest -q
    python -m app.importer
    uvicorn app.main:app --reload    # then open /try

## Hosted
https://pathways.mohammedhammoudeh.duckdns.org (Traefik on the course droplet). Check: `scripts/hosted-check.sh <url>`.


## Editorial review and publication

See [Content review workflow](docs/content-review.md) for the
author checklist, independent review procedure, publication
statuses, and verification requirements.

Use the pull request template when submitting pathway content.
Draft and approved pages remain excluded from matching results
until independently reviewed, published, and imported.
