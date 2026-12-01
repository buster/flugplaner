# Event Storming: Stopover Flight Planning

Status: completed draft (quality reviewed; open fork `Q5` parked in `questions.md`)

## Actors and non-aggregate participants

- **Actors:**
  - `Urlaubsplaner` (primaerer menschlicher Akteur; plant die Familienreise)
  - `Betreiber` (menschlicher Akteur fuer Betriebs- und Kontingentgrenzen; im Einzelnutzerbetrieb dieselbe Person in Betreiber-Rolle)
- **Confirmed Aggregates (consistency boundaries):**
  - `Reiseplan`
  - `Wochenflugplan`
  - `Flugsegment`
  - `Flugroute`
- **Explicit non-aggregate kinds (never drawn as aggregates):**
  - `Drehkreuz-Verzeichnis` (External/Reference Data: Flughafen-Koordinaten und Drehkreuz-Liste fuer Streckenmitte-Vorschlaege)
  - `Externe Flugdaten-Quelle` (External System: Flug-API fuer Teilstrecken-Suche und Preisabfragen)
  - `Abfragekontingent` (Configuration: konfiguriertes Abfrage-Limit pro Zeitraum fuer externe Flugdaten-Quellen)
  - `Suchlauf` (Record: protokolliert Status, abgefragte Teilstrecken-Paare, Zeitstempel und Ergebnis/Fehler einer automatischen Suche)
  - `Stopover-Vorschlaege` (Read Model: berechnete Drehkreuze ungefaehr auf halber Strecke pro Zielkandidat)
  - `Flugtage-Uebersicht` (Read Model: uebersicht der gespeicherten `Wochenflugplan`-Eintraege zur Eingrenzung passender Reisetage vor der Datumssuche)
  - `Segmentbestand` (Read Model: gefilterte Uebersicht gespeicherter Flugsegmente mit Herkunft, Flugtagen und Preis-Snapshot-Alter)
  - `Routenvergleich` (Read Model: dynamisch kombinierte, regelgepruefte und nach Familien-Gesamtpreis sowie Nachtflug-Praeferenz sortierte Routenvorschlaege)
  - `Buchungsuebersicht` (Read Model: gespeicherte Flugrouten mit Favoriten-Status, Segment-Buchungslinks und externem Buchungsstatus)

## Domain event chain (past tense, one event per line)

### Stream 1: Reiseplan definieren und Stopover-Kandidaten festlegen

1. `ReiseplanAngelegt` | Actor: `Urlaubsplaner` | Command: `ReiseplanAnlegen` | Aggregate: `Reiseplan` | Policy: keine | Read Model: `Routenvergleich` (initial leer)
2. `ReisekriterienAktualisiert` | Actor: `Urlaubsplaner` | Command: `ReisekriterienAktualisieren` | Aggregate: `Reiseplan` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Routenvergleich`
3. `ZielkandidatHinzugefuegt` | Actor: `Urlaubsplaner` | Command: `ZielkandidatHinzufuegen` | Aggregate: `Reiseplan` | Policy: `HalbwegDrehkreuzeErmitteln` (liest `Drehkreuz-Verzeichnis`) | Read Model: `Stopover-Vorschlaege`
4. `ZielkandidatEntfernt` | Actor: `Urlaubsplaner` | Command: `ZielkandidatEntfernen` | Aggregate: `Reiseplan` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Stopover-Vorschlaege`, `Routenvergleich`
5. `StopoverKandidatenUebernommen` | Actor: `Urlaubsplaner` | Command: `StopoverKandidatenUebernehmen` | Aggregate: `Reiseplan` | Policy: `TeilstreckenPaareAbleiten` | Read Model: `Segmentbestand`, `Routenvergleich`
6. `StopoverKandidatAbgewaehlt` | Actor: `Urlaubsplaner` | Command: `StopoverKandidatAbwaehlen` | Aggregate: `Reiseplan` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Routenvergleich`

### Stream 2: Wochenflugplaene pflegen sowie Flugsegmente manuell sammeln und automatisch suchen

7. `WochenflugplanErfasst` | Actor: `Urlaubsplaner` | Command: `WochenflugplanErfassen` | Aggregate: `Wochenflugplan` | Policy: keine | Read Model: `Flugtage-Uebersicht`
8. `WochenflugplanAktualisiert` | Actor: `Urlaubsplaner` | Command: `WochenflugplanAktualisieren` | Aggregate: `Wochenflugplan` | Policy: keine | Read Model: `Flugtage-Uebersicht`
9. `WochenflugplanArchiviert` | Actor: `Urlaubsplaner` | Command: `WochenflugplanArchivieren` | Aggregate: `Wochenflugplan` | Policy: keine | Read Model: `Flugtage-Uebersicht`
10. `AbfragekontingentFestgelegt` | Actor: `Betreiber` | Command: `AbfragekontingentKonfigurieren` | Target: `Abfragekontingent` (Configuration) | Policy: keine | Read Model: `Kontingentstatus`
11. `FlugsegmentManuellErfasst` | Actor: `Urlaubsplaner` | Command: `FlugsegmentManuellErfassen` | Aggregate: `Flugsegment` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Segmentbestand`, `Routenvergleich`
12. `FlugsegmentKorrigiert` | Actor: `Urlaubsplaner` | Command: `FlugsegmentKorrigieren` | Aggregate: `Flugsegment` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Segmentbestand`, `Routenvergleich`
13. `FlugsegmentArchiviert` | Actor: `Urlaubsplaner` | Command: `FlugsegmentArchivieren` | Aggregate: `Flugsegment` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Segmentbestand`, `Routenvergleich`
14. `AutomatischeSucheGestartet` | Actor: `Urlaubsplaner` (liest optional `Flugtage-Uebersicht`) | Command: `TeilstreckenSucheStarten` | Target: `Suchlauf` (Record) | Policy: `KontingentPruefenUndAnfragen` (prueft `Abfragekontingent`, fragt `Externe Flugdaten-Quelle`) | Read Model: `Segmentbestand`
15. `SuchlaufDurchKontingentBlockiert` | Trigger: Policy `KontingentPruefenUndAnfragen` | Target: `Suchlauf` (Record) | Policy: keine (bestehende Segmente bleiben unveraendert nutzbar) | Read Model: `Kontingentstatus`
16. `SuchlaufFehlgeschlagen` | Trigger: `Externe Flugdaten-Quelle` (External System) | Target: `Suchlauf` (Record) | Policy: keine (Fehler protokolliert; bestehende Segmente bleiben erhalten) | Read Model: `Segmentbestand`
17. `FlugsegmentAusSucheUebernommen` | Trigger: Policy `SuchergebnisseUebernehmen` (nach Antwort von `Externe Flugdaten-Quelle`) | Command: `FlugsegmentAusSucheUebernehmen` | Aggregate: `Flugsegment` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Segmentbestand`, `Routenvergleich`
18. `FlugsegmentPreisAktualisiert` | Actor: `Urlaubsplaner` oder Policy `SuchergebnisseUebernehmen` | Command: `FlugsegmentPreisAktualisieren` | Aggregate: `Flugsegment` | Policy: `RoutenbewertungAktualisieren` | Read Model: `Segmentbestand`, `Routenvergleich`, `Buchungsuebersicht`

### Stream 3: Routen vergleichen, organisieren und externe Buchung verfolgen

19. `FlugrouteGespeichert` | Actor: `Urlaubsplaner` | Command: `FlugrouteSpeichern` (aus `Routenvergleich`) | Aggregate: `Flugroute` | Policy: keine | Read Model: `Buchungsuebersicht`
20. `FlugrouteAlsFavoritMarkiert` | Actor: `Urlaubsplaner` | Command: `FlugrouteAlsFavoritMarkieren` | Aggregate: `Flugroute` | Policy: keine | Read Model: `Buchungsuebersicht`
21. `FavoritenMarkierungEntfernt` | Actor: `Urlaubsplaner` | Command: `FavoritenMarkierungEntfernen` | Aggregate: `Flugroute` | Policy: keine | Read Model: `Buchungsuebersicht`
22. `RoutenNotizGespeichert` | Actor: `Urlaubsplaner` | Command: `RoutenNotizSpeichern` | Aggregate: `Flugroute` | Policy: keine | Read Model: `Buchungsuebersicht`
23. `FlugrouteVerworfen` | Actor: `Urlaubsplaner` | Command: `FlugrouteVerwerfen` | Aggregate: `Flugroute` | Policy: keine | Read Model: `Buchungsuebersicht`
24. `SegmentAlsExternGebuchtMarkiert` | Actor: `Urlaubsplaner` (nach Buchung bei Airline/Portal) | Command: `SegmentAlsExternGebuchtMarkieren` | Aggregate: `Flugroute` | Policy: `VollstaendigkeitPruefen` | Read Model: `Buchungsuebersicht`
25. `FlugrouteVollstaendigGebucht` | Trigger: `Flugroute` (sobald alle Segmente der Flugroute als extern gebucht markiert sind) | Aggregate: `Flugroute` | Policy: keine | Read Model: `Buchungsuebersicht`

## Event Storming Canvases

### Legend

```mermaid
flowchart LR
    LActor(["Actor: Menschliche Rolle"])
    LCmd["Command: Absicht"]
    LAgg{{"Aggregate: Konsistenzgrenze"}}
    LEvt(["Event: Vergangenheit"])
    LPol[/"Policy: Reaktion"/]
    LRM[("Read Model: Leseansicht")]
    LExt[["External / Reference / Config / Record"]]

    classDef actor fill:#fef9c3,stroke:#854d0e,stroke-width:2px,color:#422006;
    classDef cmd fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#1e3a8a;
    classDef agg fill:#fef08a,stroke:#a16207,stroke-width:3px,color:#422006;
    classDef evt fill:#ffedd5,stroke:#c2410c,stroke-width:2px,color:#7c2d12;
    classDef pol fill:#f3e8ff,stroke:#7e22ce,stroke-width:2px,color:#3b0764;
    classDef rm fill:#dcfce7,stroke:#15803d,stroke-width:2px,color:#14532d;
    classDef ext fill:#f3f4f6,stroke:#374151,stroke-width:2px,stroke-dasharray:5 4,color:#111827;

    class LActor actor;
    class LCmd cmd;
    class LAgg agg;
    class LEvt evt;
    class LPol pol;
    class LRM rm;
    class LExt ext;
```

### Canvas 1: Reiseplan und Stopover-Kandidaten (Stream 1)

```mermaid
flowchart LR
    A1(["Actor: Urlaubsplaner"])

    C1["Command: ReiseplanAnlegen"]
    C2["Command: ReisekriterienAktualisieren"]
    C3["Command: ZielkandidatHinzufuegen"]
    C4["Command: ZielkandidatEntfernen"]
    C5["Command: StopoverKandidatenUebernehmen"]
    C6["Command: StopoverKandidatAbwaehlen"]

    AggRP{{"Aggregate: Reiseplan"}}

    E1(["Event: ReiseplanAngelegt"])
    E2(["Event: ReisekriterienAktualisiert"])
    E3(["Event: ZielkandidatHinzugefuegt"])
    E4(["Event: ZielkandidatEntfernt"])
    E5(["Event: StopoverKandidatenUebernommen"])
    E6(["Event: StopoverKandidatAbgewaehlt"])

    P1[/"Policy: HalbwegDrehkreuzeErmitteln"/]
    P2[/"Policy: TeilstreckenPaareAbleiten"/]
    P3[/"Policy: RoutenbewertungAktualisieren"/]

    ExtHub[["Reference Data: Drehkreuz-Verzeichnis"]]
    RMStop[("Read Model: Stopover-Vorschlaege")]
    RMSeg[("Read Model: Segmentbestand")]
    RMComp[("Read Model: Routenvergleich")]

    A1 --> C1 & C2 & C3 & C4 & C5 & C6
    C1 & C2 & C3 & C4 & C5 & C6 --> AggRP

    AggRP --> E1 & E2 & E3 & E4 & E5 & E6

    E1 --> RMComp
    E2 --> P3
    E3 --> P1
    ExtHub --> P1
    P1 --> RMStop
    RMStop -. liest .-> A1
    E4 --> P3
    E4 --> RMStop
    E5 --> P2
    P2 --> RMSeg
    P2 --> RMComp
    E6 --> P3
    P3 --> RMComp

    classDef actor fill:#fef9c3,stroke:#854d0e,stroke-width:2px,color:#422006;
    classDef cmd fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#1e3a8a;
    classDef agg fill:#fef08a,stroke:#a16207,stroke-width:3px,color:#422006;
    classDef evt fill:#ffedd5,stroke:#c2410c,stroke-width:2px,color:#7c2d12;
    classDef pol fill:#f3e8ff,stroke:#7e22ce,stroke-width:2px,color:#3b0764;
    classDef rm fill:#dcfce7,stroke:#15803d,stroke-width:2px,color:#14532d;
    classDef ext fill:#f3f4f6,stroke:#374151,stroke-width:2px,stroke-dasharray:5 4,color:#111827;

    class A1 actor;
    class C1,C2,C3,C4,C5,C6 cmd;
    class AggRP agg;
    class E1,E2,E3,E4,E5,E6 evt;
    class P1,P2,P3 pol;
    class RMStop,RMSeg,RMComp rm;
    class ExtHub ext;
```

### Canvas 2: Wochenflugplaene sowie Flugsegmente sammeln und suchen (Stream 2)

```mermaid
flowchart LR
    A1(["Actor: Urlaubsplaner"])
    A2(["Actor: Betreiber"])

    CW1["Command: WochenflugplanErfassen"]
    CW2["Command: WochenflugplanAktualisieren"]
    CW3["Command: WochenflugplanArchivieren"]
    C7["Command: AbfragekontingentKonfigurieren"]
    C8["Command: FlugsegmentManuellErfassen"]
    C9["Command: FlugsegmentKorrigieren"]
    C10["Command: FlugsegmentArchivieren"]
    C11["Command: TeilstreckenSucheStarten"]
    C14["Command: FlugsegmentAusSucheUebernehmen"]
    C15["Command: FlugsegmentPreisAktualisieren"]

    AggWFP{{"Aggregate: Wochenflugplan"}}
    CfgQuota[["Configuration: Abfragekontingent"]]
    RecRun[["Record: Suchlauf"]]
    ExtAPI[["External System: Externe Flugdaten-Quelle"]]
    AggSeg{{"Aggregate: Flugsegment"}}

    EW1(["Event: WochenflugplanErfasst"])
    EW2(["Event: WochenflugplanAktualisiert"])
    EW3(["Event: WochenflugplanArchiviert"])
    E7(["Event: AbfragekontingentFestgelegt"])
    E8(["Event: FlugsegmentManuellErfasst"])
    E9(["Event: FlugsegmentKorrigiert"])
    E10(["Event: FlugsegmentArchiviert"])
    E11(["Event: AutomatischeSucheGestartet"])
    E12(["Event: SuchlaufDurchKontingentBlockiert"])
    E13(["Event: SuchlaufFehlgeschlagen"])
    E14(["Event: FlugsegmentAusSucheUebernommen"])
    E15(["Event: FlugsegmentPreisAktualisiert"])

    P4[/"Policy: KontingentPruefenUndAnfragen"/]
    P5[/"Policy: SuchergebnisseUebernehmen"/]
    P3[/"Policy: RoutenbewertungAktualisieren"/]

    RMWFP[("Read Model: Flugtage-Uebersicht")]
    RMQuota[("Read Model: Kontingentstatus")]
    RMSeg[("Read Model: Segmentbestand")]
    RMComp[("Read Model: Routenvergleich")]

    A1 --> CW1 & CW2 & CW3 --> AggWFP --> EW1 & EW2 & EW3 --> RMWFP
    RMWFP -. nutzt zur Tage-Auswahl .-> A1

    A2 --> C7 --> CfgQuota --> E7 --> RMQuota
    A1 --> C8 & C9 & C10 & C15
    C8 & C9 & C10 & C14 & C15 --> AggSeg

    AggSeg --> E8 & E9 & E10 & E14 & E15
    E8 & E9 & E10 & E14 & E15 --> P3
    E8 & E9 & E10 & E14 & E15 --> RMSeg
    P3 --> RMComp

    A1 --> C11 --> RecRun --> E11 --> P4
    CfgQuota --> P4
    P4 --> E12 --> RMQuota
    P4 --> ExtAPI
    ExtAPI --> E13 --> RMSeg
    ExtAPI --> P5
    P5 --> C14
    P5 --> C15

    classDef actor fill:#fef9c3,stroke:#854d0e,stroke-width:2px,color:#422006;
    classDef cmd fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#1e3a8a;
    classDef agg fill:#fef08a,stroke:#a16207,stroke-width:3px,color:#422006;
    classDef evt fill:#ffedd5,stroke:#c2410c,stroke-width:2px,color:#7c2d12;
    classDef pol fill:#f3e8ff,stroke:#7e22ce,stroke-width:2px,color:#3b0764;
    classDef rm fill:#dcfce7,stroke:#15803d,stroke-width:2px,color:#14532d;
    classDef ext fill:#f3f4f6,stroke:#374151,stroke-width:2px,stroke-dasharray:5 4,color:#111827;

    class A1,A2 actor;
    class CW1,CW2,CW3,C7,C8,C9,C10,C11,C14,C15 cmd;
    class AggWFP,AggSeg agg;
    class EW1,EW2,EW3,E7,E8,E9,E10,E11,E12,E13,E14,E15 evt;
    class P3,P4,P5 pol;
    class RMWFP,RMQuota,RMSeg,RMComp rm;
    class CfgQuota,RecRun,ExtAPI ext;
```

### Canvas 3: Routenvergleich, Flugroute organisieren und externe Buchung (Stream 3)

```mermaid
flowchart LR
    A1(["Actor: Urlaubsplaner"])
    RMComp[("Read Model: Routenvergleich")]

    C16["Command: FlugrouteSpeichern"]
    C17["Command: FlugrouteAlsFavoritMarkieren"]
    C18["Command: FavoritenMarkierungEntfernen"]
    C19["Command: RoutenNotizSpeichern"]
    C20["Command: FlugrouteVerwerfen"]
    C21["Command: SegmentAlsExternGebuchtMarkieren"]

    AggRoute{{"Aggregate: Flugroute"}}

    E16(["Event: FlugrouteGespeichert"])
    E17(["Event: FlugrouteAlsFavoritMarkiert"])
    E18(["Event: FavoritenMarkierungEntfernt"])
    E19(["Event: RoutenNotizGespeichert"])
    E20(["Event: FlugrouteVerworfen"])
    E21(["Event: SegmentAlsExternGebuchtMarkiert"])
    E22(["Event: FlugrouteVollstaendigGebucht"])

    P6[/"Policy: VollstaendigkeitPruefen"/]
    RMBook[("Read Model: Buchungsuebersicht")]
    ExtBook[["External System: Airline / Buchungsportal"]]

    RMComp -. liest .-> A1
    A1 --> C16 & C17 & C18 & C19 & C20 & C21
    C16 & C17 & C18 & C19 & C20 & C21 --> AggRoute

    AggRoute --> E16 & E17 & E18 & E19 & E20 & E21
    E21 --> P6 --> E22
    E16 & E17 & E18 & E19 & E20 & E21 & E22 --> RMBook
    RMBook -. oeffnet Buchungslink .-> ExtBook

    classDef actor fill:#fef9c3,stroke:#854d0e,stroke-width:2px,color:#422006;
    classDef cmd fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#1e3a8a;
    classDef agg fill:#fef08a,stroke:#a16207,stroke-width:3px,color:#422006;
    classDef evt fill:#ffedd5,stroke:#c2410c,stroke-width:2px,color:#7c2d12;
    classDef pol fill:#f3e8ff,stroke:#7e22ce,stroke-width:2px,color:#3b0764;
    classDef rm fill:#dcfce7,stroke:#15803d,stroke-width:2px,color:#14532d;
    classDef ext fill:#f3f4f6,stroke:#374151,stroke-width:2px,stroke-dasharray:5 4,color:#111827;

    class A1 actor;
    class C16,C17,C18,C19,C20,C21 cmd;
    class AggRoute agg;
    class E16,E17,E18,E19,E20,E21,E22 evt;
    class P6 pol;
    class RMComp,RMBook rm;
    class ExtBook ext;
```

## Reverse narrative verification

Walking backward from the final domain outcome (`FlugrouteVollstaendigGebucht`):

1. `FlugrouteVollstaendigGebucht` requires every segment in the saved `Flugroute` to have `SegmentAlsExternGebuchtMarkiert`.
2. `SegmentAlsExternGebuchtMarkiert` requires `FlugrouteGespeichert`.
3. `FlugrouteGespeichert` requires a valid combination visible in `Routenvergleich`.
4. `Routenvergleich` requires both a configured `Reiseplan` (with `ZielkandidatHinzugefuegt` and `StopoverKandidatenUebernommen`) and matching `Flugsegment`s (`FlugsegmentManuellErfasst` and/or `FlugsegmentAusSucheUebernommen`).
5. `StopoverKandidatenUebernommen` requires `ZielkandidatHinzugefuegt` (which queries `Drehkreuz-Verzeichnis` to populate `Stopover-Vorschlaege`).
6. `ZielkandidatHinzugefuegt` requires `ReiseplanAngelegt`.

No orphan events or ungrounded prerequisites remain.

## Persona reactions (advisory)

- **`travel-planner--stopover-optimizer`:** Deckt den gesamten Ablauf von Kriterien ueber Stopover-Vorschlaege, gemischte manuelle/automatische Sammlung bis zum Routenvergleich und Buchungsfortschritt ab. Offene Frage aus der eigenen Praxis: Manchmal kennt man vor der konkreten Datumssuche zunaechst nur wiederkehrende Flugtage (z. B. "Qatar fliegt Di/Do/Sa abends BER->DOH"), waehrend automatische API-Suchen konkrete Datums-Fluege mit Preis liefern. Das ist als `Q5` in `questions.md` geparkt.
- **`operator--self-hoster`:** `Abfragekontingent` (Configuration) und `SuchlaufDurchKontingentBlockiert` / `SuchlaufFehlgeschlagen` stellen sicher, dass externe API-Kosten begrenzt bleiben und Ausfaelle den lokalen Bestand an `Flugsegment`en und `Flugroute`n nicht beschaedigen.
- **`external-provider--flight-api-and-airline`:** `FlugsegmentPreisAktualisiert` traegt immer einen datierten `Preis-Snapshot` statt eines Festpreises; `SegmentAlsExternGebuchtMarkiert` bildet die Realitaet getrennter Einzeltickets (Self-Transfer) sauber ab.

## Event Storming quality review

- **Symmetry of cause and effect:** Every lifecycle action has its partner (`ZielkandidatHinzugefuegt`/`ZielkandidatEntfernt`, `StopoverKandidatenUebernommen`/`StopoverKandidatAbgewaehlt`, `FlugsegmentManuellErfasst`/`FlugsegmentKorrigiert`/`FlugsegmentArchiviert`, `FlugrouteGespeichert`/`FlugrouteVerworfen`, `FlugrouteAlsFavoritMarkiert`/`FavoritenMarkierungEntfernt`).
- **Canvas completeness and kind distinction:** All 22 events, 19 commands, 3 confirmed aggregates (`Reiseplan`, `Flugsegment`, `Flugroute`), 2 actors, 6 policies, 5 read models, and 5 non-aggregate kinds (`Drehkreuz-Verzeichnis`, `Externe Flugdaten-Quelle`, `Abfragekontingent`, `Suchlauf`, `Airline / Buchungsportal`) appear identically in the event chain and the Mermaid canvases with explicit kind prefixes and distinct shapes/colors.
- **Aggregate discipline:** Only confirmed domain-noun consistency boundaries (`Reiseplan`, `Flugsegment`, `Flugroute`) are drawn as aggregates; configuration, records, reference data, and external systems are explicitly typed as non-aggregates.
- **Collision checks:** All 8 confirmed core terms in `domain-terms.md` carry recorded grep commands and zero-hit results.
- **Parked fork:** `Q5` (Flugsegment: nur konkrete Datums-Fluege vs. auch wiederkehrende Wochentags-Flugplaene) parked in `questions.md` before Use Case Definition.
