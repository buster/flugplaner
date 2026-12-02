# 2. Architecture Constraints

## Technical constraints

| Constraint | Motivation |
|---|---|
| Node.js 22 LTS auf dem Host, Container auf der Node-22-LTS-Linie | Host-Runtime `v22.20.0` (2026-12-01); LTS statt kurzlebiger Hauptversion. |
| Server-gerendertes HTML; JavaScript nur als progressive Enhancement | Formulare funktionieren ohne JavaScript. Die Flughafensuche nutzt ein kleines Skript fuer Trefferlisten; die Suche selbst laeuft serverseitig. |
| Gherkin ist die ausfuehrbare Spezifikation | `verify.command` und `verify.e2e_command` fuehren `.feature`-Dateien ueber cucumber-js aus. |
| Browser-E2E mit Playwright | Vorgegebener Standardtreiber; eine echte Browsergrenze fuer jede Nutzeraktion. |
| Persistenz ohne Datenbankdienst im ersten Schritt | Persoenliches Werkzeug mit einem Schreiber; kein zusaetzlicher Dienst fuer wenige Plaene. |
| Keine externen Dienste im Betrieb | Flugdaten kommen ueber einen gekapselten Anbieter mit lokalem deterministischem Zwilling; kein Netzwerkaufruf. |
| Kontingent vor jedem externen Abruf | Keine Anfrage ohne geprueftes Restkontingent; 0 pausiert. Gilt fuer Suche und Streckennetz. |
| AeroDataBox nur mit Key | Ohne `AERODATABOX_API_KEY` wird kein Streckennetz abgerufen; der Bericht nennt den Grund. |
| FIDS maximal 12 Stunden pro Call | Eine Beispielwoche kostet 14 Calls (7 Tage, zwei 12-Stunden-Fenster). |
| Preisanbieter nur mit Key | Ohne `SERPAPI_API_KEY` beziehungsweise `IGNAV_API_KEY` wird der Anbieter uebersprungen und der Grund genannt. |
| Getrennte Leg-Preise in Version 1 | Jedes Leg wird als One-Way gesucht; die Summe ist keine durchgehende Buchung. |
| Preis-Cache 12 Stunden | Identische Leg-Anfragen werden wiederverwendet; `Neu abrufen` erzwingt einen Aufruf. |
| Getrenntes Preiskontingent | SerpApi und Ignav haben eigene Monatszaehler; ein erschoepfter Anbieter blockiert den anderen nicht. |

## Organisational constraints

| Constraint | Motivation |
|---|---|
| Givn-Lebenszyklus mit Proposal, Specs, Design, Tasks, Review, Archive | Nachvollziehbare Entscheidungen und ausfuehrbare Spezifikation. |
| Ein atomarer Commit pro kohaerenter Verhaltenscharge | Rueckverfolgbarkeit von Szenario zu Implementierung. |
| Coverage-Gate mit getrennten non-E2E- und E2E-Berichten | Beide Testebenen werden belegt, nicht nur eine. |

## Conventions

| Convention | Motivation |
|---|---|
| Deutsch als Domaenensprache in Spezifikation und Oberflaeche | Der Planer denkt in diesen Begriffen; `docs/glossary.md` ist fuehrend. |
| Eine Schrittdefinitionsdatei pro Capability | Archiv-Integritaet und klare Zuordnung. |
| Validierungsfehler als Regelverstoss mit exaktem Text | Szenarien pruefen konkrete Hinweise, nicht nur HTTP-Status. |
