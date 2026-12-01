# arc42 Assessment: automated-flight-search-with-quota

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Added quota and automatic search requirements. |
| 2 | 02 architecture-constraints | Yes | Added the mandatory quota before any external call. |
| 3 | 03 context-and-scope | Yes | Added the flight-data provider twin and search screens. |
| 4 | 04 solution-strategy | Yes | Added quota-before-call and adopt/update strategy. |
| 5 | 05 building-block-view | Yes | Added `FlightSearchService`, state store and provider adapter. |
| 6 | 06 runtime-view | Yes | Added search and blocked/failed flows. |
| 7 | 07 deployment-view | No | Same single container; no network service. |
| 8 | 08 crosscutting-concepts | Yes | Added quota reset, run log and external-source handling. |
| 9 | 09 architecture-decisions | Yes | Added ADR-0002 for the provider boundary and twin. |
| 10 | 10 quality-requirements | Yes | Added quota and failure scenarios. |
| 11 | 11 risks-and-technical-debt | Yes | Twin-only provider and quota bypass risk. |
| 12 | 12 glossary | No | Terms already confirmed. |

## ADR qualification

| Candidate | Commitment | Alternatives | Durable consequence | Route |
|---|---|---|---|---|
| Flight-data provider behind a Component interface with a local twin | Yes: fixes the external adapter boundary and test strategy | in-process twin, local HTTP twin service, direct vendor SDK | swapping to a real provider requires a new adapter, not domain changes | `NEW_ADR` — ADR-0002 |

Cheaper home considered: `design.md` documents the current adapter, but the durable boundary and test strategy warrant an ADR; chapter 5 links the structure.

## Status

STATUS: DONE
