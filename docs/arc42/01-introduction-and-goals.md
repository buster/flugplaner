# 1. Introduction and Goals

## Requirements overview

1. **Reiseplan festhalten:** Der Familien-Urlaubsplaner legt Startort, Reisezeitraum, Personenzahl, Zielkandidaten und Stopover-Regeln dauerhaft an und aendert sie.
2. **Halbweg-Stopovers finden:** Die Anwendung berechnet fuer jeden Zielkandidaten Drehkreuze ungefaehr auf halber Strecke und zeigt Streckenanteil, Umweg und Distanzen.
3. **Stopovers freigeben:** Vorgeschlagene Staedte werden freigegeben oder abgewaehlt; manuelle Ergaenzungen ausserhalb des Korridors werden gekennzeichnet.
4. **Planbarkeit sichern:** Ungueltige Eingaben werden mit konkretem Hinweis abgelehnt; gueltige Plaene bleiben ueber Neustarts erhalten.
5. **Spaetere Flugrecherche vorbereiten:** Der `Reiseplan` und seine freigegebenen `Stopover`-Staedte sind der Bezugspunkt fuer Flugsegmente, Routenvergleich und Buchungsuebersicht.

6. **Wochenflugplaene pflegen:** Wiederkehrende Airline-Flugtage als Merk- und Suchhilfe erfassen und archivieren.
7. **Flugsegmente pflegen:** Datierte Direktfluege mit Preis-Snapshot, Waehrung und Notiz erfassen; Preisaenderungen erhalten die Notiz.
8. **Routen vergleichen:** Gueltige Hin- und Rueckrouten aus aktiven Segmenten bilden und nach Familienpreis oder Gesamtbewertung sortieren.
9. **Flugrouten organisieren:** Eine Vergleichsroute als Favorit speichern, kommentieren und verwerfen.
10. **Buchung nachhalten:** Den externen Buchungsstatus je Segment bis zur vollstaendig gebuchten Flugroute fortschreiben.
11. **Abfragekontingent:** Ein monatliches Limit fuer externe Flugdaten-Anfragen festlegen; 0 pausiert.
12. **Automatische Suche:** Direktfluege fuer eine Teilstrecke unter Kontingentkontrolle uebernehmen.
13. **Flugverbindungen:** Direkte Strecken zwischen Flughaefen als einfache Liste erfassen; die Stopover-Auswahl nutzt sie fuer den Verbindungsstatus.
14. **Flughafenverzeichnis:** Die internationale Flughafenliste im UI importieren und Flughafenfelder serverseitig durchsuchen.
15. **BER-Zielliste:** Die BER-Destinationen als Verbindungen ab Berlin mit Airline und Flugzeit importieren.
16. **Streckennetz:** Direktziele eines Flughafens per AeroDataBox importieren und mit Airline, Frequenz und Saison anzeigen.
17. **Wochenmuster:** Aus einer Beispielwoche Wochentage und Zeiten je Strecke und Airline importieren.
18. **Stopover-Daten:** Aus zwei Wochenmustern konkrete Datumspaare fuer einen 1- bis 2-taegigen Stopover berechnen.
19. **Verbindungssuche:** Direkte und Ein-Stopp-Verbindungen zwischen zwei Flughaefen anzeigen und die Richtungsherkunft jeder Teilstrecke kennzeichnen.
20. **Erreichbare Stopover:** In der Stopover-Auswahl zusaetzlich erreichbare Staedte aus dem Verbindungsbestand anbieten und abgeleitete Richtungen kennzeichnen.
21. **Nur verbundene Halbweg-Vorschlaege:** Halbweg-Drehkreuze ohne Verbindung im Bestand nicht zur Auswahl anbieten und die Anzahl der ausgeblendeten nennen.
22. **Netzwerk erkunden:** Aus fehlenden Treffern und von jedem Direktziel aus weitere Flughafennetze per Klick laden.
23. **Zwei Stopps suchen:** Verbindungen mit zwei Drehkreuzen und drei Teilstrecken anzeigen.
24. **Flugpreise suchen:** Fuer eine ausgewaehlte Route getrennte Preise je Leg ueber SerpApi und Ignav abrufen, cachen und vergleichen.

Die ausfuehrbare Spezifikation ist `givn/specs/`; fuehrend sind `configure-travel-plan`, `select-halfway-stopovers`, `maintain-weekly-flight-schedule`, `record-flight-segment` und `compare-stopover-routes`.

## Quality goals

| Priority | Quality attribute | Motivation |
|---|---|---|
| 1 | Korrektheit der Regeln | Eine fehlerhafte Plan- oder Stopover-Regel fuehrt zu falschen Reiseentscheidungen. Jede Regel besitzt mindestens ein Gherkin-Szenario. |
| 2 | Nachvollziehbarkeit | Der Planer muss Streckenanteil, Umweg und Korridor-Abweichung sehen, nicht nur ein Ergebnis. Die Oberflaeche zeigt alle Rechenwerte. |
| 3 | Dauerhaftigkeit | Ein einmal gespeicherter `Reiseplan` darf durch Neustart oder fehlerhafte Eingabe nicht verloren gehen. Schreibvorgaenge sind atomar. |
| 4 | Bedienbarkeit | Server-gerenderte Formulare, deutsche Beschriftungen, sichtbare Labels, keine clientseitige JavaScript-Abhaengigkeit. |
| 5 | Testbarkeit | Jede Regel ist durch Gherkin-Szenarien ausfuehrbar; die vier Nutzeraktionen laufen als Browser-E2E. |

## Stakeholders

| Role | Expectation |
|---|---|
| Familien-Stopover-Planer | Schnelle, verstaendliche Planung mit korrektem Familienbezug; keine versteckten Regeln. |
| Mitreisende Familie | Nachvollziehbare Stopover-Dauer und Streckenlage, auch ohne die Anwendung selbst zu bedienen. |
| Selbstbetreiber | Geringe Betriebskosten, lokale Ausfuehrbarkeit, keine externen Dienste im ersten Schritt. |
| Externe Flugdaten-Anbieter (spaeter) | Keine Abfragen in diesem Change; Schnittstellen kommen mit der automatischen Flugsuche. |
