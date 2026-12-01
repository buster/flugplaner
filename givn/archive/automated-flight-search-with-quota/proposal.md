# Proposal: automated-flight-search-with-quota

## Release note

Der Betreiber setzt ein monatliches Abfragekontingent, und der Planer uebernimmt aktuelle direkte Flugsegmente fuer eine Teilstrecke automatisch aus der angebundenen Flugdaten-Quelle, solange das Kontingent reicht.

## Use-Case Context

- Use-case ID: `configure-query-quota`, `search-flight-segments`
- Ideation topic: `stopover-flight-planning`
- Seed path: `givn/ideation/stopover-flight-planning/changes/automated-flight-search-with-quota.md`
- Confirmed Personas: `travel-planner--stopover-optimizer`, `operator--self-hoster`, `external-provider--flight-api-and-airline`

## Review Context

- Review kind: self-review
- Reason: bounded continuation; a quota limits external cost, no public contract or security boundary.

## Problem / Opportunity

Manuell gepflegte Segmente reichen fuer die Breite des Fruehjahrs nicht. Automatische Abfragen sparen Recherchezeit, koennen aber Kosten und Rate-Limits verursachen. Ohne verbindliches Kontingent waere die Automatik nicht verantwortbar.

## Proposed Solution

- **Kontingent:** Der Betreiber setzt die maximale Zahl monatlicher Anfragen (`0` pausiert). Status zeigt Limit, Verbrauch und Reset-Zeitpunkt.
- **Suche:** Der Planer waehlt Teilstrecke und Datumsfenster; optional filtert der gespeicherte `Wochenflugplan` die Abflugtage. Vor jedem Abruf prueft die Anwendung das Restkontingent; bei zu wenig Kontingent wird der Lauf blockiert und keine externe Anfrage gesendet.
- **Uebernahme:** Direktfluege werden als `Flugsegment` mit Herkunft `extern` und datiertem Preis-Snapshot uebernommen; existierende gleiche Fluege erhalten einen neuen Preis-Snapshot ohne Verlust manueller Notizen.
- **Fehler:** Ein Anbieterfehler wird protokolliert; bestehende Segmente bleiben unveraendert.
- **Digitaler Zwilling:** Die Flugdaten-Quelle ist als `FlightDataProvider` gekapselt; der deterministische lokale Anbieter ist der Zwilling fuer Tests und lokalen Betrieb. Es wird kein Netzwerkdienst kontaktiert.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| configure-query-quota | no signal | NEW in configure-query-quota | new operator goal; no permanent capability existed |
| search-flight-segments | no signal | NEW in search-flight-segments | new planner goal; no permanent capability existed |

## Out of Scope

- Reale HTTP-Anbindung an Amadeus/Duffel/Kiwi; der Zwilling bildet die Schnittstelle ab.
- Waehrungsumrechnung, Multi-City-Tarife.
- Automatische Wiederholung oder Hintergrundplanung.

## Open Questions

Keine offenen Fragen. `Q1` (Hybrid) beantwortet die Datenbeschaffung; das Kontingent sichert die Kostengrenze.
