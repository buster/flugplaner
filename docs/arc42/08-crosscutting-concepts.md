# 8. Cross-cutting Concepts

## Validierung und Fehlerbehandlung

- Domain-Validierung liefert `ValidationError` mit stabilem Regelcode und exaktem deutschen Text. Die Oberflaeche zeigt eine Fehlerzusammenfassung mit Ankern zu den Feldern und HTTP 422.
- Referenzdatenfehler beim Start beenden den Prozess mit klarer Meldung; es wird kein Teilzustand serviert.
- Persistenzfehler beim Schreiben lassen die vorherige Datei unveraendert (Temp-Datei plus Rename) und liefern eine Fehlerseite mit Rueckweg.

## Sicherheit

- Alle dynamischen HTML-Werte werden ueber den `html`-Tag escapt; Formulardaten werden nie ungefiltert ausgegeben.
- Es gibt keine Authentifizierung, weil der bestaetigte Scope ein persoenliches Werkzeug im eigenen Netz ist. Eine oeffentliche Bereitstellung ist nicht vorgesehen und waere ein eigener Change.
- Keine Secrets im Repository; Konfiguration ueber Umgebungsvariablen `PORT`, `DATA_DIR`, `AIRPORTS_FILE`.

## Konfiguration

| Variable | Default | Zweck |
|---|---|---|
| `PORT` | `8080` | HTTP-Port |
| `DATA_DIR` | `./data` | Verzeichnis fuer `travel-plans.json` |
| `AIRPORTS_FILE` | `./data/airports.json` | Referenzdatei mit Flughaefen und Hubs |

## Persistenz

Ein JSON-Dokument mit `version: 1`. Schreibvorgaenge laufen serialisiert ueber eine Promise-Kette, schreiben zuerst in eine Temp-Datei im gleichen Verzeichnis, rufen `fsync` und benennen sie anschliessend um. Ein fehlendes Dokument initialisiert einen leeren Bestand; ein korruptes oder unbekannt versioniertes Dokument verhindert den Start.

## Barrierefreiheit

Sichtbare Labels, eine `h1` pro Seite, Landmarks, sichtbarer Fokus, `lang="de"`, Kontrast mindestens 4.5:1 und reduzierte Bewegung. Die visuellen Baseline-Pruefungen laufen in jedem `@e2e`-Szenario.

## Testbarkeit

Die Domaene wird ueber Component interfaces getestet; die Oberflaeche ueber Playwright. Beide Ebenen laufen ueber dieselben `.feature`-Dateien. `strict: true` und die Ergebnisdatei-Pruefung verhindern stilles Bestehen.

## Logging

Ein Zeilen-Log auf stdout fuer Start, Referenzdatenfehler und Schreibfehler. Keine personenbezogenen Reisedaten im Log.

## Datums-, Zeit- und Waehrungsregeln

- Datumsangaben werden per Round-Trip gegen `Date` geprueft; unmoegliche Kalenderdaten wie `31.02.2027` werden abgelehnt.
- Flugdauern entstehen aus Abflug- und Ankunftsdatum plus Uhrzeit; Ankunft gleich Abflug ist ungueltig.
- Nachtflug-Kennzeichen: Dauer mindestens 360 Minuten und Abflug ab 19:00 oder vor 06:00.
- Preise tragen einen dreibuchstabigen Waehrungscode, eine Bezugsbasis und einen Snapshot-Zeitpunkt. Der Routenvergleich addiert nur gleiche Waehrungen.

## Flugbestand

`flight-inventory.json` folgt demselben atomaren Schreibmuster wie `travel-plans.json`: Temp-Datei, `fsync`, Rename, serialisierte Schreibvorgaenge. Ein fehlendes Dokument startet leer; ein korruptes oder unbekannt versioniertes Dokument verhindert den Start.

## Buchungsstatus und Summen

Jede Segmentbuchung traegt Status, PNR, Plattform und gezahlten Betrag. Der Routenstatus wird abgeleitet; bezahlte Summe und offener Betrag werden bei jeder Anzeige neu berechnet. Ein negativer Betrag wird vor jedem Schreibvorgang abgelehnt.

## Kontingent und Suchlaeufe

Das Monatskontingent wird bei Monatswechsel zurueckgesetzt. Der Verbrauch wird vor dem Anbieteraufruf erhoeht; blockierte Laeufe senden keine Anfrage. Jeder Lauf traegt Route, Fenster, Anfragezahl, Status und erzeugte/aktualisierte Segmente. Externe Segmente tragen Herkunft `extern` und einen Preis-Snapshot.

## Verbindungsstatus

`verbunden` bedeutet: ein aktives Segment Startort -> Hub und ein aktives Segment Hub -> Zielkandidat existieren. Archivierte Segmente zaehlen nicht. Die Pruefung ist rein lesend, ohne Datum, Preis oder Rueckrichtung; sie erzeugt keine externen Abfragen.

## Flugverbindungen

Identitaet ist das Flughafenpaar (Start, Ziel), nicht die Airline. Eine Zeile darf eine Airline nach `;` oder `|` tragen. Ungueltige Zeilen werden einzeln gemeldet, gueltige Zeilen derselben Eingabe gespeichert. Archivierte Verbindungen zaehlen nicht fuer den Verbindungsstatus; eine erneute Eingabe reaktiviert sie.

## Flughafenverzeichnis und Suche

Der Import filtert `iata_code` gesetzt, `scheduled_service=yes` und `type=large_airport`. Die Datei wird atomar geschrieben; das Verzeichnis tauscht danach seine Daten im Speicher. Die Suche ist serverseitig (IATA, Stadt, Land, Limit 20, maximal 50) und die einzige Quelle fuer die Trefferlisten. Die Formularaufloesung akzeptiert `Stadt (IATA)`, einen IATA-Code oder einen exakten Stadtnamen; mehrdeutige Staedte werden abgelehnt.

## Flughafen-Datensatz

Gespeicherte Felder: IATA, Stadt (`municipality`), Land (`iso_country`), Koordinaten, Name, Region (`iso_region`), Kontinent, Hoehe, `ident`, ICAO, Homepage, Wikipedia, Keywords, Typ und Scheduled-Service. Alle Zusatzfelder sind optional; bestehende Eintraege ohne sie bleiben gueltig. Links werden nur als HTTP/HTTPS gerendert.

## BER-Zeilenformat

Pro Tabellenzeile werden Stadt, Flughafencodes, Airline und Flugzeit gelesen. Codes werden an Kommas/Leerzeichen getrennt, Airlines um Klammerzusaetze bereinigt, Flugzeiten `H:MM h` in Minuten umgerechnet. Unbekannte Codes erzeugen eine Fehlerzeile, die uebrigen Ziele werden gespeichert.

## Streckennetz-Daten

Jede AeroDataBox-Route speichert Quelle `aerodatabox`, Saison (Sommer/Winter aus dem Stichtag), `seasonDate`, `dailyFlights`, Airline(s) und `lastSeen`. Bestehende gleiche Strecken werden aktualisiert; unbekannte Ziele werden gemeldet. Ein Import verbraucht eine Anfrage aus demselben Monatskontingent wie die Suche.

## Wochenmuster-Daten

FIDS-Fluege werden nach Strecke, Airline und Abflugzeit gruppiert. Die Wochentage stammen aus dem lokalen Abflugdatum; Ankunftszeit, Tageswechsel und Dauer werden aus lokalen und UTC-Zeiten berechnet. Ein Muster traegt Quelle `aerodatabox`, Beispielwoche, Saison und `lastSeen`. Der Cache gilt pro Flughafen und Beispielwoche 7 Tage.

## Stopover-Berechnung

Die Berechnung ist rein lesend. Sie kombiniert aktive Muster Start -> Drehkreuz und Drehkreuz -> Ziel, sucht ab dem Startdatum den naechsten passenden Wochentag, addiert den Ankunftstag am Drehkreuz und sucht den naechsten Weiterflug. Liegt die Weiterflugzeit am Ankunftstag vor der Ankunft, wird die Folgewoche genommen. Aufenthaltstage sind die Differenz lokaler Kalendertage; Zeitzonen werden nicht minutengenau gerechnet. Doppelte Datumspaare erscheinen einmal. Die Domain prueft Startdatum, Wochen und Aufenthaltstage und lehnt ungueltige Eingaben mit `ValidationError` ab; der Web-Adapter antwortet mit HTTP 422.

## Verbindungssuche und Richtungsherkunft

Die Suche liest nur aktive `Flugverbindung`en. Eine gespeicherte Strecke Start -> Ziel ist `direkt`. Existiert nur Ziel -> Start, zeigt die Suche die umgekehrten Endpunkte und kennzeichnet die Teilstrecke als `abgeleitet`. Ein-Stopp-Kandidaten entstehen aus zwei Teilstrecken ueber dasselbe Drehkreuz; jede Teilstrecke traegt ihre eigene Herkunft. Die Anwendung behauptet nicht, dass eine abgeleitete Richtung real fliegt.

## Stopover-Verbindungsstatus

Die Stopover-Auswahl prueft je Leg aktive Segmente, Wochenmuster und Flugverbindungen in der gespeicherten Richtung. Ist nur die Gegenrichtung als Flugverbindung vorhanden, wird das Leg `abgeleitet`; der Vorschlag erscheint als `verbunden (abgeleitet)`. Erreichbare Staedte ausserhalb des Korridors kommen aus derselben Ein-Stopp-Suche wie die Verbindungssuche und tragen dieselbe Kennzeichnung. Halbweg-Vorschlaege ohne Verbindung werden nicht zur Auswahl angeboten; die Seite nennt die Anzahl der ausgeblendeten Vorschlaege.

## Netzwerk-Erweiterung

Die Verbindungssuche bietet bei fehlenden Treffern je einen Import-Knopf fuer Start und Ziel an. Die Netzwerkseite traegt je Direktziel einen `Netzwerk laden`-Knopf. Beide nutzen denselben Importer und dasselbe Kontingent. Ein `returnTo`-Pfad fuehrt nach dem Import zur vorherigen Suche zurueck; nur lokale Pfade beginnend mit `/` werden akzeptiert. Ohne Klick importiert die Anwendung nichts.

## Zwei-Stopp-Verbindungen

Eine Zwei-Stopp-Verbindung kombiniert drei Teilstrecken ueber zwei verschiedene Drehkreuze. Der kombinierte Status ist `verbunden (abgeleitet)`, wenn mindestens eine Teilstrecke nur in der Gegenrichtung gespeichert ist. Die Suche sortiert nach den beiden Drehkreuz-Codes und begrenzt die Ausgabe auf 100 Kandidaten.

## Preisabfragen, Cache und Kontingent

Jedes Leg wird als One-Way bei SerpApi und/oder Ignav abgefragt. Der Cache-Schluessel enthaelt Anbieter, Strecke, Datum, Passagiere, Gepaeck, Kabine und Waehrung; Eintraege gelten 12 Stunden. Jeder Anbieter hat einen eigenen Monatszaehler. SerpApi zaehlt nur erfolgreiche Suchen; Ignav nur HTTP-200-Antworten. Fehlgeschlagene Aufrufe geben das Kontingent zurueck. Die Summe der guenstigsten Leg-Angebote ist keine durchgehende Buchung.
