# 4. Solution Strategy

- **Monolith mit zwei Domain-Components:** `TravelPlanner` und `StopoverSelector` implementieren je eine Component interface. Der Web-Adapter ruft nur diese Schnittstellen auf; nur der Composition Root kennt die Implementierungen.
- **Server-gerenderte Formulare:** Express liefert HTML aus typisierten Template-Funktionen mit escapten Interpolationen. POST-Redirect-GET verhindert Doppelabsendungen; es gibt kein clientseitiges JavaScript.
- **Domaene zuerst validieren:** Alle Regeln aus `configure-travel-plan` und `select-halfway-stopovers` werden vor jedem Schreibvorgang im Domain-Code geprueft. Die Oberflaeche zeigt den exakten Regeltext.
- **Atomare Dateipersistenz:** Ein JSON-Dokument mit `version`-Feld, geschrieben ueber Temp-Datei und Rename. Schreibvorgaenge werden im Prozess serialisiert; ein abgebrochener Schreibvorgang laesst den vorherigen Stand intakt.
- **Referenzdaten validieren:** `airports.json` wird beim Start vollstaendig geprueft. Eine fehlerhafte Datei verhindert den Start, statt mit Teil-Daten falsche Distanzen zu berechnen.
- **Ausfuehrbare Spezifikation:** Gherkin-Szenarien sind die Tests. Komponentenszenarien pruefen Regeln und Grenzfaelle; vier Browser-E2E-Szenarien pruefen die echten Nutzeraktionen.
- **Zwei Testebenen, zwei Runner:** `scripts/run-gherkin.mjs` fuer non-E2E, `e2e/run-e2e.mjs` fuer `@e2e` mit Playwright. Beide schreiben Givns Ergebnisdatei und lehnen leere oder uebersprungene Laeufe ab.
- **Coverage als getrennte Messung:** c8 ueber `NODE_V8_COVERAGE` erzeugt getrennte non-E2E- und E2E-Cobertura-Berichte; ein Merge-Schritt kombiniert beide.

- **Manueller Flugbestand:** `Wochenflugplan` und `Flugsegment` werden in einem zweiten JSON-Dokument gespeichert; dieselbe atomare Schreibstrategie wie der Planbestand.
- **Filter vor Bewertung:** Der `Routenvergleich` schliesst zeitlich oder strukturell unmoegliche Ketten hart aus und bewertet erst danach Nachtflug-Anteil und Korridor-Abweichungen. Damit sind gueltige und guenstige Routen nicht durch Komfortkriterien verdeckt.
- **Nachvollziehbare Preise:** Jedes Segment traegt Waehrung, Bezugsbasis und Snapshot-Zeitpunkt; gemischte Waehrungen werden nicht stillschweigend addiert.

- **Snapshot statt Referenz:** Eine gespeicherte `Flugroute` kopiert die Segmentdaten und Preise. Ein spaeter archiviertes Segment bleibt in der Route lesbar; der Vergleich arbeitet weiter nur mit aktiven Segmenten.
- **Abgeleiteter Buchungsstatus:** Der Status `gespeichert` / `teilweise gebucht` / `vollstaendig gebucht` wird aus den Segmentbuchungen berechnet, nie separat gespeichert.

- **Kontingent vor dem Aufruf:** Die Anfragezahl wird aus dem Datumsfenster (optional nach Wochenflugplan gefiltert) berechnet und vor dem Anbieteraufruf gegen das Monatslimit geprueft; der Verbrauch wird vor dem Aufruf erhoeht, damit auch Fehler kostenwirksam sind.
- **Anbieter-Zwilling:** Die externe Quelle ist eine Component interface; der deterministische lokale Anbieter bildet sie in Tests und lokalem Betrieb ab. Ein echter HTTP-Anbieter ersetzt nur den Adapter.

- **Verbindungsstatus aus dem Bestand:** Die Stopover-Seite kennzeichnet einen Vorschlag als `verbunden`, wenn beide Teilstrecken (Startort -> Hub, Hub -> Ziel) als aktive Segmente vorliegen. Das ist eine Anzeige, kein Filter; konkrete Flugdaten und Datumspruefung bleiben im `Routenvergleich`.

- **Leichtgewichtige Flugverbindung:** Eine direkte Strecke ohne Datum, Wochentag, Zeit oder Preis wird als eigene Liste erfasst. Ein Zeilenparser akzeptiert `BER-DOH`, `BER -> DOH` und `BER-DOH; Airline`. Der Verbindungsstatus prueft je Leg, ob ein Segment, ein Wochenflugplan oder eine Flugverbindung aktiv ist.

- **UI-Import und Reload:** Der Betreiber startet den OurAirports-Import im UI; die Anwendung filtert grosse planmaessige Flughaefen mit IATA-Code, mischt sie mit dem Bestand, schreibt atomar und laedt das Verzeichnis ohne Neustart neu. Bestehende Hub-Kennzeichen bleiben.
- **Serverseitige Flughafensuche:** Ein JSON-Endpunkt sucht in IATA, Stadt und Land; die Formulare nutzen ihn per progressive Enhancement. Die Suche bleibt der Ort fuer spaetere komplexe Filter.

- **Vollstaendiger Flughafen-Datensatz:** Der Import uebernimmt Name, Region, Kontinent, Hoehe, Ident/ICAO, Homepage, Wikipedia, Keywords, Typ und Scheduled-Service als optionale Felder. Die Directory-Seite zeigt sie in einer serverseitigen Ergebnistabelle.

- **BER-Zielliste als Verbindungsquelle:** Ein Knopf auf der Verbindungsseite laedt die feste BER-Seite, parst die Tabellen und legt BER -> Ziel mit Airline und Flugzeit an. Bestehende Strecken werden aktualisiert; unbekannte Ziele werden gemeldet.

- **Streckennetz-Import:** AeroDataBox liefert Direktziele mit Airlines und durchschnittlichen taeglichen Fluegen. Der Import upsertet `Flugverbindung`en mit Quelle, Saison, Stichtag und `lastSeen`; er verbraucht eine Anfrage aus dem monatlichen Kontingent.

- **Wochenmuster aus FIDS:** 14 Fenster einer Beispielwoche werden zu Wochentagsmustern je Strecke, Airline und Abflugzeit gruppiert und in `Wochenflugplan` upserted. Der Import verbraucht 14 Anfragen und cached pro Flughafen/Woche 7 Tage.
- **Stopover-Datumspaare:** Zwei aktive Wochenmuster (Start -> Drehkreuz, Drehkreuz -> Ziel) werden kombiniert. Fuer jede Wochentagskombination berechnet die Domain den naechsten Abflug, die Ankunft am Drehkreuz und den naechsten Weiterflug; nur Kalendertage im Aufenthaltsfenster erscheinen.
- **Verbindungssuche:** Direkte und Ein-Stopp-Kandidaten entstehen aus aktiven `Flugverbindung`en. Eine Teilstrecke ist `direkt`, wenn die gespeicherte Richtung passt, sonst `abgeleitet` aus der Gegenrichtung. Die Anzeige kennzeichnet diese Annahme.
- **Erreichbare Stopover:** Die Stopover-Auswahl kombiniert die geografischen Halbweg-Vorschlaege mit den Ein-Stopp-Kandidaten der Verbindungssuche. Staedte ausserhalb des Korridors erscheinen in einem eigenen auswaehlbaren Abschnitt; der Verbindungsstatus nutzt dieselbe abgeleitete Richtung.
- **Auswahl nur mit Verbindung:** Die Halbweg-Tabelle bietet nur Vorschlaege mit `verbunden` oder `verbunden (abgeleitet)` an. Unverbundene Vorschlaege werden ausgeblendet und gezaehlt; die manuelle Ergaenzung bleibt fuer bekannte, noch nicht importierte Strecken.
- **Netzwerk erkunden:** Fehlende Treffer bieten den Import von Start- und Zielflughafen an. Jede Direktziel-Zeile der Netzwerkseite laesst sich mit einem Klick laden. Die Anwendung importiert nur auf Klick, nennt die Kosten und zeigt einen Ruecklink zur Suche.
- **Zwei Stopps:** Die Suche bildet zusaetzlich drei Teilstrecken ueber zwei verschiedene Drehkreuze. Jede Teilstrecke traegt ihre Richtungsherkunft; hoechstens 100 Kandidaten werden nach den Drehkreuz-Codes sortiert.
- **Getrennte Preissuche:** Fuer eine Route werden die Legs einzeln als One-Way bei SerpApi und/oder Ignav abgefragt. Die guenstigsten Leg-Angebote werden summiert und als getrennte Buchungen gekennzeichnet. Cache und anbieterspezifisches Kontingent begrenzen Kosten und Latenz.
