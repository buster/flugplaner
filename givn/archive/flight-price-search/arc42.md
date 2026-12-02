# arc42 Assessment: flight-price-search

| # | Chapter | Affected | Reason / change summary |
|---|---|---|---|
| 1 | 01 introduction-and-goals | Yes | Real prices for selected multi-leg routes. |
| 2 | 02 architecture-constraints | Yes | Two external providers, per-provider quota, cache, separate tickets. |
| 3 | 03 context-and-scope | Yes | SerpApi and Ignav price interfaces. |
| 4 | 04 solution-strategy | Yes | Per-leg one-way search, cache, provider comparison. |
| 5 | 05 building-block-view | Yes | Price providers, service, page and state store. |
| 6 | 06 runtime-view | Yes | Price search flow. |
| 7 | 07 deployment-view | Yes | New API keys and environment limits. |
| 8 | 08 crosscutting-concepts | Yes | External price calls, caching, quota and currency. |
| 9 | 09 architecture-decisions | Yes | Separate-leg phase 1 instead of ticket-level multi-city. |
| 10 | 10 quality-requirements | Yes | Provider, cache, quota and sum scenarios. |
| 11 | 11 risks-and-technical-debt | Yes | Third-party API changes, costs, no through-ticket. |
| 12 | 12 glossary | Yes | Added `Preisangebot`. |

## Status

STATUS: DONE
