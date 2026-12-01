# arc42 Assessment: saved-routes-and-external-booking

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Added saved routes and external booking tracking to the requirements overview. |
| 2 | 02 architecture-constraints | No | Same stack and test strategy. |
| 3 | 03 context-and-scope | Yes | Added the saved-route detail and booking interface. |
| 4 | 04 solution-strategy | Yes | Added snapshotting and derived booking status. |
| 5 | 05 building-block-view | Yes | Added `SavedRouteOrganizer` and `FileSavedRouteStore`. |
| 6 | 06 runtime-view | Yes | Added save-route and book-segment flows. |
| 7 | 07 deployment-view | No | Same single container; one more data file. |
| 8 | 08 crosscutting-concepts | Yes | Added booking-status derivation and paid/open sums. |
| 9 | 09 architecture-decisions | Yes | Amended ADR-0001 for the third JSON document. |
| 10 | 10 quality-requirements | Yes | Added status and duplicate scenarios. |
| 11 | 11 risks-and-technical-debt | Yes | The external-booking boundary and no-price-guarantee remain an actionable risk. |
| 12 | 12 glossary | No | Terms already confirmed. |

## ADR qualification

| Candidate | Commitment | Alternatives | Durable consequence | Route |
|---|---|---|---|---|
| Extend JSON persistence to `saved-routes.json` | Yes: third durable document under the single-writer contract | JSON document, separate database | Migration covers three documents | `AMEND_ADR` — ADR-0001 |

## Status

STATUS: DONE
