# arc42 Assessment: travel-plan-and-halfway-stopovers

Change: `travel-plan-and-halfway-stopovers` (first completed change; establishes the twelve-chapter baseline).

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Established requirements, quality goals and stakeholders for the family stopover planner. |
| 2 | 02 architecture-constraints | Yes | Recorded Node 22 LTS, server-rendered HTML, Gherkin runners, JSON persistence and the no-external-service constraint. |
| 3 | 03 context-and-scope | Yes | Added business and technical context with the airport reference file and future flight provider. |
| 4 | 04 solution-strategy | Yes | Recorded the monolith with two domain Components, atomic file persistence and the two test levels. |
| 5 | 05 building-block-view | Yes | Added the component diagram, responsibility table and source layout. |
| 6 | 06 runtime-view | Yes | Added flows for plan creation, stopover selection and startup validation. |
| 7 | 07 deployment-view | Yes | Added the single-container compose deployment with a data volume. |
| 8 | 08 crosscutting-concepts | Yes | Added validation, escaping, configuration, persistence and accessibility concepts. |
| 9 | 09 architecture-decisions | Yes | Created ADR-0001 for JSON-file persistence and its register entry. |
| 10 | 10 quality-requirements | Yes | Added the quality tree and measurable scenarios for rules, durability and accessibility. |
| 11 | 11 risks-and-technical-debt | Yes | Added the single-writer risk and the consequences of ADR-0001. |
| 12 | 12 glossary | Yes | Linked the already established standalone glossary with nine confirmed terms. |

## ADR qualification

| Candidate | Architectural commitment | Real alternatives | Durable consequence | Route |
|---|---|---|---|---|
| Persistence as one atomic JSON document | Yes: fixes the durable storage format and the single-writer contract | Yes: JSON file, SQLite, PostgreSQL | Yes: reversal needs a data migration | `NEW_ADR` — ADR-0001 |

Cheaper home considered for the persistence candidate: `docs/arc42/08-crosscutting-concepts.md` would own the mechanism description, but the migration consequence and the rejected database alternatives make it an architectural record. The ADR owns the rationale; the chapter links the mechanism.

## Status

STATUS: DONE
