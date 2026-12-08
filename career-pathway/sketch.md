# Student-facing sketch

Local prototype: [index.html](frontend/index.html). Serve via HTTP; opening the file directly will not connect to the API. The following is an illustrative wireframe, not a recorded match.

```text
Career Pathway Explorer
Explore IT careers by what you enjoy doing.

Your interests
[ network troubleshooting and servers       ]
[ Find pathways ]
Do not enter names, IDs or personal information.

Suggested pathways (illustrative)
Network and Computer Systems Administrator
Why it fits: network and server maintenance overlaps your interests.
[Read original BLS source]

Try another interest or explore the source to learn more.
```

Flow: enter interests → submit → request `/api/match?q=...` → show loading → display up to three source-backed results with reasons → open source. Blank query, no matches, malformed response and server/network failure each receive a distinct understandable message. No fake matches on failure.

Phone: one-column layout; keyboard: label, native input and button, visible focus and results announced via live region. The source opens in a new tab with a visible label. Search results are exploratory suggestions, not a hiring forecast.
