# Sources and evidence

Checked December 2, 2026. The sketch uses original teaching text, command syntax and links to the publishers. The review packet contains synthetic observations only. For Build, the team will index its own approved cards. The upstream manuals stay at their source URLs.

| Original source | Date or edition | What was checked | Use in this project |
|---|---|---|---|
| systemd project, [resolvectl manual](https://www.freedesktop.org/software/systemd/man/257/resolvectl.html) | Version 257 series, displayed as 257.13 on the check date | Description, `query`, and `status`. The first asks the resolver about a name. The second displays DNS settings at global and interface level. | Command syntax and an original explanation on the sketch cards. The [upstream XML at v257](https://github.com/systemd/systemd/blob/v257/man/resolvectl.xml) identifies the manual as LGPL-2.1-or-later. |
| Canonical, [Configuring networks, DNS client configuration](https://ubuntu.com/server/docs/explanation/networking/configuring-networks/#dns-client-configuration) | Page displayed June 26, 2026 as its last update | Ubuntu documents how Netplan, systemd-resolved and resolvectl fit together. | Linked background for the Ubuntu lab scope. We refer to the documented behavior and write the scenario ourselves. |
| P. Mockapetris, [RFC 1034, section 5.1](https://datatracker.ietf.org/doc/html/rfc1034#section-5.1) | November 1987 | A resolver can consult a name server or use cached information. | Original explanation of what a lookup can establish. Section 1 permits distribution of the memo. [Original memo](https://www.rfc-editor.org/rfc/rfc1034.txt) |
| Sentence Transformers, [Semantic Search](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html) | Online guide accessed December 2, 2026 | Background describes embedding a question and documents, then retrieving close matches. | Design reference for vector search. |
| Neo4j, [Graph database concepts](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) | Online guide accessed December 2, 2026 | “Traversals and paths” explains following relationships according to rules. | Design reference for the observation-to-card links. |

## Publication and review

The team can use its own original scenarios and review notes once both authors agree to publish their contributions. Record that approval with the card revision. The Ubuntu and search-design pages are linked references. External prose, screenshots and private lab materials are outside the proposed collection.

## AI verification

Codex drafted the Plan and checked the command descriptions against the upstream manual. The wording of the settings card was narrowed to what the command displays. Resolver configuration, a successful lookup and application connectivity each provide different evidence. The RFC supports the cache qualification. Human review and a run on the course VM are pending.

[Return to the Plan](README.md#plan)
