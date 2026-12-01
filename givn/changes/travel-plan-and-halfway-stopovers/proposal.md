# Proposal: travel-plan-and-halfway-stopovers

## Release note

Ein Familien-Reiseplan laesst sich mit Startort, Reisezeitraum, Personenzahl, Zielkandidaten und Stopover-Regeln anlegen und aendern, und die Anwendung schlaegt fuer jeden Zielkandidaten passende Halbweg-Stopover-Staedte zur Freigabe vor.

## Use-Case Context

- Use-case ID: `configure-travel-plan`, `select-halfway-stopovers`
- Ideation topic: `stopover-flight-planning`
- Seed path: `givn/ideation/stopover-flight-planning/changes/travel-plan-and-halfway-stopovers.md`
- Confirmed Personas: `travel-planner--stopover-optimizer` (Familien-Stopover-Planer) — confirmed during the ideation handoff on 2026-12-01 and promoted to `givn/personas/`. Supporting review lens only; Actors in Gherkin stay `Urlaubsplaner`.

## Review Context

- Review kind: self-review
- Reason: The change is the first, bounded slice of a fully decided ideation topic: two use cases, two closed behavioural questions (`Q2`, `Q4`), one confirmed Persona, and no coordination across teams or external providers. A self-review in this context is proportionate.

## Problem / Opportunity

Wer eine Familien-Fernreise mit mehrtaegigen Zwischenstopps plant, haelt Startort, Reisezeitraum, Personenzahl, mehrere Zielkandidaten und die Stopover-Regeln heute in verstreuten Notizen. Ohne eine gemeinsame Grundlage fehlt jede nachvollziehbare Antwort auf zwei Fragen: welche Ziele sind ueberhaupt gewaehlt, und welche Zwischenstopp-Staedte liegen ungefaehr auf halber Strecke, sodass ein 1- bis 2-taegiger Aufenthalt auf Hin- und Rueckflug moeglich wird.

Ohne diesen ersten Schritt kann keine spaetere Flugsegment-Sammlung, kein Routenvergleich und keine Buchungsuebersicht sinnvoll arbeiten: alle nachfolgenden Changes brauchen den `Reiseplan` und die freigegebenen `Stopover`-Staedte als Bezugspunkt.

## Proposed Solution

Die Anwendung stellt einen `Reiseplan` als dauerhaften Planungsrahmen bereit und berechnet fuer jeden `Zielkandidat` geographische `Stopover`-Vorschlaege.

**Reiseplan festlegen und aendern**

- Ein `Urlaubsplaner` legt einen `Reiseplan` mit eindeutigem Namen, einem Startflughafen, fruehestem Hinreisedatum, spaetestem Rueckreisedatum, optionaler Mindest- und Hoechstreisedauer, Personenzahl der Familie sowie mindestens einem `Zielkandidat` an.
- Im selben `Reiseplan` sind die maximale Stopover-Anzahl je Richtung, der zulaessige Aufenthalt am `Stopover`, die Pflicht zu einem abweichenden Rueckflug-`Stopover`, der Streckenmitte-Korridor und die `Nachtflug`-Praeferenz hinterlegt. Sinnvolle Standardwerte sind vorbelegt: 1 Stopover je Richtung, 24 bis 72 Stunden Aufenthalt, Korridor 30 bis 70 Prozent der Direktdistanz bei hoechstens 25 Prozent Umweg.
- Ungueltige Kriterien werden abgelehnt, ohne den gespeicherten `Reiseplan` zu veraendern: Enddatum vor Startdatum, Personenzahl unter 1, Zielkandidat gleich Startort, doppelter Name, Stopover-Minimum ueber Maximum, Korridor ausserhalb 0 bis 100 Prozent.
- Wird ein `Zielkandidat` entfernt, verschwinden im selben Schritt seine zugeordneten `Stopover`-Freigaben; andere `Zielkandidat`en bleiben unberuehrt.
- Ein gespeicherter `Reiseplan` bleibt ueber einen Neustart der Anwendung hinweg erhalten.

**Halbweg-Stopovers freigeben**

- Fuer jeden `Zielkandidat` zeigt die Anwendung die erreichbaren Drehkreuze mit ihrem Anteil an der Gesamtdistanz (in Prozent), dem Umweg gegenueber der Direktverbindung und der Entfernung beider Teilstrecken.
- Als Halbweg-Vorschlag gilt ein Drehkreuz, dessen Streckenanteil im eingestellten Korridor liegt und dessen Umweg die eingestellte Grenze nicht ueberschreitet.
- Der `Urlaubsplaner` gibt vorgeschlagene Staedte frei oder waehlt sie wieder ab. Er kann eine eigene Stadt ergaenzen; diese wird sichtbar als "ausserhalb des Streckenmitte-Korridors" gekennzeichnet, wenn sie die Korridorregel nicht erfuellt.
- Verlangt der `Reiseplan` einen abweichenden Rueckflug-`Stopover` und ist fuer einen `Zielkandidat` nur eine Stadt freigegeben, weist die Anwendung auf die fehlende zweite Stadt hin und speichert die Freigabe trotzdem.
- Eine Stadt, die Startort oder `Zielkandidat` ist, wird als `Stopover` abgelehnt.
- Ein `Reiseplan` zeigt seine freigegebenen `Stopover`-Staedte je `Zielkandidat` dauerhaft an, auch nach einem Neustart.

## Capability Routing

`givn spec route --change travel-plan-and-halfway-stopovers` reported no signal: the permanent spec corpus is empty, so no command, token, or lexical overlap exists.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| configure-travel-plan | no signal | NEW in configure-travel-plan | No permanent capability exists; the goal is the actor's outcome and belongs to its own use case leaf. |
| select-halfway-stopovers | no signal | NEW in select-halfway-stopovers | No permanent capability exists; the geographic stopover decision is a separate actor goal from editing the plan criteria. |

## Out of Scope

- **Wochenflugplaene und datierte Flugsegmente** (`maintain-weekly-flight-schedule`, `record-flight-segment`) — Seed 2.
- **Routenvergleich, gespeicherte Flugrouten und externer Buchungsstatus** (`compare-stopover-routes`, `organize-saved-route`, `track-external-booking`) — Seeds 2 und 3.
- **Automatische Flugsuche und Abfragekontingent** (`search-flight-segments`, `configure-query-quota`) — Seed 4.
- **Klimadatenbasierte Zielsuche** — in `Q4` abgelehnt; der Planer waehlt `Zielkandidat`en selbst.
- **Direktbuchung und Zahlung** — laut bestaetigtem Frame und `Q3` ausgeschlossen.
- **Loeschen eines `Reiseplan`s, Benutzerkonten und Mehrbenutzerbetrieb** — `Q2` legt ein persoenliches Werkzeug fest.
- **Hotels, Mietwagen und Vor-Ort-Planung** — keine Flugrouten-Planung.

## Open Questions

Keine offenen Fragen. Alle Verhaltensentscheidungen fuer diesen Ausschnitt sind im Ideation-Topic geschlossen.

### Question status of the intersecting ideation questions

- `Q2` (Nutzungsmodell) — **answered**: persoenliches Werkzeug fuer Einzelnutzer / eigenen Haushalt, geschlossen am 2026-12-01 in `givn/ideation/stopover-flight-planning/questions.md`.
- `Q4` (Bestimmung von Zielorten und Stopover-Staedten) — **answered**: Planer waehlt `Zielkandidat`en, die Anwendung schlaegt Halbweg-`Stopover`-Staedte vor und prueft die Lage, geschlossen am 2026-12-01 in `givn/ideation/stopover-flight-planning/questions.md`.
- `Q1` (Datenquelle fuer die automatische Flugsuche) — **out of scope** fuer diesen Change: betrifft Seed 4 (`automated-flight-search-with-quota`); hier werden keine Flugsegmente beschafft.
- `Q3` (Grenze bei der Flugbuchung) — **out of scope** fuer diesen Change: betrifft Seed 3 (`saved-routes-and-external-booking`); dieser Change kennt keinen Buchungsstatus.
- `Q5` (Zeitmodell fuer Flugsegmente) — **out of scope** fuer diesen Change: betrifft Seed 2 (`manual-flight-inventory-and-route-comparison`); dieser Change speichert weder `Wochenflugplan` noch `Flugsegment`.
- `Q6` (Harte Ausschlussregeln vs. weiche Praeferenzen im Routenvergleich) — **out of scope** fuer diesen Change: betrifft `compare-stopover-routes` in Seed 2; hier gibt es keinen `Routenvergleich`.
