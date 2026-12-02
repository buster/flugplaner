# Proposal: stopover-connection-status

## Release note

Die Stopover-Auswahl kennzeichnet jeden Vorschlag als verbunden oder nicht verbunden, je nachdem ob im Flugbestand aktive Teilstrecken fuer beide Legs liegen.

## Use-Case Context

- Use-case ID: `select-halfway-stopovers`
- Ideation topic: `stopover-flight-planning`
- Seed path: none (follow-up to the archived `stopover-flight-planning` seeds)
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: small, bounded extension of an existing use case with one new display rule; no new aggregate, contract, or security boundary.

## Problem / Opportunity

Die Auswahl zeigt Drehkreuze rein geografisch. Ein Vorschlag kann im Bestand keine einzige Teilstrecke haben. Der Planer investiert Zeit in eine Stadt, die aktuell nicht angebunden ist.

## Proposed Solution

- Fuer jeden Vorschlag prueft die Anwendung den aktiven Flugbestand: existiert ein aktives Segment Startort -> Drehkreuz und ein aktives Segment Drehkreuz -> Zielkandidat, gilt der Vorschlag als `verbunden`. Sonst erscheint `keine Verbindung im Bestand`.
- Die Pruefung betrachtet nur die Hinrichtung (Startort -> Drehkreuz -> Zielkandidat). Die Rueckrichtung und konkrete Flugdaten bleiben Aufgabe des `Routenvergleichs`.
- Der Status ist eine Anzeige, kein Filter: nicht verbundene Vorschlaege bleiben auswaehlbar. Es entstehen keine Abfragekosten.
- `verbunden` heisst nicht buchbar; es heisst nur, dass beide Teilstrecken im Bestand liegen.

## Capability Routing

`givn spec route` reports no signal (tied candidates).

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| select-halfway-stopovers | no signal | EXTEND select-halfway-stopovers | existing capability; this adds one display rule to its proposals |

## Out of Scope

- Automatische Verfuegbarkeitspruefung oder Datumsabgleich (spaeterer Change).
- Harte Filterung nicht verbundener Hubs.
- Rueckrichtung als eigener Verbindungsstatus.

## Open Questions

Keine offenen Fragen. Die Semantik ist entschieden: `verbunden` bedeutet beide Teilstrecken im aktiven Bestand, ohne Datumspruefung.
