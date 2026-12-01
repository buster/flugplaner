# Change seed: manual-flight-inventory-and-route-comparison

Status: ready

- Use-case IDs: `maintain-weekly-flight-schedule`, `record-flight-segment`, `compare-stopover-routes`
- Topic: `stopover-flight-planning`
- Personas: `travel-planner--stopover-optimizer`, `external-provider--flight-api-and-airline`
- Suggested start: 2 (depends on `travel-plan-and-halfway-stopovers`)
- Handoff: published 2026-12-01 (confirmed by user)

## Accepted decisions

### Hybride Datenbeschaffung mit vollwertiger manueller Basis (`Q1`)

- Context: Komplexe Stopover-Reisen kombinieren oft API-Angebote mit Airline-Direkttarifen; die manuelle Erfassung und der Routenvergleich muessen eigenstaendig funktionieren.
- Options:
  1. **Hybrid (manuelle Pflege plus automatische API-Suche)** - Beide Herkuenfte speisen denselben Bestand an `Flugsegment`en mit datiertem `Preis-Snapshot`.
     In practice: Selbst recherchierte Fluege koennen direkt gepflegt und im `Routenvergleich` kombiniert werden; automatische Suche dockt spaeter nahtlos an denselben Bestand an.
     Gain: Nutzbar ab diesem Seed ohne laufende API-Kosten und unabhaengig von API-Luecken.
     Cost: Herkunft und `Preis-Snapshot`-Alter muessen von Anfang an gefuehrt werden.
  2. **Rein automatische Suche** - Keine manuelle Eingabe.
     In practice: Nur API-Ergebnisse sichtbar.
     Gain: Kein Abtippen.
     Cost: Vollstaendige API-Abhaengigkeit.
  3. **Rein manuell ohne Zielbild fuer Automatisierung** - Keine Vorbereitung fuer API-Herkuenfte.
     In practice: Nur manuelle Daten.
     Gain: Weniger Felder.
     Cost: Verfehlt Wunsch nach automatischer Suche.
- Chosen: **Hybrid (manuelle Pflege plus automatische API-Suche)** because manuelle Organisation sofort nutzbar wird und spaetere Automatisierung denselben Segmentbestand nutzt. Rejected: **Rein automatisch** wegen API-Abhaengigkeit; **Rein manuell** wegen fehlender Automatisierungsperspektive.

### Konkrete Datums-Fluege plus wiederkehrende Wochenflugplaene (`Q5`)

- Context: Planer merken sich vor der konkreten Datumssuche oft wiederkehrende Airline-Flugtage, brauchen fuer Preisvergleiche aber exakte datierte Fluege.
- Options:
  1. **Konkrete Datums-Fluege (`Flugsegment`) plus `Wochenflugplan` als Merkhilfe** - Saubere Trennung zwischen Wochentags-Regeln und datierten Preis-Angeboten.
     In practice: `Wochenflugplan` zeigt Di/Do/Sa-Verbindungen; `Routenvergleich` rechnet exakt auf datierten `Flugsegment`en.
     Gain: Deckt beide Planungsphasen strukturiert ab.
     Cost: Zwei getrennte Konzepte im Bestand.
  2. **Ausschliesslich konkrete Datums-Fluege** - Keine strukturierte Wochentags-Pflege.
     In practice: Wochentage nur als Freitext.
     Gain: Nur ein Konzept.
     Cost: Kein strukturierter Abgleich wiederkehrender Flugtage.
- Chosen: **Konkrete Datums-Fluege plus `Wochenflugplan`** because das Merken von Airlines und Flugtagen ausdruecklich Kernanforderung ist. Rejected: **Nur konkrete Datums-Fluege** wegen fehlender strukturierter Flugtage-Merkhilfe.

### Harte Strukturfilter und weiche Komfort-Bewertung im Routenvergleich (`Q6`)

- Context: Einzelne Tagfluege oder manuelle Stopovers ausserhalb des Streckenmitte-Korridors sollen guenstige Routen nicht stillschweigend verbergen, waehrend Strukturregeln strikt greifen muessen.
- Options:
  1. **Strukturregeln hart; Komfort-Praeferenzen weich bewertet mit umschaltbarer Sortierung** - Zeitraum, max. Stopovers, Aufenthalts-Spanne und abweichender Rueck-Stopover filtern hart; `Nachtflug` und Korridor-Lage werden sichtbar bewertet.
     In practice: Umschaltbar zwischen "Guenstigster Familien-Gesamtpreis" und "Beste Gesamtbewertung".
     Gain: Keine uebersehenen guenstigen Routen, aber garantiert gueltige Stopover-Struktur.
     Cost: Zwei Sortiermodi und transparente Bewertungsanzeige noetig.
  2. **Alle Kriterien hart filtern** - Nur 100%-Treffer sichtbar.
     In practice: Ein Tagflug blendet die ganze Route aus.
     Gain: Kurze Liste.
     Cost: Haeufig 0 Treffer.
  3. **Nur Machbarkeit hart** - Alle Stopover-Abweichungen bleiben sichtbar.
     In practice: Auch 5-Tage-Stopovers oder gleicher Rueck-Stopover erscheinen.
     Gain: Breiter Ueberblick.
     Cost: Unuebersichtliche Liste voller unpassender Routen.
- Chosen: **Strukturregeln hart; Komfort-Praeferenzen weich bewertet** because so guenstige und qualitativ gute Familienrouten verlaesslich gegeneinander abgewogen werden koennen. Rejected: **Alle hart** wegen 0-Treffer-Risiko; **Nur Machbarkeit hart** wegen Ueberladung mit unpassenden Kombinationen.

## Open questions

None. All framing and behavioral questions for this seed are closed.
