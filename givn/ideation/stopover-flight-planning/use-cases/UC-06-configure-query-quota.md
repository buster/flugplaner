# Use Case: UC-06: Abfragekontingent festlegen (`configure-query-quota`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` legt das maximale `Abfragekontingent` pro Zeitraum fuer externe Flugdaten-Quellen verbindlich fest, um laufende API-Kosten und Rate-Limit-Risiken zu begrenzen.

## Trigger

`Betreiber` oeffnet die Kontingent-Einstellungen fuer externe Flugdaten-Quellen und setzt oder aendert das maximale Abfragelimit (oder setzt es auf `0`, um automatische Abfragen voruebergehend zu pausieren).

## Preconditions

- Keine besonderen fachlichen Vorbedingungen; vor erster Anpassung gilt ein konservativer Sicherheits-Standardwert (z. B. `0` bis zur bewussten Freigabe oder ein niedriges Tageslimit).

## Rules

- **R1 (Gueltige Grenzwerte):** Maximale Anzahl externer Anfragen pro Zeitraum ist eine ganze Zahl `>= 0`; der Zeitraum ist eindeutig benannt (z. B. `pro Tag` oder `pro Monat`).
- **R2 (Sofortige Wirksamkeit fuer neue Suchlaeufe):** Eine Aenderung am `Abfragekontingent` gilt sofort fuer jeden neu gestarteten `Suchlauf` (`UC-05`); bereits laufende oder abgeschlossene Suchlaeufe behalten ihre protokollierten Zaehler.
- **R3 (Pausieren ueber Limit 0):** Wird das Limit auf `0` gesetzt, werden alle neuen automatischen Suchlaeufe blockiert (`UC-05` R1), waehrend manuelle Pflege (`UC-03`, `UC-04`) und `Routenvergleich` (`UC-07`) voll nutzbar bleiben.
- **R4 (Transparenz des Verbrauchs):** `Kontingentstatus` zeigt immer aktuelles Limit, bereits verbrauchte Anfragen im laufenden Zeitraum und den Zeitpunkt der naechsten Ruecksetzung an.

## Examples

1. **Monatskontingent fuer Free-Tier setzen:**
   - Eingabe: `Betreiber` setzt das `Abfragekontingent` auf `100` Anfragen `pro Monat`.
   - Ergebnis: `AbfragekontingentFestgelegt`; `Kontingentstatus` zeigt `0 / 100 Anfragen im laufenden Monat`.
2. **Automatische Abfragen pausieren:**
   - Eingabe: `Betreiber` setzt das Limit auf `0` (z. B. nach Erreichen einer Kostenwarnung).
   - Ergebnis: `AbfragekontingentFestgelegt`; jeder neue Suchlauf in `UC-05` wird vor dem externen Aufruf blockiert; alle gespeicherten Daten bleiben lesbar und manuell pflegbar.
3. **Negativer Grenzwert abgelehnt:**
   - Eingabe: `Betreiber` gibt `-10` als Limit ein.
   - Ergebnis: Ablehnung mit Hinweis auf `R1`; bisheriges Limit bleibt aktiv.

## Main flow

1. `Betreiber` waehlt den Kontingent-Zeitraum und gibt die maximale Anfragezahl (`>= 0`) ein; System prueft `R1`.
2. System speichert das neue `Abfragekontingent` (Configuration) und loest `AbfragekontingentFestgelegt` aus.
3. System aktualisiert den `Kontingentstatus` (`R4`) und bestaetigt die sofortige Wirksamkeit (`R2`).

## Extensions

- 1a: Eingabe verletzt `R1` (z. B. negative Zahl oder ungueltiger Zeitraum) -> System lehnt die Aenderung konkret ab und behaelt das bisherige `Abfragekontingent` bei; protects Minimal guarantee.

## Minimal guarantee

Bei ungueltiger Eingabe bleibt das zuvor gueltige `Abfragekontingent` unveraendert wirksam; das System faellt niemals auf ein unbegrenztes Kontingent zurueck.

## Success guarantee

Das neue `Abfragekontingent` ist wirksam gespeichert, im `Kontingentstatus` sichtbar und begrenzt ab sofort alle automatischen Suchlaeufe (`UC-05`).

## Personas

- `operator--self-hoster`
- `external-provider--flight-api-and-airline`

## Capabilities

- none (ideation)

## Interactions

- none (ideation)

## Includes

- none

## Extends

- none

## Out of scope

- Ausfuehren einzelner automatischer Flugsuchen (owned by `UC-05`).
- Verwaltung fremder Nutzer-Kontingente (ausgeschlossen laut `Q2`).

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. Zeitraum und Anfrage-Limit angeben"]
    S1 --> V{"R1 gueltig (>= 0)?"}
    V -->|Ja| S2["2. Abfragekontingent speichern"]
    V -->|Nein| E1["1a. Ungueltigen Wert ablehnen"]
    S2 --> S3["3. Kontingentstatus sofort aktualisieren"]
```

## Scenario skeletons

- **Monatliches Abfragekontingent festlegen:** When der Betreiber das Abfragekontingent auf 100 Anfragen pro Monat setzt; Then speichert das System das Limit und zeigt 100 verfuegbare Anfragen im Kontingentstatus.
- **Automatische Suche mit Limit 0 pausieren:** Given bereits 12 Anfragen im Monat verbraucht wurden; When der Betreiber das Limit auf 0 setzt; Then blockiert jeder neue Suchlauf ohne externe Anfrage, waehrend manuelle Segmentpflege weiter funktioniert.
- **Negatives Kontingent ablehnen:** Given ein gueltiges Limit von 50 pro Tag gilt; When der Betreiber -5 als Limit angibt; Then lehnt das System die Aenderung ab und behaelt 50 pro Tag bei.

## Persona critique

- **`operator--self-hoster`:** Schuetzt zuverlaessig vor unerwarteten API-Kosten; Minimal guarantee verhindert stilles "unbegrenzt" bei Fehlern.
- **`external-provider--flight-api-and-airline`:** Unterstuetzt die strikte Einhaltung vertraglicher Rate-Limits und Free-Tier-Kontingente.
