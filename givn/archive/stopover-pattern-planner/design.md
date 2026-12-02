# Design: stopover-pattern-planner

## Scope

Read-only combination of two weekly patterns into concrete date pairs for a stopover.

## Domain

`src/domain/stopover-patterns.ts`:

```ts
planStopoverPatterns({ schedules, origin, hub, destination, startDate, weeks, minDays, maxDays })
```

- Filter active schedules `origin -> hub` and `hub -> destination`.
- For each pair and each week offset 0..weeks-1:
  - Find the first date >= startDate whose weekday matches the outbound pattern.
  - Hub arrival date = outbound date + `arrivalDayOffset`.
  - Find the first date >= arrival date whose weekday matches the inbound pattern; if same date and inbound departure time < outbound arrival time, add 7 days.
  - `stayDays = calendar date difference` between arrival and inbound departure.
  - Keep 1..max; dedupe by date pair; sort by outbound date.
- Local dates only; no timezone arithmetic. Documented approximation.
- Validation in the domain: start date `YYYY-MM-DD`, weeks 1..52, days 0..30, min <= max; invalid input throws `ValidationError` and the web adapter returns 422.

## UI

`/stopover-patterns` with origin/hub/destination airport inputs, start date, weeks (default 8), min/max days (default 1/2), button `Stopover-Daten berechnen`. Table: Hinflug, Ankunft Hub, Weiterflug, Aufenthaltstage, Muster (airlines/times). Nav `Stopover-Daten`.

## Tests

- Component: synthetic weekly schedules; date pair 16.02/18.02 with 2 days; 3-4 day window yields none; missing patterns and duplicate date pairs; invalid input via HTTP returns 422.
- E2E: seed AKL-DOH Tue/Fri and DOH-BER Thu through the weekly import UI (fixture provider), then calculate; assert the date pair.
- Fixture provider must filter by origin airport; add DOH-BER Thursday flight to `e2e/fixtures/fids-akl.json` (origin DOH).

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. New screen `stopover-patterns`; table stacks at mobile width. Evidence under `givn/changes/stopover-pattern-planner/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| plan-stopover-patterns / Stopover-Datumspaare berechnen | Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen | Web UI | Playwright fill route/date/window, submit, read rows |

## Correction during implementation

The E2E fixture exposed that early-morning local departures can fall on the previous UTC day. `WeeklyPatternImporter` now derives the weekday from the local departure date part (`weekdayOfLocalDate`), not from the UTC day. This corrects the existing weekday grouping; the FIDS adapter boundary is unchanged.

## Decisions

No open proposal question. No new ADR; pure domain calculation.
