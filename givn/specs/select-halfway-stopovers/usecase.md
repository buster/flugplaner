# Use case: select-halfway-stopovers

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` prueft geographisch vorgeschlagene `Stopover`-Staedte ungefaehr auf halber Strecke fuer einen `Zielkandidat` im `Reiseplan` und gibt die gewuenschten `Stopover`-Staedte fuer Suche und Routenvergleich frei.

## Trigger

`Urlaubsplaner` oeffnet fuer einen `Zielkandidat` eines bestehenden `Reiseplan`s die `Stopover-Vorschlaege` und waehlt Staedte zur Freigabe oder Abwahl aus.

## Preconditions

- Ein `Reiseplan` mit mindestens einem `Zielkandidat` existiert (`configure-travel-plan`).
- Das Flughafen-Verzeichnis enthaelt gueltige Koordinaten fuer Startort, `Zielkandidat` und alle vorgeschlagenen Drehkreuze.

## Rules

- **R1 (Streckenmitte-Berechnung):** Fuer jeden Drehkreuz-Kandidaten berechnet das System den Streckenanteil `d(Start, Hub) / (d(Start, Hub) + d(Hub, Ziel))` und den Umweg `(d(Start, Hub) + d(Hub, Ziel)) / d(Start, Ziel) - 1` per Grosskreis-Distanz. Vorgeschlagen werden nur Drehkreuze, deren Streckenanteil im Korridor des `Reiseplan`s liegt und deren Umweg die Umweggrenze nicht ueberschreitet.
- **R2 (Transparenz der Lage):** Jeder Vorschlag zeigt den Streckenanteil in Prozent (ganzzahlig gerundet), den Umweg in Prozent (ganzzahlig gerundet) und beide Teilstrecken-Distanzen in Kilometern.
- **R3 (Hinweis bei einer Stadt):** Verlangt der `Reiseplan` einen abweichenden Rueckflug-`Stopover` und ist weniger als zwei `Stopover`-Staedte fuer einen `Zielkandidat` freigegeben, zeigt das System den Hinweis `Fuer einen abweichenden Rueckflug-Stopover sind mindestens zwei Stopover-Staedte erforderlich` und speichert die Freigabe trotzdem.
- **R4 (Manuelle Ergaenzung):** `Urlaubsplaner` darf ein Drehkreuz ausserhalb des Korridors manuell ergaenzen; das System speichert es und kennzeichnet es als `ausserhalb des Streckenmitte-Korridors`.
- **R5 (Gueltigkeit):** Eine `Stopover`-Stadt darf weder der Startort noch der `Zielkandidat` selbst sein.
- **R6 (Leere Vorschlagsliste):** Liegt kein Drehkreuz im Korridor, meldet das System `Kein bekanntes Drehkreuz liegt im Streckenmitte-Korridor` und zeigt die drei Drehkreuze mit dem kleinsten Umweg samt Umweg an.
- **R7 (Abwahl):** Eine abgewaehlte `Stopover`-Stadt wird aus den Freigaben des `Zielkandidat`en entfernt; andere Freigaben bleiben erhalten.
- **R8 (Verbindungsstatus und Auswahl):** Ein Vorschlag gilt als `verbunden`, wenn fuer beide Legs (Startort -> Drehkreuz und Drehkreuz -> `Zielkandidat`) jeweils mindestens eine aktive Quelle existiert: ein `Flugsegment`, ein `Wochenflugplan` oder eine `Flugverbindung`. Existiert eine Teilstrecke nur in der Gegenrichtung als `Flugverbindung`, gilt der Vorschlag als `verbunden (abgeleitet)`. Vorschlaege ohne Verbindung werden nicht zur Auswahl angeboten; die Anwendung nennt die Anzahl der ausgeblendeten Halbweg-Drehkreuze. Die Pruefung betrachtet kein Datum, filtert die Auswahl und erzeugt keine Abfragekosten.
- **R9 (Erreichbare Staedte):** Zusaetzlich zu den Halbweg-Vorschlaegen zeigt das System alle Ein-Stopp-Kandidaten aus aktiven `Flugverbindung`en, die nicht bereits als Halbweg-Vorschlag erscheinen. Jede Stadt ist auswaehlbar und zeigt beide Legs mit Airline, Frequenz, Saison und Dauer, soweit gespeichert.
- **R10 (Abgeleitete Richtung):** Eine Teilstrecke, die nur in der Gegenrichtung gespeichert ist, wird als `abgeleitet` gekennzeichnet; die Anwendung nimmt Bidirektionalitaet an und behauptet keine bestaetigte Gegenrichtung.

## Examples

- **Vorschlaege fuer Berlin nach Bangkok (Direktdistanz 8621 km):** `DOH` (Doha) mit 4383 km und 5280 km, Streckenanteil 45 Prozent, Umweg 12 Prozent; `DXB` (Dubai) mit 4613 km und 4904 km, Streckenanteil 48 Prozent, Umweg 10 Prozent; `IST` (Istanbul) mit Streckenanteil unter 30 Prozent ist kein Halbweg-Vorschlag.
- **Transatlantik-Fall Berlin nach Miami (Direktdistanz 8011 km):** `PDL` (Ponta Delgada) mit 3425 km und 5253 km, Streckenanteil 40 Prozent, Umweg 8 Prozent, im Korridor; `JFK` (New York) mit 6390 km und 1757 km, Streckenanteil 78 Prozent, ausserhalb des Standardkorridors und nach manueller Ergaenzung als `ausserhalb des Streckenmitte-Korridors` gekennzeichnet.
- **Hinweis bei nur einer Stadt:** Fuer `AKL` (Auckland) wird nur `SIN` (Singapur) freigegeben, obwohl der `Reiseplan` einen abweichenden Rueckflug-`Stopover` verlangt; Ergebnis `SIN` wird gespeichert, und der Hinweis aus `R3` erscheint.
- **Erreichbar:** BER-DXB und AKL-DXB ergeben `DXB` als erreichbare Stopover-Stadt mit `verbunden (abgeleitet)`.
- **Halbweg abgeleitet:** AKL-JFK laesst `JFK` als Halbweg-Vorschlag mit `verbunden (abgeleitet)` erscheinen.
- **Nicht angeboten:** `NBO` hat keine Verbindung und erscheint nicht in der Auswahltabelle; der Hinweis nennt die Anzahl der ausgeblendeten Halbweg-Drehkreuze.

## Main flow

1. `Urlaubsplaner` waehlt einen `Zielkandidat`; System berechnet die `Stopover-Vorschlaege` gemaess `R1` und `R2`.
2. `Urlaubsplaner` waehlt vorgeschlagene Staedte aus, waehlt bestehende ab oder ergaenzt manuell eine Stadt; System prueft `R3` bis `R7`.
3. System speichert die aktualisierten Freigaben im `Reiseplan`, loest `StopoverKandidatenUebernommen` bzw. `StopoverKandidatAbgewaehlt` aus und zeigt alle freigegebenen Staedte je `Zielkandidat` an.

## Extensions

- 1a: Kein Drehkreuz liegt im Korridor -> System meldet `Kein bekanntes Drehkreuz liegt im Streckenmitte-Korridor` und zeigt die drei naechstgelegenen Drehkreuze samt Umweg; protects Success guarantee.
- 2a: Gewaehlte Stadt ist Startort oder `Zielkandidat` -> System lehnt den Eintrag mit `Eine Stopover-Stadt darf nicht der Zielkandidat sein` ab und laesst die uebrige Auswahl unveraendert; protects Minimal guarantee.

## Minimal guarantee

Bei Ablehnung einer ungueltigen Stadt bleiben die bisher freigegebenen `Stopover`-Staedte im `Reiseplan` unveraendert.

## Success guarantee

Die vom `Urlaubsplaner` fuer den `Zielkandidat` gewaehlten `Stopover`-Staedte sind im `Reiseplan` konsistent gespeichert, inklusive Kennzeichnung manueller Ergaenzungen ausserhalb des Korridors, und bleiben ueber einen Neustart der Anwendung erhalten. Jeder angebotene Vorschlag ist verbunden, direkt oder abgeleitet; nicht angebotene Halbweg-Drehkreuze werden gezaehlt, und erreichbare Staedte aus dem Verbindungsbestand bleiben auswaehlbar.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- select-halfway-stopovers

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| select-halfway-stopovers | Die Stopover-Vorschlaege eines Zielkandidaten aufrufen | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen |
| select-halfway-stopovers | Die Stopover-Auswahl absenden | Stopover-Staedte fuer Bangkok freigeben |
| select-halfway-stopovers | Eine erreichbare Stopover-Stadt auswaehlen | Erreichbare Stopover-Stadt auswaehlen |

## Includes

- none

## Extends

- none

## Out of scope

- Abrufen konkreter Flugangebote fuer die abgeleiteten Teilstrecken (`search-flight-segments`, Seed 4).
- Aendern der Korridor-Voreinstellungen des `Reiseplan`s (owned by `configure-travel-plan`).
- Klimadatenbasierte Bewertung der Stopover-Stadt.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Zielkandidat oeffnen; Halbweg-Drehkreuze berechnen"]
    S1 --> S2["2. Stopover-Staedte auswaehlen oder ergaenzen"]
    S2 --> V{"Stadt gueltig?"}
    V -->|Ja| S3["3. Im Reiseplan speichern und Freigaben anzeigen"]
    V -->|Nein| E1["2a. Ungueltige Stadt ablehnen"]
```
