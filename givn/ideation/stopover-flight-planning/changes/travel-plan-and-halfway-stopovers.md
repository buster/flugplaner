# Change seed: travel-plan-and-halfway-stopovers

Status: proposed by travel-plan-and-halfway-stopovers

- Use-case IDs: `configure-travel-plan`, `select-halfway-stopovers`
- Topic: `stopover-flight-planning`
- Personas: `travel-planner--stopover-optimizer`
- Suggested start: 1 (no dependencies; foundation for all downstream seeds)
- Handoff: published 2026-12-01 (confirmed by user)

## Accepted decisions

### Persoenliches Werkzeug ohne Benutzerkonten (`Q2`)

- Context: Die Anwendung dient der eigenen Familien-Urlaubsplanung; fremde Nutzerkonten wuerden Kontoverwaltung und Mandantentrennung erzwingen.
- Options:
  1. **Persoenliches Werkzeug (Einzelnutzer / eigener Haushalt)** - Alle Reiseplaene gehoeren zur eigenen Instanz ohne Registrierung.
     In practice: Planer oeffnet die Anwendung und verwaltet sofort seine Familien-Reiseplaene.
     Gain: Kein Aufwand fuer Konten, Rollen oder Fremddaten-Isolation.
     Cost: Keine oeffentliche Mehrbenutzer-Nutzung.
  2. **Oeffentliche Mehrbenutzer-Webseite** - Beliebige Reisende registrieren sich mit getrennten Plaenen.
     In practice: Registrierung, Anmeldung und Datenisolation pro Nutzer.
     Gain: Fuer Dritte nutzbar.
     Cost: Hohe Zusatzkomplexitaet fuer Konten, Datenschutz und API-Missbrauchsschutz.
- Chosen: **Persoenliches Werkzeug (Einzelnutzer / eigener Haushalt)** because die Anwendung gezielt fuer die eigene Familienplanung gebaut wird. Rejected: **Oeffentliche Mehrbenutzer-Webseite** because kein Bedarf fuer fremde Nutzerkonten besteht.

### Zielkandidaten durch Planer, Halbweg-Stopovers durch Anwendung (`Q4`)

- Context: Warme Ziellaender und ungefaehr auf halber Strecke liegende Stopover-Staedte muessen ohne uebermaessige Klimadaten- oder API-Komplexitaet bestimmt werden.
- Options:
  1. **Planer waehlt Zielkandidaten; Anwendung schlaegt Halbweg-Stopovers vor und prueft die Lage** - Geographische Drehkreuz-Vorschlaege per Grosskreis-Distanz plus markierte manuelle Ergaenzung.
     In practice: Fuer BER nach BKK werden DOH und DXB vorgeschlagen; fuer BER nach MIA kann JFK manuell mit Korridor-Hinweis ergaenzt werden.
     Gain: Keine Klimadaten-Domaene noetig, ueberschaubare Teilstrecken-Paare, echte Hilfe bei Drehkreuzen.
     Cost: Zielkandidaten werden vom Planer selbst gewaehlt.
  2. **Vollautomatische Entdeckung warmer Ziele und weltweiter Stopovers** - Klimadaten-Suche ueber alle Flughaefen.
     In practice: Eingabe "April, >= 25 Grad" durchsucht weltweit.
     Gain: Maximale Inspiration.
     Cost: Eigene Klimadaten-Domaene und extrem hohe API-Abfragezahlen.
  3. **Rein manuelle Vorgabe aller Ziel- und Stopover-Staedte** - Keine geographische Berechnung oder Vorschlaege.
     In practice: Planer sucht alle Drehkreuze manuell.
     Gain: Kleinstes Modell.
     Cost: Keine Hilfe beim Finden der Streckenmitte.
- Chosen: **Planer waehlt Zielkandidaten; Anwendung schlaegt Halbweg-Stopovers vor und prueft die Lage** because es den groessten Planungsnutzen bei kontrollierbarem Umfang bietet. Rejected: **Vollautomatische Klima-Entdeckung** wegen hoher API- und Datenkomplexitaet; **Rein manuelle Vorgabe** wegen fehlender Streckenmitte-Unterstuetzung.

## Open questions

None. All framing and behavioral questions for this seed are closed.
