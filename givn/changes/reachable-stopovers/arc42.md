# arc42 Assessment: reachable-stopovers

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Stopover selection now includes connection-based reachable cities. |
| 2 | 02 architecture-constraints | No | Same stack and data sources. |
| 3 | 03 context-and-scope | No | Same stopover screen and inputs. |
| 4 | 04 solution-strategy | Yes | Reachable candidates from the connection search, derived status. |
| 5 | 05 building-block-view | Yes | `StopoverSelector` now uses the connection search domain function. |
| 6 | 06 runtime-view | Yes | Stopover view combines halfway and connection candidates. |
| 7 | 07 deployment-view | No | No deployment change. |
| 8 | 08 crosscutting-concepts | Yes | Derived direction status for stopover proposals. |
| 9 | 09 architecture-decisions | No | No new ADR. |
| 10 | 10 quality-requirements | Yes | Derived halfway, reachable view and save scenarios. |
| 11 | 11 risks-and-technical-debt | Yes | Derived direction remains an assumption. |
| 12 | 12 glossary | Yes | Added `Erreichbare Stopover-Stadt`; `Abgeleitete Teilstrecke` already existed. |

## Status

STATUS: DONE
