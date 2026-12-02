# arc42 Assessment: two-stop-search

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Connection search now includes two-stop candidates. |
| 2 | 02 architecture-constraints | No | Same stack and data source. |
| 3 | 03 context-and-scope | No | Same search screen and inputs. |
| 4 | 04 solution-strategy | Yes | Third leg and 100-candidate cap. |
| 5 | 05 building-block-view | Yes | `searchConnections` gains a two-stop branch. |
| 6 | 06 runtime-view | No | Same search flow. |
| 7 | 07 deployment-view | No | No deployment change. |
| 8 | 08 crosscutting-concepts | Yes | Combined direction provenance for three legs. |
| 9 | 09 architecture-decisions | No | No new ADR. |
| 10 | 10 quality-requirements | Yes | Two-stop, max-1 exclusion and empty scenarios. |
| 11 | 11 risks-and-technical-debt | Yes | Combinatorial growth is capped at 100. |
| 12 | 12 glossary | No | Existing terms cover the behavior. |

## Status

STATUS: DONE
