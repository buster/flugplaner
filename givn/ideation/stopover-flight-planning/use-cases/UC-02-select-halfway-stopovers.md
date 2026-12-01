# Use Case: UC-02: Halbweg-Stopovers freigeben (`select-halfway-stopovers`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` prueft geographisch vorgeschlagene `Stopover`-Staedte ungefaehr auf halber Strecke fuer einen `Zielkandidat` im `Reiseplan` und gibt die gewuenschten `Stopover`-Staedte fuer Suche und Routenvergleich frei.

## Trigger

`Urlaubsplaner` oeffnet fuer einen `Zielkandidat` eines bestehenden `Reiseplan`s die `Stopover-Vorschlaege` und waehlt Staedte zur Freigabe oder Abwahl aus.

## Preconditions

- Ein `Reiseplan` mit mindestens einem `Zielkandidat` existiert (`UC-01`).
- Das `Drehkreuz-Verzeichnis` enthaelt Flughafen- und Koordinatendaten fuer Startort, `Zielkandidat` und internationale Drehkreuze.

## Rules

- **R1 (Streckenmitte-Berechnung):** Fuer jeden Drehkreuz-Kandidaten berechnet das System die Teilstrecken-Anteile (`d(Start, Hub) / (d(Start, Hub) + d(Hub, Ziel))`) und den Umweg-Faktor (`(d(Start, Hub) + d(Hub, Ziel)) / d(Start, Ziel)`) per Grosskreis-Distanz und zeigt nur Drehkreuze innerhalb des im `Reiseplan` konfigurierten Korridors (`UC-01` R5) als Regel-Vorschlag an.
- **R2 (Transparenz der Lage):** Jeder Vorschlag zeigt die beiden Teilstrecken-Distanzen (bzw. Anteil in Prozent) und den Umweg-Faktor, damit der Planer die "halbe Strecke" nachvollziehen kann.
- **R3 (Mindestens zwei Staedte bei abweichendem Rueck-Stopover):** Verlangt der `Reiseplan` einen abweichenden Rueckflug-`Stopover`, weist das System darauf hin, wenn fuer einen `Zielkandidat` weniger als zwei `Stopover`-Staedte freigegeben sind (erlaubt aber Zwischenspeichern).
- **R4 (Manuelle Ergaenzung):** `Urlaubsplaner` darf auch ein Drehkreuz ausserhalb des Standard-Korridors manuell als `Stopover`-Kandidat hinzufuegen (z. B. New York fuer Berlin nach Miami); das System markiert es sichtbar als "ausserhalb Streckenmitte-Korridor", damit es nicht stillschweigend als Halbweg-Treffer gilt.
- **R5 (Gueltigkeit):** Eine freigegebene `Stopover`-Stadt darf weder der Startort noch der `Zielkandidat` selbst sein.

## Examples

1. **Vorschlaege fuer Berlin (BER) nach Bangkok (BKK, ~8.600 km):**
   - System berechnet u. a. `DOH` (Doha: ~4.380 km / ~5.270 km, Anteil 45%, Umweg +12%), `DXB` (Dubai: ~4.620 km / ~4.900 km, Anteil 49%, Umweg +11%), `IST` (Istanbul: ~1.740 km / ~7.490 km, Anteil 19%, ausserhalb 30%-70%-Standardkorridor).
   - `Urlaubsplaner` gibt `DOH` und `DXB` frei; `StopoverKandidatenUebernommen` wird ausgeloest; daraus ergeben sich die Teilstrecken-Paare `BER-DOH`, `DOH-BKK`, `BER-DXB`, `DXB-BKK` (jeweils hin und rueck).
2. **Transatlantik-Fall Berlin (BER) nach Miami (MIA, ~8.000 km):**
   - Im Standard-Korridor (30%-70%, max. +25% Umweg) erscheinen z. B. `PDL` (Ponta Delgada / Azoren, ~44%) und `KEF` (Reykjavik, ~30%).
   - `Urlaubsplaner` ergaenzt manuell `JFK` (New York, ~79%, Umweg +2%); System speichert `JFK` mit Kennzeichnung "ausserhalb Streckenmitte-Korridor".
3. **Hinweis bei nur einer freigegebenen Stadt:**
   - `Urlaubsplaner` gibt fuer `AKL` nur `SIN` (Singapur) frei, obwohl `Reiseplan` einen abweichenden Rueckflug-`Stopover` verlangt.
   - Ergebnis: `SIN` wird gespeichert, und das System zeigt den Hinweis, dass fuer Hin- und Rueckflug ueber unterschiedliche Staedte mindestens eine zweite `Stopover`-Stadt noetig ist.

## Main flow

1. `Urlaubsplaner` waehlt einen `Zielkandidat` im `Reiseplan`; System liest das `Drehkreuz-Verzeichnis` und berechnet die `Stopover-Vorschlaege` gemaess `R1` und `R2`.
2. `Urlaubsplaner` waehlt gewuenschte vorgeschlagene `Stopover`-Staedte aus, waehlt bestehende ab oder ergaenzt optional eine eigene Stadt (`R4`); System prueft `R5` und `R3`.
3. System speichert die aktualisierten Stopover-Freigaben im `Reiseplan`, loest `StopoverKandidatenUebernommen` bzw. `StopoverKandidatAbgewaehlt` aus und aktualisiert abgeleitete Teilstrecken-Paare sowie den `Routenvergleich`.

## Extensions

- 1a: Fuer einen `Zielkandidat` liegt kein bekanntes Drehkreuz im Standard-Korridor (z. B. reine Ozeanstrecke) -> System meldet das klar, zeigt die naechstgelegenen Drehkreuze mit ihren Werten an und bietet manuelle Ergaenzung (`R4`) an; protects Success guarantee.
- 2a: Gewaehlte Stadt ist identisch mit Startort oder `Zielkandidat` (`R5`) -> System lehnt diesen Eintrag ab und laesst uebrige Auswahl unveraendert; protects Minimal guarantee.

## Minimal guarantee

Bei Ablehnung einer ungueltigen Stadt bleiben die bisher freigegebenen `Stopover`-Staedte im `Reiseplan` unveraendert.

## Success guarantee

Die vom `Urlaubsplaner` fuer den `Zielkandidat` gewaehlten `Stopover`-Staedte sind im `Reiseplan` konsistent gespeichert (inklusive Markierung bei manuellem Ausserhalb-Korridor) und stehen fuer Segment-Suche und `Routenvergleich` bereit.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- none (ideation)

## Interactions

- none (ideation)

## Includes

- none

## Extends

- none

## Out of scope

- Abrufen konkreter Flugangebote fuer die abgeleiteten Teilstrecken (owned by `UC-05`).
- Aendern der Korridor-Voreinstellungen des `Reiseplan`s (owned by `UC-01`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Zielkandidat oeffnen; Halbweg-Drehkreuze berechnen"]
    S1 --> S2["2. Stopover-Staedte auswaehlen oder ergaenzen"]
    S2 --> V{"R5 gueltig?"}
    V -->|Ja| S3["3. Im Reiseplan speichern und Teilstrecken-Paare aktualisieren"]
    V -->|Nein| E1["2a. Ungueltige Stadt ablehnen"]
```

## Scenario skeletons

- **Halbweg-Vorschlaege fuer Bangkok abrufen und uebernehmen:** Given ein Reiseplan ab BER mit Zielkandidat BKK und Korridor 30% bis 70% existiert; When der Urlaubsplaner die Stopover-Vorschlaege fuer BKK prueft und DOH sowie DXB freigibt; Then zeigt das System Streckenanteile und Umweg-Faktoren an und speichert DOH und DXB als freigegebene Stopovers fuer BKK.
- **Manuellen Stopover ausserhalb des Korridors markieren:** Given ein Reiseplan ab BER mit Zielkandidat MIA existiert; When der Urlaubsplaner JFK manuell als Stopover fuer MIA hinzufuegt; Then wird JFK gespeichert und sichtbar als ausserhalb des Streckenmitte-Korridors gekennzeichnet.
- **Hinweis bei zu wenigen Stopovers fuer abweichenden Rueckflug:** Given im Reiseplan ist abweichender Rueckflug-Stopover gefordert; When der Urlaubsplaner fuer AKL nur SIN freigibt; Then speichert das System SIN und weist auf das Fehlen einer zweiten Stopover-Stadt hin.

## Persona critique (`travel-planner--stopover-optimizer`)

- Loesst das reale Problem bei Transatlantik-Zielen (Florida) ueber `R4` ohne den geographischen Nutzen bei Asien/Neuseeland (Doha, Dubai, Singapur) zu verwässern.
- `R3` verhindert fruehzeitig leere Routenvergleiche wegen nur einer freigegebenen Stopover-Stadt.
