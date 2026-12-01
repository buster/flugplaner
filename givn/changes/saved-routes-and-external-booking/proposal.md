# Proposal: saved-routes-and-external-booking

## Release note

Eine Route aus dem Vergleich laesst sich als Favorit speichern, kommentieren und verwerfen, und der externe Buchungsstatus jedes Segments wird bis zur vollstaendig gebuchten Flugroute fortgeschrieben.

## Use-Case Context

- Use-case ID: `organize-saved-route`, `track-external-booking`
- Ideation topic: `stopover-flight-planning`
- Seed path: `givn/ideation/stopover-flight-planning/changes/saved-routes-and-external-booking.md`
- Confirmed Personas: `travel-planner--stopover-optimizer`, `external-provider--flight-api-and-airline`

## Review Context

- Review kind: self-review
- Reason: bounded continuation of a decided topic; no public contract, security, concurrency, or destructive operation beyond a confirmed route discard.

## Problem / Opportunity

Der Routenvergleich ist fluechtig. Nach der Entscheidung fuer eine Route muss der Planer sie festhalten, mit Notizen versehen und den schrittweisen Kauf getrennter Einzeltickets verfolgen. Ohne diesen Schritt gehen Favoriten und Buchungsstaende verloren.

## Proposed Solution

- **Route speichern:** Eine Vergleichszeile wird als `Flugroute` mit Segment-Snapshots, Stopover-Staedten, Familienpreis und Nachtflug-Anteil gespeichert. Dieselbe Segmentkette im selben Plan erzeugt kein Duplikat.
- **Organisieren:** Favorit setzen, Notiz speichern, Route verwerfen. Verwerfen ist nur mit Bestaetigung moeglich, sobald ein Segment gebucht ist.
- **Buchung nachhalten:** Je Segment PNR, Plattform und tatsaechlich gezahlter Betrag erfassen oder zuruecksetzen. Status `gespeichert`, `teilweise gebucht`, `vollstaendig gebucht` folgt automatisch; bezahlte und offene Summen werden getrennt gezeigt. Die Anwendung bucht nicht selbst und garantiert keinen Preis.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| organize-saved-route | no signal | NEW in organize-saved-route | new goal; no permanent capability exists |
| track-external-booking | no signal | NEW in track-external-booking | new goal; no permanent capability exists |

## Out of Scope

- Zahlungsabwicklung und Ticketausstellung (Frame und `Q3`).
- Automatische Flugsuche (Seed 4).
- Loeschen eines Reiseplans.

## Open Questions

Keine offenen Fragen. `Q3` (Buchungsgrenze) ist beantwortet: externe Buchung mit segmentweiser Statusverfolgung.
