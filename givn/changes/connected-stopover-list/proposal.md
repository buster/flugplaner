# Proposal: connected-stopover-list

## Release note

Die Stopover-Auswahl bietet nur Halbweg-Vorschlaege mit einer Verbindung im Bestand an und nennt die Anzahl der nicht angebotenen Drehkreuze.

## Use-Case Context

- Use-case ID: `select-halfway-stopovers`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: narrows the existing selectable halfway list to connected proposals; no new source, persistence, or booking.

## Problem / Opportunity

Die Stopover-Seite listet alle geografischen Halbweg-Drehkreuze, auch wenn fuer beide Legs keine Verbindung im Bestand existiert. Fuer Berlin nach Auckland erscheinen dadurch Staedte wie Nairobi, obwohl der Planer keine BER-NBO-AKL-Verbindung kennt. Die lange Liste unverbundener Staedte verdraengt die tatsaechlich erreichbaren Optionen und suggeriert Verfuegbarkeit, die nicht belegt ist.

## Proposed Solution

- **Auswahl filtern:** Die Tabelle der Halbweg-Vorschlaege zeigt nur noch Vorschlaege mit `verbunden` oder `verbunden (abgeleitet)`.
- **Transparenz:** Ein Hinweis nennt die Anzahl der Halbweg-Drehkreuze, die wegen fehlender Verbindung nicht angeboten werden.
- **Leere verbundene Liste:** Gibt es geografische Vorschlaege, aber keinen verbundenen, nennt die Anwendung den Grund.
- **Erreichbare Staedte:** Der Abschnitt `Erreichbare Stopover-Staedte` bleibt die primaere Liste der verfuegbaren Optionen.
- **Manuelle Ergaenzung:** Der Planer kann weiterhin eine Stadt manuell eintragen, wenn er eine Verbindung kennt, die noch nicht importiert ist.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| select-halfway-stopovers | no signal | EXTEND select-halfway-stopovers | same selection screen, narrower set of offered halfway proposals |

## Out of Scope

- Aenderung der geografischen Korridorberechnung.
- Filterung des Diagnose-Fallbacks `Naechstgelegene Drehkreuze ausserhalb des Korridors`.
- Neue Importe oder externe Abfragen.
- Buchung, Preise und Datumsangaben.

## Open Questions

### D1 — Unverbundene Halbweg-Vorschlaege

- Question: Sollen Halbweg-Drehkreuze ohne Verbindung im Bestand weiterhin auswaehlbar sein?
- Options:
  1. **Nicht anbieten** — die Tabelle zeigt nur verbundene Vorschlaege, ein Hinweis nennt die Anzahl der ausgeblendeten; gain: keine Scheinoptionen, kuerzere Liste; cost: der Planer sieht die geografische Alternative nicht mehr ohne manuelle Eingabe; in practice: Nairobi verschwindet, Dubai und Peking bleiben.
  2. **Weiter anzeigen** — Status `keine Verbindung im Bestand` bleibt sichtbar; gain: alle geografischen Optionen bleiben sichtbar; cost: die Liste bleibt lang und suggeriert Verfuegbarkeit.
- Question status: answered — der Nutzer hat das Ausblenden am 02.12.2026 gefordert.
