# Domain Model

## Scope and modeling status

Covers the `flugplaner` domain: family travel planning with multi-day stopovers on long-haul flights. Established structure from the ideation topic `stopover-flight-planning` (2026-12-01): four aggregates, one reference data source, one external system. Behaviour lives in `givn/specs/*/usecase.md` and the feature files; this document names structure and links to the governing contracts.

Excluded from the model: hotels, ground transport, payment, and user accounts. Those are outside the product scope.

## Diagram notation and legend

This is notation only, not part of the domain model. Containment shows bounded-context membership. Read a labeled arrow from source to target; it is not a runtime call. Shape, border, and labels carry meaning independently of color.

```mermaid
---
config:
  layout: elk
  elk:
    mergeEdges: false
---
flowchart TB
    subgraph legendContext["Bounded context (BC)"]
        legendAggregate{{"Aggregate<br/>Collapsed consistency boundary"}}
    end
    legendExternal["External system"]
    legendAggregate -->|domain relationship| legendExternal

    classDef aggregateStyle fill:#dbeafe,stroke:#1e40af,stroke-width:3px,color:#172554;
    classDef externalStyle fill:#f3f4f6,stroke:#374151,stroke-width:2px,stroke-dasharray:6 4,color:#111827;
    class legendAggregate aggregateStyle;
    class legendExternal externalStyle;
    style legendContext fill:#f0fdf4,stroke:#166534,stroke-width:2px,rx:24,ry:24,color:#14532d
```

## Structural overview

One bounded context: **Flugplanung** (`flugplanung`). The `Reiseplan` is the entry aggregate; `Flugroute` is the saved route draft for a plan; `Flugsegment` is the dated flight leg; `Wochenflugplan` is the recurring weekday pattern used as a planning aid. A `Stopover-Datumspaar` is a derived, non-persisted planning view from two active `Wochenflugplan` records; it is neither a `Zielkandidat` nor a `Stopover-Freigabe`. A `ConnectionLeg` with provenance `abgeleitet` is a read-model property of a connection search, not a stored `Flugverbindung`. An `Erreichbare Stopover-Stadt` is a derived selection view from two active `Flugverbindung`en; it is not an aggregate. A `Preisangebot` is a time-stamped read model from an external price provider; it is not a `Flugsegment` and not a booking.

```mermaid
---
config:
  layout: elk
  elk:
    mergeEdges: false
  flowchart:
    nodeSpacing: 45
    rankSpacing: 80
---
flowchart TB
    subgraph bc["Flugplanung (BC)"]
        plan{{"Reiseplan<br/>Aggregate"}}
        candidate["Zielkandidat<br/>entity inside Reiseplan"]
        stopover["Stopover-Freigabe<br/>value inside Zielkandidat"]
        route{{"Flugroute<br/>Aggregate"}}
        segment{{"Flugsegment<br/>Aggregate"}}
        snapshot["Preis-Snapshot<br/>value inside Flugsegment"]
        pattern{{"Wochenflugplan<br/>Aggregate"}}
    end

    airports["Flughafen-Verzeichnis<br/>Reference data"]
    provider["Externe Flugdaten-Quelle<br/>External system"]

    airports -->|coordinates for start, candidate and hubs| plan
    plan -->|contains 1..*| candidate
    candidate -->|contains 0..*| stopover
    plan -->|owns 0..*| route
    route -->|references 2..*| segment
    segment -->|carries exactly one| snapshot
    provider -->|supplies dated flights and prices| segment
    pattern -.->|informs day selection| segment

    classDef aggregateStyle fill:#dbeafe,stroke:#1e40af,stroke-width:3px,color:#172554;
    classDef entityStyle fill:#e0e7ff,stroke:#3730a3,stroke-width:2px,color:#1e1b4b;
    classDef valueStyle fill:#f1f5f9,stroke:#475569,stroke-width:2px,color:#0f172a;
    classDef externalStyle fill:#f3f4f6,stroke:#374151,stroke-width:2px,stroke-dasharray:6 4,color:#111827;

    class plan,route,segment,pattern aggregateStyle;
    class candidate entityStyle;
    class stopover,snapshot valueStyle;
    class airports,provider externalStyle;
    style bc fill:#f0fdf4,stroke:#166534,stroke-width:2px,rx:24,ry:24,color:#14532d
```

## Boundaries and responsibilities

### Bounded contexts

| Bounded context | Responsibility | Governing contracts |
|---|---|---|
| Flugplanung | Family travel plan criteria, halfway stopover choice, flight-leg inventory, route drafts, external booking status | `givn/specs/configure-travel-plan/usecase.md`, `givn/specs/select-halfway-stopovers/usecase.md`, later use cases under `givn/specs/` |

### Aggregates

| Aggregate | Consistency invariant | Commands | Events | Governing contract |
|---|---|---|---|---|
| Reiseplan | Unique name; one origin; valid date range; travelers >= 1; stopover min <= max; corridor within 0..100; candidates unique and different from origin; removing a candidate removes its stopover approvals | create, update, add/remove candidate | ReiseplanAngelegt, ReisekriterienAktualisiert, ZielkandidatHinzugefuegt, ZielkandidatEntfernt, StopoverKandidatenUebernommen, StopoverKandidatAbgewaehlt | `givn/specs/configure-travel-plan/usecase.md`, `givn/specs/select-halfway-stopovers/usecase.md` |
| Wochenflugplan | Origin != destination; airline named; at least one weekday; duration > 0; no fixed date and no price | record, update, archive | WochenflugplanErfasst, WochenflugplanAktualisiert, WochenflugplanArchiviert | `givn/ideation/stopover-flight-planning/use-cases/UC-03-maintain-weekly-flight-schedule.md` |
| Flugsegment | Origin != destination; positive duration; price >= 0; origin (manual or source) and snapshot timestamp always present | record, adopt from search, update price, correct, archive | FlugsegmentManuellErfasst, FlugsegmentAusSucheUebernommen, FlugsegmentPreisAktualisiert, FlugsegmentKorrigiert, FlugsegmentArchiviert | `givn/ideation/stopover-flight-planning/use-cases/UC-04-record-flight-segment.md`, `UC-05-search-flight-segments.md` |
| Flugroute | Belongs to one Reiseplan; segments connect in order in space and time; `vollstaendig gebucht` only when every segment is booked | save, favorite, un-favorite, discard, note, mark segment booked | FlugrouteGespeichert, FlugrouteAlsFavoritMarkiert, FavoritenMarkierungEntfernt, FlugrouteVerworfen, SegmentAlsExternGebuchtMarkiert, FlugrouteVollstaendigGebucht, RoutenNotizGespeichert | `givn/ideation/stopover-flight-planning/use-cases/UC-08-organize-saved-route.md`, `UC-09-track-external-booking.md` |

## Relationships

| Source | Relationship | Target | Governing contract or specification |
|---|---|---|---|
| Reiseplan | contains 1..* | Zielkandidat | `givn/specs/configure-travel-plan/usecase.md` |
| Zielkandidat | contains 0..* | Stopover-Freigabe | `givn/specs/select-halfway-stopovers/usecase.md` |
| Flughafen-Verzeichnis | supplies coordinates to | Reiseplan and Stopover-Vorschlaege | `givn/specs/select-halfway-stopovers/usecase.md` |
| Reiseplan | owns 0..* | Flugroute | `givn/ideation/stopover-flight-planning/use-cases/UC-08-organize-saved-route.md` |
| Flugroute | references 2..* in order | Flugsegment | `givn/ideation/stopover-flight-planning/use-cases/UC-08-organize-saved-route.md` |
| Flugsegment | carries exactly one | Preis-Snapshot | `givn/ideation/stopover-flight-planning/use-cases/UC-04-record-flight-segment.md` |
| Externe Flugdaten-Quelle | supplies dated flights to | Flugsegment | `givn/ideation/stopover-flight-planning/use-cases/UC-05-search-flight-segments.md` |
| Wochenflugplan | informs day selection for | Flugsegment search | `givn/ideation/stopover-flight-planning/use-cases/UC-05-search-flight-segments.md` |
| Wochenflugplan | informs date pairs for | Stopover-Datumspaar | `givn/specs/plan-stopover-patterns/usecase.md` |
| Flugverbindung | informs | Erreichbare Stopover-Stadt | `givn/specs/select-halfway-stopovers/usecase.md` |
| Externe Preisquelle | supplies | Preisangebot | `givn/specs/search-flight-prices/usecase.md` |

## Open modeling questions

| Question | What depends on resolving it | Status |
|---|---|---|
| Should `Flugsegment` reference its originating `Wochenflugplan`, or stay independent? | Whether the UI can show "this dated flight follows the Tuesday/Saturday pattern" and whether pattern edits affect stored segments | Open for the flight-inventory change |
| Does a `Flugroute` keep price snapshots at save time, or only references to live segment prices? | Whether a saved route's historical price remains visible after a later price refresh | Open for the route-organization change |
