# Proposal: reachable-stopovers

## Release note

Die Stopover-Auswahl zeigt erreichbare Staedte aus der Verbindungssuche als auswaehlbare Vorschlaege und kennzeichnet abgeleitete Gegenrichtungen als `verbunden (abgeleitet)`.

## Use-Case Context

- Use-case ID: `select-halfway-stopovers`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: extends the existing read-only stopover selection with a connection-based candidate list; no booking or external calls.

## Problem / Opportunity

Die Stopover-Seite zeigt nur geografische Halbweg-Drehkreuze. Fuer Berlin nach Auckland sind die attraktiven Ein-Stopp-Staedte Dubai, New York und Peking, aber Dubai und Peking liegen ausserhalb des Korridors und muessen umstaendlich manuell eingetragen werden. Zusaetzlich wertet die Seite eine nur in der Gegenrichtung gespeicherte Strecke als `keine Verbindung`, obwohl die Verbindungssuche dieselbe Strecke als `abgeleitet` anbietet.

## Proposed Solution

- **Erreichbare Staedte:** Die Stopover-Seite zeigt zusaetzlich alle Ein-Stopp-Kandidaten aus dem aktiven Verbindungsbestand, die nicht schon als Halbweg-Vorschlag erscheinen. Jede Stadt hat eine Checkbox und beide Legs mit Airline, Frequenz, Saison und Dauer.
- **Abgeleitete Richtung:** Existiert eine Teilstrecke nur in der Gegenrichtung, gilt der Vorschlag als `verbunden (abgeleitet)`. Die Anwendung erklaert die Annahme sichtbar.
- **Halbweg-Vorschlaege:** Die bestehende Tabelle zeigt statt `keine Verbindung im Bestand` nun `verbunden` oder `verbunden (abgeleitet)`.
- **Freigabe:** Ausgewaehlte erreichbare Staedte werden wie bisher im `Reiseplan` gespeichert; ausserhalb des Korridors bleiben sie als manuelle Ergaenzung gekennzeichnet.
- **Keine Verbindung:** Staedte ohne beide Legs erscheinen nicht in der neuen Liste.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| select-halfway-stopovers | no signal | EXTEND select-halfway-stopovers | same stopover selection screen gains connection-based candidates and a derived-direction status |

## Out of Scope

- Buchung, Preise, Datumsangaben und Verfuegbarkeit.
- Mehr als ein Stopp.
- Automatische Pruefung, ob eine abgeleitete Gegenrichtung real fliegt.
- Aenderung der Korridor-Voreinstellungen des `Reiseplan`s.

## Open Questions

### D1 — Abgeleitete Gegenrichtungen in der Stopover-Auswahl

- Question: Soll eine nur in der Gegenrichtung gespeicherte Teilstrecke als verbunden gelten?
- Options:
  1. **Ja, mit Kennzeichnung** — Status `verbunden (abgeleitet)`; gain: die vorhandenen AKL-Importe werden nutzbar; cost: die Gegenrichtung ist nicht separat belegt; in practice: `AKL-DXB` macht `DXB-AKL` auswaehlbar.
  2. **Nein** — nur die gespeicherte Richtung zaehlt; gain: jede Teilstrecke ist belegt; cost: die meisten Ein-Stopp-Kandidaten bleiben trotz Verbindungssuche unsichtbar.
- Question status: answered — der Nutzer hat die Kennzeichnung am 02.12.2026 bestaetigt.

### D2 — Erreichbare Staedte ausserhalb des Korridors

- Question: Sollen Staedte mit beiden Legs, aber ausserhalb des Halbweg-Korridors, als auswaehlbare Vorschlaege erscheinen?
- Options:
  1. **Ja, eigener Abschnitt** — gain: Dubai und Peking sind direkt auswaehlbar; cost: die Seite zeigt Staedte, die nicht ungefaehr auf halber Strecke liegen; in practice: ein Abschnitt `Erreichbare Stopover-Staedte` mit Checkboxen.
  2. **Nein, nur manuelle Eingabe** — gain: die Halbweg-Semantik bleibt strikt; cost: der Nutzer muss Codes kennen und eintragen.
- Question status: answered — der Nutzer hat den auswaehlbaren Abschnitt am 02.12.2026 angefordert.
