# Proposal: ber-destinations-import

## Release note

Die BER-Zielliste laesst sich im UI importieren, und jede Verbindung Berlin nach Ziel wird mit Airline und Flugzeit als Flugverbindung gespeichert.

## Use-Case Context

- Use-case ID: `import-ber-destinations`
- Ideation topic: `stopover-flight-planning`
- Seed path: none
- Confirmed Personas: `operator--self-hoster`, `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: bounded import of a public airport page into the existing connection list; no payment or auth.

## Problem / Opportunity

Der Planer liest die BER-Zielliste auf ber.berlin-airport.de und muss die Paare manuell uebertragen. Die Seite liefert eine statische Tabelle mit Stadt, Flughafen, Airline und Flugzeit; diese Daten fehlen im Verbindungsbestand.

## Proposed Solution

- Ein Knopf `BER-Ziele importieren` auf der Verbindungsseite laedt die feste Seite, parst die Tabellen und legt fuer jeden Zielflughafen eine `Flugverbindung` Berlin (BER) -> Ziel an.
- Gespeichert werden Airline (ohne Klammerzusaetze) und Flugzeit in Minuten. Bestehende gleiche Strecken werden aktualisiert, nicht dupliziert.
- Ziele ohne Flughafen im Verzeichnis werden gemeldet und uebersprungen; die uebrigen werden gespeichert. Der Bericht nennt neu, aktualisiert, uebersprungen und Fehler.
- Die Quelle ist fest; Tests nutzen eine lokale HTML-Datei.
- Die Rueckrichtung (Ziel -> BER) wird nicht angelegt; die Seite beschreibt nur Abfluege ab BER.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| import-ber-destinations | no signal | NEW in import-ber-destinations | new source-specific goal |

## Out of Scope

- Andere Flughaefen als BER.
- Rueckrichtung, Wochentage, konkrete Daten.
- Ziele, die nicht im Flughafen-Verzeichnis stehen.

## Open Questions

Keine offenen Fragen.
