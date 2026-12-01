# arc42 Assessment: manual-flight-inventory-and-route-comparison

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Added manual flight inventory and route comparison to the requirements overview. |
| 2 | 02 architecture-constraints | No | No new constraint; same stack and test strategy. |
| 3 | 03 context-and-scope | Yes | Added weekly schedule, segment and comparison screens to the technical context. |
| 4 | 04 solution-strategy | Yes | Added the inventory store and the filter-then-score comparison strategy. |
| 5 | 05 building-block-view | Yes | Added three domain Components and the inventory store. |
| 6 | 06 runtime-view | Yes | Added segment creation and comparison flows. |
| 7 | 07 deployment-view | No | Same single-container deployment; no new service. |
| 8 | 08 crosscutting-concepts | Yes | Added date/time validation, currency rule and night-flight derivation. |
| 9 | 09 architecture-decisions | Yes | Amended ADR-0001 to cover the second JSON document. |
| 10 | 10 quality-requirements | Yes | Added comparison correctness and sort-order scenarios. |
| 11 | 11 risks-and-technical-debt | No | No new actionable unresolved downside. |
| 12 | 12 glossary | No | All used terms were confirmed in the first change. |

## ADR qualification

| Candidate | Commitment | Alternatives | Durable consequence | Route |
|---|---|---|---|---|
| Extend JSON persistence to `flight-inventory.json` | Yes: second durable document under the same single-writer contract | JSON document, separate SQLite, database | Migration would cover both documents | `AMEND_ADR` — ADR-0001 |

Cheaper home: `docs/arc42/08-crosscutting-concepts.md` already describes the mechanism; the ADR owns the durable choice, so the amendment keeps one record.

## Status

STATUS: DONE
