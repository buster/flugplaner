# arc42 Assessment: network-expansion

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Network exploration from search and direct destinations. |
| 2 | 02 architecture-constraints | No | Same stack, source and quota. |
| 3 | 03 context-and-scope | Yes | New entry points into the existing network import. |
| 4 | 04 solution-strategy | Yes | Explicit one-click expansion, no automatic imports. |
| 5 | 05 building-block-view | Yes | Web adapter gains expand forms; importer supports fixture directories for tests. |
| 6 | 06 runtime-view | Yes | Import flow from connection search and per-row expansion. |
| 7 | 07 deployment-view | No | No deployment change. |
| 8 | 08 crosscutting-concepts | Yes | Return link and one-request cost hint. |
| 9 | 09 architecture-decisions | No | No new ADR. |
| 10 | 10 quality-requirements | Yes | Search entry, per-row expansion and return link. |
| 11 | 11 risks-and-technical-debt | Yes | Each click can consume a request; no automatic recursion. |
| 12 | 12 glossary | No | Existing `Flugverbindung` and `Streckennetz` terms suffice. |

## Status

STATUS: DONE
