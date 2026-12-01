# 4. Solution Strategy

- **Monolith mit zwei Domain-Components:** `TravelPlanner` und `StopoverSelector` implementieren je eine Component interface. Der Web-Adapter ruft nur diese Schnittstellen auf; nur der Composition Root kennt die Implementierungen.
- **Server-gerenderte Formulare:** Express liefert HTML aus typisierten Template-Funktionen mit escapten Interpolationen. POST-Redirect-GET verhindert Doppelabsendungen; es gibt kein clientseitiges JavaScript.
- **Domaene zuerst validieren:** Alle Regeln aus `configure-travel-plan` und `select-halfway-stopovers` werden vor jedem Schreibvorgang im Domain-Code geprueft. Die Oberflaeche zeigt den exakten Regeltext.
- **Atomare Dateipersistenz:** Ein JSON-Dokument mit `version`-Feld, geschrieben ueber Temp-Datei und Rename. Schreibvorgaenge werden im Prozess serialisiert; ein abgebrochener Schreibvorgang laesst den vorherigen Stand intakt.
- **Referenzdaten validieren:** `airports.json` wird beim Start vollstaendig geprueft. Eine fehlerhafte Datei verhindert den Start, statt mit Teil-Daten falsche Distanzen zu berechnen.
- **Ausfuehrbare Spezifikation:** Gherkin-Szenarien sind die Tests. Komponentenszenarien pruefen Regeln und Grenzfaelle; vier Browser-E2E-Szenarien pruefen die echten Nutzeraktionen.
- **Zwei Testebenen, zwei Runner:** `scripts/run-gherkin.mjs` fuer non-E2E, `e2e/run-e2e.mjs` fuer `@e2e` mit Playwright. Beide schreiben Givns Ergebnisdatei und lehnen leere oder uebersprungene Laeufe ab.
- **Coverage als getrennte Messung:** c8 ueber `NODE_V8_COVERAGE` erzeugt getrennte non-E2E- und E2E-Cobertura-Berichte; ein Merge-Schritt kombiniert beide.
