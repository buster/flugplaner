# Ideation: Stopover Flight Planning (`stopover-flight-planning`)

- Status: handed off and published 2026-12-01
- Working artifacts: `givn/ideation/stopover-flight-planning/`
- Glossar: `docs/glossary.md`
- Projektweite Personas: `givn/personas/`

## 1. Problem und Vision

**Problem:** Wer komplexe Fernreisen mit mehrtaegigen Zwischenstopps (`Stopover`), unterschiedlichem Hin- und Rueckflug-Routing, `Nachtflug`-Praeferenz und flexiblen Zielregionen plant, muss Airlines, Flugtage, Teilstrecken, Aufenthaltsdauern und Preise manuell aus verschiedenen Quellen zusammentragen und vergleichen, weil uebliche Flugsuchmaschinen solche mehrteiligen Muster nicht zusammenhaengend suchen und organisieren.

**Vision:** Die Webanwendung ermoeglicht es einem privaten Familien-Urlaubsplaner, Suchkriterien fuer komplexe Mehrstopp-Flugrouten festzuhalten, wiederkehrende Flugtage und konkrete Teilfluege systematisch zu sammeln oder automatisch zu suchen, zu vollstaendigen Hin- und Rueckflug-Routen zu kombinieren und die guenstigsten sowie familientauglichsten Optionen uebersichtlich zu vergleichen.

**Scope-Grenzen:**
- **Im Scope:** Familien-`Reiseplan`e mit Kriterien und `Zielkandidat`en, geographische Halbweg-`Stopover`-Vorschlaege, wiederkehrende `Wochenflugplan`-Eintraege, manuelle und automatische `Flugsegment`-Beschaffung mit `Abfragekontingent`, rein lesender `Routenvergleich`, gespeicherte Favoriten-`Flugroute`n und segmentweiser externer Buchungsstatus.
- **Ausserhalb des Scopes:** Direktbuchung und Zahlungsabwicklung (`Q3`), Hotels/Mietwagen/Vor-Ort-Aktivitaeten, oeffentliche Mehrbenutzer-Kontoverwaltung (`Q2`), weltweite Klimadaten-Zielsuche (`Q4`).

## 2. Bestaetigte Personas (`givn/personas/`)

| Persona (ID) | Rolle | Pruefschwerpunkt |
|---|---|---|
| Familien-Stopover-Planer (`travel-planner--stopover-optimizer`) | Reist selbst mit und plant fuer die Familie | Familien-Gesamtpreis, 1 bis 2 Tage Stopover auf halber Strecke, abweichender Rueck-Stopover, Nachtflug-Timing, verstaendliche Einzelstrecken |
| Selbstbetreiber und Eigentuemer (`operator--self-hoster`) | Betreibt und finanziert die Anwendung | Verbindliches `Abfragekontingent`, kontrollierbare API-Kosten, volle Nutzbarkeit manueller Daten bei API-Ausfall |
| Externer Flugdaten- und Ticketanbieter (`external-provider--flight-api-and-airline`) | Liefert Daten oder nimmt spaetere Buchungen entgegen | Datiertes `Preis-Snapshot`-Modell ohne Festpreis-Garantie, Einhaltung von Limits, Transparenz getrennter Einzeltickets |

## 3. Bestaetigte Leitentscheidungen (`questions.md`)

| Frage | Beschluss | Abgelehnte Alternativen (Kurzgrund) |
|---|---|---|
| `Q1` Datenquelle | **Hybrid:** Manuelles Sammeln plus automatische API-Suche speisen denselben Bestand an `Flugsegment`en. | Rein automatisch (API-Abhaengigkeit/Luecken); rein manuell (verfehlt automatische Suche). |
| `Q2` Nutzungsmodell | **Persoenliches Werkzeug** fuer Einzelnutzer / eigenen Haushalt ohne Konten. | Oeffentliche Mehrbenutzer-Webseite (unnoetiger Aufwand fuer Konten, Datenschutz, API-Missbrauchsschutz). |
| `Q3` Buchungsgrenze | **Externe Buchung** bei Airline/Portal mit segmentweiser Statusverfolgung. | Direktbuchung in der App (Scope-Ausschluss, Zahlungs- und Ticket-Haftung). |
| `Q4` Ziele & Stopovers | **Planer waehlt Zielkandidaten;** Anwendung schlaegt Halbweg-`Stopover`s vor und prueft die Lage (inkl. markierter manueller Ergaenzung). | Vollautomatische Klima-Entdeckung (hohe Daten-/API-Kosten); rein manuelle Vorgabe (keine Streckenmitte-Hilfe). |
| `Q5` Zeitmodell | **Konkrete Datums-Fluege (`Flugsegment`) plus `Wochenflugplan`** als Merk- und Suchhilfe fuer Wochentage. | Nur konkrete Datums-Fluege (wiederkehrende Flugtage nicht strukturiert erfassbar). |
| `Q6` Vergleichsregeln | **Strukturregeln hart filtern** (Zeitraum, max. Stopovers, Aufenthalts-Spanne, abweichender Rueck-Stopover); **Komfort weich bewerten** (`Nachtflug`, Korridor-Abweichung) mit umschaltbarer Sortierung. | Alle Kriterien hart (0-Treffer-Risiko bei einzelnen Tagfluegen); nur Machbarkeit hart (Liste ueberladen). |

## 4. Kernvokabular und Aggregate

Alle 9 bestaetigten Begriffe stehen verbindlich in `docs/glossary.md`: `Flugroute`, `Flugsegment`, `Nachtflug`, `Preis-Snapshot`, `Reiseplan`, `Routenvergleich`, `Stopover`, `Wochenflugplan`, `Zielkandidat`. Die verworfenen Namenskandidaten `Flugplanmuster` und `Streckenmuster` sind dort als Anti-Terms zu `Wochenflugplan` vermerkt.

Die vier bestaetigten Aggregate (Konsistenzgrenzen) aus dem Event Storming (`givn/ideation/stopover-flight-planning/eventstorming.md`):

- **`Reiseplan`:** Haelt Startort, Reisezeitraum, Personenzahl, `Zielkandidat`en, freigegebene `Stopover`-Staedte sowie Routing- und `Nachtflug`-Regeln konsistent.
- **`Wochenflugplan`:** Haelt wiederkehrende Direktflug-Wochentage, typische Zeiten und Airline einer Strecke ohne konkretes Buchungsdatum fest.
- **`Flugsegment`:** Haelt einen konkreten datierten Direktflug mit Zeiten, Dauer, `Nachtflug`-Kennzeichen, Herkunft und zeitgestempeltem `Preis-Snapshot` fest.
- **`Flugroute`:** Haelt eine gespeicherte, zeitlich und oertlich schluessige Segmentkette fuer einen `Reiseplan` mit Favoriten-Status, Notiz und externem Buchungsstatus je Segment fest.

Explizite Nicht-Aggregate: `Drehkreuz-Verzeichnis` (Reference Data), `Externe Flugdaten-Quelle` (External System), `Abfragekontingent` (Configuration), `Suchlauf` (Record), `Routenvergleich` / `Buchungsuebersicht` / `Stopover-Vorschlaege` / `Flugtage-Uebersicht` / `Segmentbestand` (Read Models).

```mermaid
flowchart LR
    RP{{"Aggregate: Reiseplan"}}
    WFP{{"Aggregate: Wochenflugplan"}}
    SEG{{"Aggregate: Flugsegment"}}
    RT{{"Aggregate: Flugroute"}}
    HUB[["Reference Data: Drehkreuz-Verzeichnis"]]
    API[["External System: Externe Flugdaten-Quelle"]]
    QUOTA[["Configuration: Abfragekontingent"]]
    COMP[("Read Model: Routenvergleich")]

    HUB --> RP
    RP --> COMP
    WFP -. Tagesfilter .-> API
    QUOTA -. begrenzt .-> API
    API --> SEG
    SEG --> COMP
    COMP --> RT
```

## 5. Use Cases und permanente Leaf-Zuordnung

Alle 9 ausgearbeiteten `!`-Use-Cases liegen unter `givn/ideation/stopover-flight-planning/use-cases/` und werden bei Umsetzung jeweils auf ihr eigenes permanentes Leaf-Dokument abgebildet:

| ID | Slug | Modus | Akteur | Permanentes Leaf-Ziel |
|---|---|---|---|---|
| `UC-01` | `configure-travel-plan` | changing | `Urlaubsplaner` | `givn/specs/configure-travel-plan/usecase.md` |
| `UC-02` | `select-halfway-stopovers` | changing | `Urlaubsplaner` | `givn/specs/select-halfway-stopovers/usecase.md` |
| `UC-03` | `maintain-weekly-flight-schedule` | changing | `Urlaubsplaner` | `givn/specs/maintain-weekly-flight-schedule/usecase.md` |
| `UC-04` | `record-flight-segment` | changing | `Urlaubsplaner` | `givn/specs/record-flight-segment/usecase.md` |
| `UC-05` | `search-flight-segments` | changing | `Urlaubsplaner` | `givn/specs/search-flight-segments/usecase.md` |
| `UC-06` | `configure-query-quota` | changing | `Betreiber` | `givn/specs/configure-query-quota/usecase.md` |
| `UC-07` | `compare-stopover-routes` | observing | `Urlaubsplaner` | `givn/specs/compare-stopover-routes/usecase.md` |
| `UC-08` | `organize-saved-route` | changing | `Urlaubsplaner` | `givn/specs/organize-saved-route/usecase.md` |
| `UC-09` | `track-external-booking` | changing | `Urlaubsplaner` | `givn/specs/track-external-booking/usecase.md` |

## 6. Change Seeds und Startreihenfolge

Die vollstaendigen Change Seeds liegen unter `givn/ideation/stopover-flight-planning/changes/`:

| Start | Change Seed | Use Cases | Abhaengigkeiten | Lieferbare End-to-End-Garantie |
|---|---|---|---|---|
| 1 | `travel-plan-and-halfway-stopovers` | `UC-01`, `UC-02` | keine | Familien-`Reiseplan` mit Kriterien festlegen und geographische Halbweg-`Stopover`-Staedte (inkl. markierter manueller Ergaenzung) freigeben. |
| 2 | `manual-flight-inventory-and-route-comparison` | `UC-03`, `UC-04`, `UC-07` | Seed 1 | `Wochenflugplan` und manuelle `Flugsegment`e pflegen und sofort alle gueltigen Stopover-Kombinationen im `Routenvergleich` nach Familien-Gesamtpreis oder Gesamtbewertung vergleichen. |
| 3 | `saved-routes-and-external-booking` | `UC-08`, `UC-09` | Seed 2 (unabhaengig von Seed 4) | Favoriten-`Flugroute`n sichern, kommentieren, verwerfen und externe Buchung je Segment bis `vollstaendig gebucht` nachhalten. |
| 4 | `automated-flight-search-with-quota` | `UC-06`, `UC-05` | Seed 2 (unabhaengig von Seed 3; auch vor Seed 3 startbar) | `Abfragekontingent` festlegen und aktuelle Direktflug-`Flugsegment`e automatisch ueber externe Flugdaten-Quellen abrufen. |

## 7. Naechster Schritt ausserhalb von Ideation

Wenn du mit dem ersten Change beginnen moechtest, starte den regulaeren Proposal-Ablauf fuer Seed 1:

```sh
givn new travel-plan-and-halfway-stopovers
```
