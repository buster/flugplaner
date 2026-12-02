# arc42 Assessment: stopover-connection-status

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | No | Requirements overview unchanged; the change refines an existing goal. |
| 2 | 02 architecture-constraints | No | Same stack and constraints. |
| 3 | 03 context-and-scope | Yes | The stopover screen now reads the flight inventory. |
| 4 | 04 solution-strategy | Yes | Added the inventory-backed connection status. |
| 5 | 05 building-block-view | Yes | `StopoverSelector` gains the inventory dependency. |
| 6 | 06 runtime-view | Yes | Proposal view now reads active segments. |
| 7 | 07 deployment-view | No | No deployment change. |
| 8 | 08 crosscutting-concepts | Yes | Active-segment definition reused for the status. |
| 9 | 09 architecture-decisions | No | No new decision; the rule lives in the use case. |
| 10 | 10 quality-requirements | Yes | Added the connected/unconnected scenario. |
| 11 | 11 risks-and-technical-debt | Yes | `verbunden` can be stale because the inventory is not live. |
| 12 | 12 glossary | No | Terms already confirmed. |

## Status

STATUS: DONE
