# Glossary

`docs/glossary.md` is the sole vocabulary authority for this project's domain
terms. It defines the domain's terms and their rejected synonyms. Structure,
boundaries, and relationships live in [the domain model](domain-model.md);
behaviour lives in the governing use-case contracts and specifications. Keep
CLI, harness, and file-format internals in a separate technical reference, not
in this domain glossary.

| Term | Definition | Spec wording | Code symbol | Anti-terms (rejected synonyms) |
|---|---|---|---|---|
| Flugroute | Gespeicherte, zeitlich und oertlich schluessige Hin- und Rueckflug-Kombination aus konkreten `Flugsegment`en fuer einen `Reiseplan`, inklusive berechneter Stopover-Dauern, Regelpruefung, Familien-Gesamtpreis, Favoriten-Status und externem Buchungsstatus je Segment. | `Flugroute` | TBD | `Flugsegment` (nur eine Teilstrecke), `Routenvergleich` (fluechtige Leseansicht) |
| Flugverbindung | Eine direkte Strecke zwischen zwei Flughaefen, die eine Airline anbietet, ohne Datum, Wochentag, Uhrzeit oder Preis. | `Flugverbindung` | TBD | `Flugsegment` (datiertes Angebot mit Preis), `Wochenflugplan` (Wochentage und Zeiten), `Strecke` (zu unspezifisch) |
| Flugsegment | Einzelne datierte Direktflug-Verbindung zwischen genau zwei Flughaefen (oder Staedten) mit Airline, Abflug- und Ankunftszeitpunkt samt Zeitzone, Flugdauer, `Nachtflug`-Kennzeichen, Herkunft (manuell oder externe Quelle) und aktuellem `Preis-Snapshot`. | `Flugsegment` | TBD | `Flugroute` (Komplettreise), `Wochenflugplan` (wiederkehrende Tage ohne Einzeldatum) |
| Nachtflug | Langstrecken-`Flugsegment` (bzw. `Wochenflugplan`-Verbindung), dessen Flugzeit ueberwiegend in die Nachtstunden faellt und dadurch Schlafzeit waehrend des Flugs ermoeglicht. | `Nachtflug` | TBD | `Tagflug` (Flug ueberwiegend bei Tageslicht) |
| Preis-Snapshot | Zeitgestempelter, unverbindlicher Preisstand fuer ein `Flugsegment` inklusive Waehrung, Bezugsbasis (`pro Person` oder `fuer Familie`) und Datenquelle. | `Preis-Snapshot` | TBD | `Festpreis`, `Buchungsgarantie` (gespeicherter Preis ist immer Momentaufnahme) |
| Reiseplan | Planungsrahmen fuer eine geplante Familienreise, der Startort, Reisezeitraum, Personenzahl, `Zielkandidat`en, freigegebene `Stopover`-Staedte sowie Routing- und `Nachtflug`-Kriterien konsistent zusammenhaelt. | `Reiseplan` | TBD | `Flugroute` (konkrete Flugkombination), `Wochenflugplan` (Airline-Flugtage einer Strecke) |
| Routenvergleich | Abgeleitete, rein lesende Uebersicht (Read Model) fuer einen `Reiseplan`, die gueltige Kombinationen aus aktiven `Flugsegment`en berechnet, gegen Stopover- und `Nachtflug`-Regeln prueft und nach Familien-Gesamtpreis oder Gesamtbewertung sortiert. | `Routenvergleich` | TBD | `Flugroute` (gespeicherter Entwurf mit Favoriten- oder Buchungsstatus) |
| Stopover | Geplanter mehrtaegiger Zwischenaufenthalt (z. B. 1 bis 2 Tage) in einer Stadt ungefaehr auf halber Strecke zwischen Startort und `Zielkandidat`, wobei Hin- und Rueckflug ueber unterschiedliche Staedte fuehren sollen. | `Stopover` | TBD | `Umstieg`, `Layover` (kurzer Flughafen-Umstieg von wenigen Stunden ohne Stadtaufenthalt) |
| Stopover-Datumspaar | Rein lesende Kombination aus zwei aktiven `Wochenflugplan`-Mustern (Start -> Drehkreuz, Drehkreuz -> Ziel): Hinflugdatum, Ankunftsdatum am Drehkreuz, Weiterflugdatum und Aufenthaltstage im gewaehlten Fenster. | `Stopover-Datumspaar` | `StopoverPatternDatePair` | `Zielkandidat` (moegliches Urlaubsziel), `Stopover-Freigabe` (freigegebene Stopover-Stadt), `Kandidat` (zu unspezifisch) |
| Wochenflugplan | Wiederkehrende Direktflug-Regel einer Airline zwischen zwei Flughaefen (mit Wochentagen, typischer Abflug- und Ankunftszeit, Dauer und `Nachtflug`-Kennzeichen), die ohne festes Einzeldatum und ohne Buchungspreis als Merk- und Suchhilfe fuer passende Reisetage dient. | `Wochenflugplan` | TBD | `Flugplanmuster`, `Streckenmuster` (abgelehnte Entwurfsnamen), `Flugsegment` (datierter Einzelflug) |
| Zielkandidat | Moegliches Urlaubsziel (Stadt oder Flughafen) innerhalb eines `Reiseplan`s, fuer das passende `Stopover`-Staedte und Flugverbindungen gesucht und verglichen werden. | `Zielkandidat` | TBD | `Stopover` (Zwischenhalt auf halber Strecke statt Hauptziel) |
