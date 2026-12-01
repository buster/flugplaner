# Proposal: manual-flight-inventory-and-route-comparison

## Release note

Wiederkehrende Wochenflugplaene und konkrete Flugsegmente lassen sich pflegen, und der Routenvergleich zeigt daraus gueltige Stopover-Routen sortiert nach Familienpreis oder Gesamtbewertung.

## Use-Case Context

- Use-case ID: `maintain-weekly-flight-schedule`, `record-flight-segment`, `compare-stopover-routes`
- Ideation topic: `stopover-flight-planning`
- Seed path: `givn/ideation/stopover-flight-planning/changes/manual-flight-inventory-and-route-comparison.md`
- Confirmed Personas: `travel-planner--stopover-optimizer`, `external-provider--flight-api-and-airline` — both confirmed in the ideation handoff on 2026-12-01 and promoted to `givn/personas/`.

## Review Context

- Review kind: self-review
- Reason: bounded continuation of a fully decided ideation topic within one developer context; no public contract, security, concurrency, or destructive operation is introduced.

## Problem / Opportunity

Der `Reiseplan` kennt Zielkandidaten und freigegebene Stopover-Staedte, aber noch keine Fluege. Ohne gespeicherte Flugtage und datierte Preis-Snapshots kann der Planer keine konkrete Hin- und Rueckreise vergleichen. Er muss Airlines, Wochentage, Teilstrecken und Preise weiterhin ausserhalb der Anwendung nachhalten.

## Proposed Solution

- **Wochenflugplaene:** Airline, Strecke, Wochentage, typische Abflug- und Ankunftszeit, Dauer, Nachtflug-Kennzeichen und Notiz pflegen; archivierte Plane erscheinen nicht mehr in der aktiven Liste.
- **Flugsegmente:** Datierte Direktfluege mit Airline, Flugnummer, Abflug/Ankunft, Dauer, Nachtflug-Kennzeichen, Preis mit Waehrung und Bezugsbasis (`pro Person` oder `fuer Familie`), Preis-Snapshot-Zeitpunkt und Notiz pflegen. Eine Preisaktualisierung erhaelt die Notiz; archivierte Segmente fehlen im Vergleich.
- **Routenvergleich:** Fuer einen `Reiseplan` alle gueltigen Hin- und Rueckrouten aus aktiven Segmenten berechnen. Hart ausgeschlossen werden zeitlich unmoegliche Ketten, Verbindungen ausserhalb des Reisezeitraums, Stopover ausserhalb des Aufenthaltsfensters, mehr als die erlaubten Stopover, gleicher Rueckflug-Stopover bei Pflicht und gemischte Waehrungen. Sichtbar bewertet werden der Nachtflug-Anteil auf Langstrecken und manuelle Stopovers ausserhalb des Streckenmitte-Korridors. Sortierung: `Familienpreis` oder `Gesamtbewertung`; bei leerem Ergebnis nennt die Anwendung den Grund.

## Capability Routing

`givn spec route` reports no signal (tied candidates).

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| maintain-weekly-flight-schedule | no signal | NEW in maintain-weekly-flight-schedule | new goal; no permanent capability exists |
| record-flight-segment | no signal | NEW in record-flight-segment | new goal; no permanent capability exists |
| compare-stopover-routes | no signal | NEW in compare-stopover-routes | new observing goal; no permanent capability exists |

## Out of Scope

- Automatische Flugsuche und Abfragekontingent (Seed 4).
- Speichern, Favorisieren und Buchen von Routen (Seed 3).
- Klimadatenbasierte Zielsuche, Hotels, Zahlung.
- Waehrungsumrechnung: gemischte Waehrungen werden ausgeschlossen, nicht umgerechnet.

## Open Questions

Keine offenen Fragen.

### Question status of the intersecting ideation questions

- `Q1` (Datenquelle) — **answered**: Hybrid; this change delivers the manual half. Source: `givn/ideation/stopover-flight-planning/questions.md`.
- `Q5` (Zeitmodell) — **answered**: dated `Flugsegment` plus `Wochenflugplan`. Source: same.
- `Q6` (harte Filter vs. weiche Bewertung) — **answered**: structural rules hard, comfort soft with switchable sorting. Source: same.
- `Q2` (Nutzungsmodell) — **out of scope**: already decided and implemented in `travel-plan-and-halfway-stopovers`.
- `Q3` (Buchungsgrenze) — **out of scope**: belongs to `saved-routes-and-external-booking`.
