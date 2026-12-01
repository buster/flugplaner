# Open Questions: Stopover Flight Planning

## Q1: Datenquelle fuer die automatische Flugsuche

- Status: closed 2026-12-01 (user)
- Blocks: Event Storming (Systemgrenze zu externen Datenquellen), Use Case Definition (automatische Suche vs. manuelle Erfassung) und spaetere Machbarkeit/Kosten.
- Context: Der Nutzer wuenscht sich das Sammeln/Merken von Flugverbindungen und idealerweise eine automatische Suche nach komplexen Stopover-Kombinationen. Oeffentliche Flug-APIs (z. B. Amadeus, Duffel, Kiwi Tequila, SerpAPI) unterscheiden sich stark bei Kosten, Abdeckung von Gabelfluegen/Stopovers und Rate-Limits. Die Entscheidung bestimmt, ob automatische Suche von Beginn an Kernbestandteil ist oder auf manueller Erfassung aufbaut.
- Question: Wie soll die Anwendung Flugdaten beschaffen (vollautomatisch ueber externe API, manuell plus spaetere Automatisierung oder Hybrid)?
- Options:
  1. **Hybrid (manuelle Pflege plus automatische API-Suche fuer Teilstrecken)**
     In practice: Der Nutzer kann gefundene Verbindungen selbst eintragen und zusaetzlich Teilstrecken automatisch ueber eine Flug-API abfragen und aktualisieren.
     Gain: Funktioniert auch fuer Airlines oder Tarife, die eine API nicht liefert, und automatisiert dennoch die Fleissarbeit.
     Cost: Zwei Eingabewege muessen im Modell sauber zusammengeführt werden.
  2. **Rein automatische Suche ueber externe Flugdaten-API**
     In practice: Der Nutzer gibt nur Reisekriterien ein; alle Flugtage, Airlines und Preise stammen aus API-Abfragen.
     Gain: Kein manuelles Abtippen von Flugdaten.
     Cost: Abhaengig von API-Kosten, Quoten und der oft lueckenhaften Abdeckung bestimmter Airlines oder Multi-Stop-Tarife.
  3. **Zuerst manuelle Organisation, automatische Suche als spaeterer Ausbau**
     In practice: Die Anwendung startet als strukturiertes Flugrouten-Board, das Flugtage, Airlines, Stopover-Regeln und Gesamtpreise prueft; automatischer Abruf folgt spaeter.
     Gain: Keine externen API-Kosten oder Rate-Limits im ersten Schritt; schnelles Pruefen der Planungslogik.
     Cost: Verbindungen muessen anfangs noch selbst recherchiert und eingetragen werden.
- Resolution: **Hybrid (manuelle Pflege plus automatische API-Suche fuer Teilstrecken)** gewaehlt, weil automatische Flugsuche gewuenscht ist, die Anwendung aber unabhaengig von API-Luecken und Limits fuer selbst recherchierte Verbindungen nutzbar bleiben soll. Rejected: **Rein automatische Suche** wegen vollstaendiger Abhaengigkeit von API-Abdeckung, Kosten und Limits ohne Moeglichkeit fuer eigene Direkttarife; **Zuerst nur manuelle Organisation** weil automatische Suche ausdruecklich Teil des Zielmodells sein soll.

## Q2: Nutzungsmodell (persoenliches Werkzeug vs. Mehrbenutzer-Webseite)

- Status: closed 2026-12-01 (user)
- Blocks: Stakeholder-/Persona-Zuschnitt sowie fachliche Grenzen rund um Zugriffsrechte, Teilen von Reiseplaenen und Konten.
- Context: Die Anfrage nennt eine Webseite fuer die eigene Urlaubsplanung. Es ist noch offen, ob die Anwendung ausschliesslich fuer den eigenen Gebrauch (Einzelnutzer oder kleiner Kreis) gedacht ist oder als oeffentliche Webseite mit eigenen Konten fuer beliebige Nutzer.
- Question: Fuer wen soll die Webseite zugaenglich sein?
- Options:
  1. **Persoenliches Werkzeug (Einzelnutzer / eigener Haushalt)**
     In practice: Alle Reiseplaene gehoeren demselben Planer ohne Registrierung, Kontoverwaltung oder Mandantentrennung.
     Gain: Keine Fachlogik fuer Benutzerkonten, Rechte oder oeffentlichen Missbrauchsschutz noetig.
     Cost: Kein getrennter Zugriff fuer fremde Nutzer.
  2. **Oeffentliche Mehrbenutzer-Webseite**
     In practice: Beliebige Reisende registrieren sich, pflegen eigene Reiseplaene und teilen sie optional.
     Gain: Fuer Dritte nutzbar.
     Cost: Zusaetzliche Domaenen- und Betriebsanforderungen (Konten, Datenschutz, API-Kosten pro Nutzer).
- Resolution: **Persoenliches Werkzeug (Einzelnutzer / eigener Haushalt)** gewaehlt, weil die Anwendung fuer die eigene Familien-Urlaubsplanung gedacht ist und ohne Kontoverwaltung und Mandantentrennung schlank bleibt. Rejected: **Oeffentliche Mehrbenutzer-Webseite** wegen nicht benoetigter Komplexitaet fuer fremde Nutzerkonten und API-Missbrauchsschutz.

## Q3: Grenze bei der Flugbuchung

- Status: closed 2026-12-01 (confirmed Frame)
- Blocks: Abschluss des Planungs-Workflows in Event Storming und Use Case Definition.
- Context: Komplexe Stopover-Routen bestehen oft aus getrennten Einzeltickets oder Multi-City-Tarifen verschiedener Airlines. Im bestaetigten Frame (2026-12-01) wurde Direktbuchung und Zahlung ausdruecklich als ausserhalb des Scopes bestaetigt.
- Question: Wo endet die Verantwortung der Anwendung nach der Auswahl einer Route?
- Options:
  1. **Planung und Buchungsuebersicht mit externer Buchung**
     In practice: Die Anwendung zeigt alle Teilstrecken mit Airline, Flugnummer/Datum, Preis-Snapshot und Link zur externen Buchung sowie einen Status (z. B. geplant, gebucht).
     Gain: Keine Zahlungsabwicklung, keine Ticket-Haftung, volle Flexibilitaet bei getrennten Tickets.
     Cost: Der eigentliche Kauf passiert ausserhalb der Anwendung.
  2. **Direkte Buchung ueber die Anwendung**
     In practice: Der Nutzer kauft Tickets direkt in der Webseite ueber einen Buchungspartner.
     Gain: Ein durchgehender Ablauf bis zum Ticket.
     Cost: Hohe rechtliche, finanzielle und technische Anforderungen (Zahlung, Stornierung, Partner-Vertraege).
- Resolution: **Planung und Buchungsuebersicht mit externer Buchung** uebernommen, da der bestaetigte Frame Direktbuchung und Zahlung ausschliesst. Rejected: **Direkte Buchung ueber die Anwendung** wegen ausgeschlossenem Scope und rechtlicher/finanzieller Haftung.

## Q4: Bestimmung von Zielorten und Stopover-Staedten ("warmes Land" und "halbe Strecke")

- Status: closed 2026-12-01 (user)
- Blocks: Event Storming (ob Ziel-/Klimadaten-Suche und automatische Hub-Vorschlaege eigene Fachkonzepte und externe Datenquellen sind) und Use Case Definition.
- Context: Im Ausgangsbeispiel nennt der Planer einen Startort (Berlin), einen flexiblen Zeitraum (naechstes Fruehjahr), mehrere moegliche warme Ziellaender (z. B. Florida, Thailand, Neuseeland) und einen Zwischenstopp ungefaehr auf halber Strecke (mit unterschiedlichem Rueckflug-Stopp). Es ist noch offen, ob die Anwendung selbst warme Laender anhand von Klimadaten finden soll oder ob der Planer Zielkandidaten auswaehlt und die Anwendung passende Zwischenstopp-Staedte auf halber Strecke vorschlaegt bzw. prueft.
- Question: Wie sollen Zielorte und moegliche Stopover-Staedte fuer eine Reise bestimmt werden?
- Options:
  1. **Planer waehlt Zielkandidaten; Anwendung schlaegt passende Stopover-Staedte auf halber Strecke vor und prueft die Lage (empfohlen)**
     In practice: Du gibst Berlin als Start und z. B. Miami, Bangkok und Auckland als Zielkandidaten an; die Anwendung schlaegt fuer jedes Ziel geeignete Umsteigestaedte ungefaehr auf halber Strecke vor (z. B. Doha, Dubai, Singapur, New York, Los Angeles), du kannst die Liste anpassen, und alle Kombinationen werden gegen die Streckenmitte-Regel geprueft.
     Gain: Kein Klimadaten-System noetig, ueberschaubare API-Abfragen, und trotzdem echte Hilfe beim Finden sinnvoller Zwischenstopps.
     Cost: Du benennst die fuer dich interessanten Zielregionen bzw. Zielflughaefen selbst.
  2. **Vollautomatische Entdeckung warmer Ziele und beliebiger weltweiter Stopovers**
     In practice: Du gibst nur "Berlin, April, warmes Land (>= 25 Grad)" ein; die Anwendung ermittelt selbst anhand von Klimadaten alle warmen Ziele weltweit und sucht automatisch nach beliebigen Zwischenstopps auf halber Strecke.
     Gain: Maximale Inspiration ohne eigene Zielauswahl.
     Cost: Zusaetzliche Klimadaten-Domaene und extrem hohe Anzahl an Flug-API-Abfragen (hohes Risiko fuer API-Kosten und Rate-Limits).
  3. **Planer gibt Ziel- und Stopover-Staedte immer explizit vor**
     In practice: Du legst fuer jedes Ziel selbst fest, welche konkreten Zwischenstopp-Staedte geprueft werden sollen (z. B. Hin ueber Dubai, Rueck ueber Singapur); die Anwendung berechnet keine Streckenmitte und schlaegt keine Staedte vor.
     Gain: Sehr einfaches Fachmodell und volle Kontrolle ueber die API-Abfragen.
     Cost: Du musst selbst recherchieren, welche Drehkreuze ungefaehr auf halber Strecke liegen.
- Resolution: **Planer waehlt Zielkandidaten; Anwendung schlaegt passende Stopover-Staedte auf halber Strecke vor und prueft die Lage** gewaehlt, weil so keine Klimadaten-Domaene noetig ist, API-Abfragen begrenzt bleiben und dennoch sinnvolle Drehkreuze auf halber Strecke automatisch vorgeschlagen und geprueft werden. Rejected: **Vollautomatische Entdeckung warmer Ziele** wegen hoher API-Kosten und unnoetiger Klimadaten-Komplexitaet; **Rein manuelle Vorgabe aller Stopover-Staedte** weil der Planer geographische Drehkreuze sonst manuell recherchieren muesste.

## Q5: Zeitmodell fuer Flugsegmente (nur konkrete Datums-Fluege oder auch Wochentags-Flugplaene?)

- Status: closed 2026-12-01 (user)
- Blocks: Use Case Definition und Use Case Elaboration fuer `Flugsegment` und `Routenvergleich` (ob Routen-Kombination und Stopover-Dauer nur ueber konkrete Kalenderdaten laufen oder zusaetzlich ueber wiederkehrende Wochentags-Muster).
- Context: In der Ausgangsbeschreibung wurde genannt: "welche Airline, an welchem Tag von welcher Stadt in welche fliegt, welche von dort wann in die Zielstadt fliegt" sowie das Finden der guenstigsten konkreten Flugrouten. Externe Flug-APIs liefern konkrete Datums-Fluege mit genauem Preis-Snapshot (z. B. 10.04.2027, 21:40, 410 EUR), waehrend manuelle Recherche oft schon frueher bei wiederkehrenden Flugtagen startet (z. B. "Airline X fliegt Di/Do/Sa abends").
- Question: Soll ein `Flugsegment` ausschliesslich konkrete Datums-Fluege abbilden oder zusaetzlich wiederkehrende Wochentags-Flugplaene ohne konkretes Einzeldatum?
- Options:
  1. **Konkrete Datums-Fluege plus wiederkehrende Wochentags-Verbindungen als Merkhilfe (empfohlen)**
     In practice: Du kannst sowohl konkrete Flugangebote mit Datum und Preis (manuell oder per API) speichern als auch allgemeine Strecken-Wissen-Eintraege ("Airline X fliegt Di/Do/Sa 21:30 BER->DOH, ca. 6h15"), aus denen der Planer sieht, an welchen Wochentagen sich eine konkrete Datumssuche lohnt. Konkrete Preis- und Stopover-Vergleiche im `Routenvergleich` laufen auf konkreten Datums-Fluegen.
     Gain: Deckt das von dir beschriebene Merken von Flugtagen und Airlines ebenso ab wie exakte Preis- und Datumsvergleiche.
     Cost: Zwei Auspraegungen von Verbindungswissen (Flugplan-Muster vs. konkretes Datums-Flugsegment) muessen sauber getrennt bleiben.
  2. **Ausschliesslich konkrete Datums-Fluege**
     In practice: Jedes `Flugsegment` hat immer ein festes Abflug- und Ankunftsdatum samt Uhrzeit und Preis-Snapshot (z. B. 10.04.2027); allgemeine Wochentags-Regeln werden hoechstens als Freitext-Notiz abgelegt.
     Gain: Ein einziges, einfaches Zeit- und Kombinationsmodell fuer manuelle und automatische Fluege; kein Konzeptbruch zwischen Muster und Angebot.
     Cost: Wiederkehrende Flugtage (z. B. "nur dienstags und samstags") lassen sich nicht strukturiert filtern oder abgleichen.
- Resolution: **Konkrete Datums-Fluege plus wiederkehrende Wochentags-Verbindungen als Merkhilfe** gewaehlt, weil sowohl das strukturierte Merken wiederkehrender Flugtage/Airlines als auch exakte Datums- und Preisvergleiche benoetigt werden. Rejected: **Ausschliesslich konkrete Datums-Fluege** weil wiederkehrende Flugtage sonst nur unstrukturiert als Freitext abgelegt werden koennten.

## Q6: Harte Ausschlussregeln vs. weiche Praeferenzen im Routenvergleich

- Status: closed 2026-12-01 (user)
- Blocks: Ausarbeitung von `UC-07` (`compare-stopover-routes`): welche Kombinationen im `Routenvergleich` ganz herausgefiltert werden und wie Preis gegenueber Nachtflug- und Stopover-Praeferenzen gereiht wird.
- Context: In der Ausgangsanforderung stehen sowohl feste Rahmenbedingungen (max. 1 Stopover je Richtung, Reisezeitraum, zeitliche Anschlussfaehigkeit) als auch wuenschenswerte Praeferenzen ("ungefaehr auf der Mitte", "1-2 Tage Aufenthalt", "anderer Rueckflug-Stopp", "idealerweise ueber Nacht", "beste und guenstigste Routen"). Wenn jede Abweichung eine Route komplett ausblendet, koennte eine 1.000 EUR guenstigere Route uebersehen werden, nur weil ein Flug ein Tagflug ist oder der Stopover 3 Tage dauert.
- Question: Welche Kriterien sollen im `Routenvergleich` (`UC-07`) Routen hart ausschliessen und welche sollen sichtbar bewertet (aber nicht versteckt) werden?
- Options:
  1. **Klare Trennung: Strukturregeln hart, Komfort-Praeferenzen weich mit transparenter Kennzeichnung und umschaltbarer Sortierung (empfohlen)**
     In practice: Hart ausgeschlossen sind nur oertlich/zeitlich unmoegliche Ketten, Fluege ausserhalb des Reisezeitraums, mehr als max. Stopovers je Richtung und Stopover-Dauern ausserhalb der eingestellten Spanne (z. B. 1-2 Tage) sowie gleicher Rueckflug-Stopover (wenn im Reiseplan als Pflicht gesetzt). `Nachtflug` und Streckenmitte-Abweichungen (z. B. manuell freigegebenes New York) werden nicht versteckt, sondern sichtbar markiert und in eine transparente Bewertung eingerechnet; der Planer kann im `Routenvergleich` zwischen "Guenstigster Familien-Gesamtpreis" und "Beste Gesamtbewertung (Preis + Nachtflug + Stopover-Lage)" umschalten.
     Gain: Keine uebersehenen Schnaeppchen wegen eines einzelnen Tagflugs, aber garantiert keine unpassenden Umsteige- oder Datumsfehler.
     Cost: Im `Routenvergleich` muessen sowohl der reine Familien-Gesamtpreis als auch die Kriterien-Abzeichen bzw. Bewertung sichtbar sein.
  2. **Alle Kriterien als harte Filter (nur 100%-Treffer anzeigen, sortiert nach Preis)**
     In practice: Eine Route erscheint nur im `Routenvergleich`, wenn jeder Langstreckenflug ein `Nachtflug` ist, beide Stopovers exakt im Streckenmitte-Korridor und im 1-2-Tage-Fenster liegen und unterschiedlich sind; danach wird rein nach Preis sortiert.
     Gain: Sehr kurze, strenge Ergebnisliste ohne Abwaegungs-Bewertung.
     Cost: Oft 0 Treffer, wenn z. B. nur auf einem der vier Segmente kein Nachtflug existiert, obwohl die Route ansonsten ideal und guenstig waere.
  3. **Nur zeitliche/oertliche Machbarkeit hart; alle Stopover- und Nachtflug-Regeln nur weich bewertet**
     In practice: Auch Routen mit demselben Rueckflug-Stopover oder 5 Tagen Stopover erscheinen in der Liste, lediglich mit schlechterer Bewertung.
     Gain: Maximal breiter Ueberblick ueber alle denkbaren Kombinationen.
     Cost: Ergebnisliste wird leicht mit unpassenden Routen ueberladen, die den Kernwuenschen widersprechen.
- Resolution: **Klare Trennung: Strukturregeln hart, Komfort-Praeferenzen weich mit transparenter Kennzeichnung und umschaltbarer Sortierung** gewaehlt, damit guenstige Routen nicht wegen eines einzelnen Tagflugs verschwinden, aber alle Struktur- und Stopover-Grenzen zuverlaessig eingehalten werden. Rejected: **Alle Kriterien als harte Filter** wegen hoher Gefahr von 0-Treffer-Ergebnissen bei einzelnen Tagfluegen; **Nur Machbarkeit hart** wegen Ueberladung des Vergleichs mit unpassenden Stopover-Mustern.
