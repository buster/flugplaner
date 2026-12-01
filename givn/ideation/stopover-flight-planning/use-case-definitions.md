# Use Case Definitions: Stopover Flight Planning

Status: confirmed 2026-12-01 (user)

## Boundaries

Three cohesive boundaries emerge from the confirmed domain terms and Event Storming:

1. **Reiseplanung (`travel-planning`):** Owns `Reiseplan` (criteria, `Zielkandidat`s, approved `Stopover` cities via `Drehkreuz-Verzeichnis`).
2. **Flugverbindungen (`flight-sourcing`):** Owns `Wochenflugplan` (recurring weekday patterns), `Flugsegment` (dated flight legs with `Preis-Snapshot`), `Abfragekontingent`, and `Suchlauf` against `Externe Flugdaten-Quelle`.
3. **Routenvergleich & Organisation (`route-organization`):** Owns `Routenvergleich` (read-only route synthesis and ranking) and `Flugroute` (saved favorites, notes, external booking status per segment).

## Use-case catalog (all `!` user-goal leaves)

| ID | Use-case slug | Level | Mode | Primary actor | Boundary | Goal (single observable outcome) | Affected personas |
|---|---|---|---|---|---|---|---|
| `UC-01` | `configure-travel-plan` | `!` | changing | `Urlaubsplaner` | Reiseplanung | Einen `Reiseplan` fuer eine Familienreise mit Startort, Reisezeitraum, Personenzahl, Zielkandidaten sowie Stopover- und Nachtflug-Kriterien konsistent festlegen. | `travel-planner--stopover-optimizer` |
| `UC-02` | `select-halfway-stopovers` | `!` | changing | `Urlaubsplaner` | Reiseplanung | Geographisch vorgeschlagene `Stopover`-Staedte ungefaehr auf halber Strecke fuer einen `Zielkandidat` im `Reiseplan` freigeben oder abwaehlen. | `travel-planner--stopover-optimizer` |
| `UC-03` | `maintain-weekly-flight-schedule` | `!` | changing | `Urlaubsplaner` | Flugverbindungen | Einen wiederkehrenden `Wochenflugplan` (Airline, Strecke, Wochentage, typische Zeiten, Nachtflug) als Merk- und Suchhilfe im Bestand pflegen. | `travel-planner--stopover-optimizer` |
| `UC-04` | `record-flight-segment` | `!` | changing | `Urlaubsplaner` | Flugverbindungen | Ein manuell recherchiertes, datiertes `Flugsegment` inklusive `Preis-Snapshot` im Segmentbestand pflegen. | `travel-planner--stopover-optimizer`, `external-provider--flight-api-and-airline` |
| `UC-05` | `search-flight-segments` | `!` | changing | `Urlaubsplaner` (Supporting: `Externe Flugdaten-Quelle`) | Flugverbindungen | Aktuelle datierte `Flugsegment`e fuer ausgewaehlte Teilstrecken eines `Reiseplan`s unter Einhaltung des `Abfragekontingent`s ueber die externe Flugdaten-Quelle in den Bestand uebernehmen. | `travel-planner--stopover-optimizer`, `operator--self-hoster`, `external-provider--flight-api-and-airline` |
| `UC-06` | `configure-query-quota` | `!` | changing | `Betreiber` | Flugverbindungen | Das maximale `Abfragekontingent` pro Zeitraum fuer externe Flugdaten-Quellen verbindlich festlegen. | `operator--self-hoster`, `external-provider--flight-api-and-airline` |
| `UC-07` | `compare-stopover-routes` | `!` | observing (read-only) | `Urlaubsplaner` | Routenvergleich & Organisation | Alle gueltigen Stopover-Kombinationen eines `Reiseplan`s im `Routenvergleich` nach Familien-Gesamtpreis, Regel-Erfuellung und Nachtflug-Anteil pruefen. | `travel-planner--stopover-optimizer`, `external-provider--flight-api-and-airline` |
| `UC-08` | `organize-saved-route` | `!` | changing | `Urlaubsplaner` | Routenvergleich & Organisation | Eine ausgewaehlte Routen-Kombination aus dem `Routenvergleich` als `Flugroute` in der eigenen Favoriten- und Merkliste organisieren. | `travel-planner--stopover-optimizer` |
| `UC-09` | `track-external-booking` | `!` | changing | `Urlaubsplaner` | Routenvergleich & Organisation | Den externen Buchungsstatus einzelner `Flugsegment`e einer gespeicherten `Flugroute` bis zum vollstaendigen Abschluss fortschreiben. | `travel-planner--stopover-optimizer`, `external-provider--flight-api-and-airline` |

## Persona value ranking (advisory)

- **`travel-planner--stopover-optimizer` (Kernwert fuer die Urlaubsplanung):**
  1. Hoch (unmittelbarer Kernnutzen): `UC-01` (Reiseplan), `UC-02` (Halbweg-Stopovers), `UC-04` (manuelles Flugsegment), `UC-07` (Routenvergleich), `UC-05` (automatische Flugsuche).
  2. Mittel (starke Arbeitserleichterung beim Organisieren): `UC-03` (Wochenflugplan), `UC-08` (Flugroute organisieren).
  3. Ergaenzend (Abschluss nach Routenwahl): `UC-09` (externen Buchungsstatus fortschreiben).
- **`operator--self-hoster` (Betriebs- und Kostensicherheit):**
  1. Zwingende Voraussetzung fuer `UC-05`: `UC-06` (Abfragekontingent begrenzen).
  2. Hoher Nutzen fuer Unabhaengigkeit von API-Ausfaellen: `UC-03`, `UC-04`.
- **`external-provider--flight-api-and-airline` (Korrekte Daten- und Buchungsgrenze):**
  1. Kritische Schnittstellen-Treue: `UC-05` (Preis-Snapshot-Datierung, Fehlerbehandlung), `UC-06` (Limit-Schutz), `UC-07` (sichtbares Alter von Preis-Snapshots), `UC-09` (Transparenz getrennter Einzeltickets ohne Buchungsgarantie).

## Quality review against sizing rules

- **Rule 1 (One goal, one primary actor):** All 9 use cases state a single active-verb goal and pass the closure test; no goal joins two independent user outcomes.
- **Rule 2 (Goal-shaped, never component-shaped):** Zero technical channels or UI/server words in use-case names or goals.
- **Rule 3 (Level discipline):** All 9 are `!` user-goal leaves; no `+` summary needed at this size (9 leaves across 3 clear boundaries).
- **Rule 4 (Mutation containment):** `UC-07` is explicitly `observing (read-only)` and performs zero state changes; all state mutations live in their respective `changing` use cases (`UC-01` to `UC-06`, `UC-08`, `UC-09`).
- **Rule 7 (Implementation independence):** All goals remain true regardless of frontend, backend, database, or flight API provider.
- **Boundary alignment:** Every event in `eventstorming.md` (all 25 events) maps cleanly to one of `UC-01` through `UC-09` with zero orphans.
