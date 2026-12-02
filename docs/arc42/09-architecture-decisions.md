# 9. Architecture Decisions

Dieses Kapitel ist ein Register. Jeder ADR liegt als eigene MADR-Datei unter `adr/`.

| ADR | Titel | Status | Datum | Entscheidung |
|---|---|---|---|---|
| [ADR-0001](adr/ADR-0001-json-file-persistence.md) | Persistenz als atomar geschriebene JSON-Datei | accepted (amended 2026-12-01) | 2026-12-01 | Drei JSON-Dokumente mit Temp-Datei plus Rename statt Datenbankdienst |
| [ADR-0002](adr/ADR-0002-flight-data-provider-boundary.md) | Flugdaten-Anbieter hinter Component interface mit lokalem Zwilling | accepted | 2026-12-01 | Anbieter-Austausch ohne Domaenenänderung; deterministischer Twin fuer Tests |
| [ADR-0003](adr/ADR-0003-separate-leg-price-search.md) | Getrennte Leg-Preise vor durchgehenden Multi-City-Tickets | accepted | 2026-12-02 | Beide Anbieter koennen One-Way-Legs; Summe wird als getrennte Buchung gekennzeichnet |

Der Index des ADR-Verzeichnisses steht in [`adr/README.md`](adr/README.md).
