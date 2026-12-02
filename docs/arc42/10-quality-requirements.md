# 10. Quality Requirements

## Quality tree

| Goal | Attribute | Scenario |
|---|---|---|
| Korrektheit | Funktionale Eignung | Ein Reiseplan mit Enddatum vor Startdatum wird abgelehnt; kein Plan wird gespeichert. |
| Korrektheit | Funktionale Eignung | Fuer Berlin nach Bangkok erscheinen Doha mit 45 Prozent und Dubai mit 48 Prozent Streckenanteil; Istanbul erscheint nicht. |
| Nachvollziehbarkeit | Benutzbarkeit | Jede Stopover-Zeile zeigt Streckenanteil, Umweg und beide Teilstrecken-Distanzen. |
| Dauerhaftigkeit | Zuverlaessigkeit | Nach einem Neustart zeigt die Anwendung denselben gespeicherten `Reiseplan` mit allen Freigaben. |
| Bedienbarkeit | Benutzbarkeit | Die vier Nutzeraktionen sind mit Tastatur und sichtbarem Fokus ohne clientseitiges JavaScript ausfuehrbar. |
| Bedienbarkeit | Barrierefreiheit | Bei 360x780 und 1920x1080 ist jedes Bedienelement beschriftet, die Seite hat genau eine `h1`, und der Text ist deutsch. |
| Testbarkeit | Wartbarkeit | `verify.command` und `verify.e2e_command` melden null fehlgeschlagene und null uebersprungene Szenarien; ein leerer Lauf schlaegt fehl. |
| Betrieb | Effizienz | Eine Planseite wird lokal in unter 300 ms ausgeliefert; die Anwendung startet ohne externen Dienst. |

## Quality scenarios

1. **Regelverstoss:** Der Planer gibt eine Personenzahl von 0 ein. Die Antwort ist HTTP 422 mit `Die Personenzahl muss mindestens 1 sein`, und der Bestand bleibt unveraendert.
2. **Distanztransparenz:** Der Planer oeffnet die Stopover-Vorschlaege fuer Bangkok und sieht Doha mit 45 Prozent und Dubai mit 48 Prozent; die Werte stammen aus der Grosskreisberechnung.
3. **Neustart:** Ein Plan wird angelegt, der Server beendet und neu gestartet; der Plan ist weiterhin sichtbar.
4. **Barrierefreiheit:** Ein E2E-Szenario prueft Titel, eine `h1`, sichtbare Labels, deutsche Sprache und reduzierte Bewegung bei beiden Viewports.
5. **Leerer Testlauf:** Ein Aufruf ohne Szenarien liefert einen Exitcode ungleich 0 und eine Ergebnisdatei mit `total: 0`.

## Zusaetzliche Szenarien (Flugbestand und Vergleich)

6. **Vergleichsfilter:** Eine Route mit Stopover-Dauer ausserhalb des Fensters erscheint nicht; der Vergleich meldet `Keine gueltige Route gefunden: Stopover-Aufenthalt ausserhalb des Fensters`.
7. **Sortierwechsel:** Bei acht Segmenten fuehrt die Preissortierung die guenstigere Route (6000 EUR), die Bewertungssortierung die Route mit 100 Prozent Nachtflug-Anteil.
8. **Preisaktualisierung:** Ein Preisupdate aendert Betrag und Snapshot-Zeitpunkt, nicht die Notiz.

## Zusaetzliche Szenarien (Routen und Buchung)

9. **Duplikatschutz:** Erneutes Speichern derselben Segmentkette erzeugt keinen zweiten Eintrag.
10. **Buchungsstatus:** Nach der ersten von vier Buchungen lautet der Status `teilweise gebucht (1 von 4)`; nach der letzten `vollstaendig gebucht (4 von 4)`; ein Reset stutzt auf 3 von 4.
11. **Verwerfen:** Eine teilgebuchte Route wird ohne Bestaetigung nicht verworfen.

## Zusaetzliche Szenarien (Kontingent und Suche)

12. **Kontingentblockade:** Bei Limit 2 und Bedarf 3 wird kein externer Aufruf gesendet; der Lauf ist blockiert und der Segmentbestand unveraendert.
13. **Anbieterfehler:** Ein fehlschlagender Anbieter laesst das manuelle Segment unveraendert und protokolliert den Lauf als fehlgeschlagen.
14. **Wochenfilter:** Berlin-Bangkok Di/Do/Sa im Fenster 01.04. bis 07.04.2027 verbraucht 3 Anfragen.

## Zusaetzliches Szenario (Verbindungsstatus)

15. **Verbindungsanzeige:** Fuer Bangkok zeigt die Stopover-Seite Doha als `verbunden`, wenn BER-DOH und DOH-BKK aktiv sind; Dubai ohne passende Segmente zeigt `keine Verbindung im Bestand`.

## Zusaetzliche Szenarien (Flugverbindungen)

16. **Listenimport:** Zwei Zeilen erzeugen zwei Verbindungen; der Bericht nennt `2 neu`.
17. **Teilfehler:** `BER-DOH` und `BER-XXX` speichern Doha und melden `Unbekannter Flughafen: XXX`.
18. **Statusquelle:** Zwei aktive Flugverbindungen markieren Doha als verbunden; eine archivierte Verbindung nicht.

## Zusaetzliche Szenarien (Flughafenverzeichnis)

19. **Import:** Drei grosse planmaessige Flughaefen werden importiert; ein mittlerer und ein geschlossener fehlen danach.
20. **Hub-Erhalt:** Eine CSV ohne Doha laesst Doha mit `hub=true` im Verzeichnis.
21. **Suche:** `Test City` liefert `Test City (TST)` und fuellt das Startortfeld.

## Zusaetzliches Szenario (Flughafenfelder)

22. **Feldpersistenz:** Ein Import mit Name, Region, Hoehe und Homepage speichert `Test International`, `DE-BE`, `123 ft` und `https://example.org/test`; die Directory-Suche zeigt Region und Link.

## Zusaetzliche Szenarien (BER-Import)

23. **BER-Import:** Doha und Dubai erscheinen als BER-Verbindungen mit Airline und Flugzeit.
24. **Mehrfachcodes:** Eine Zeile mit IST und SAW legt zwei Verbindungen an.
25. **Unbekanntes Ziel:** XXX wird gemeldet, DOH derselben Seite gespeichert.

## Zusaetzliche Szenarien (Streckennetz)

26. **Netzwerkimport:** Berlin liefert Doha und Bangkok mit Airline, 1,4/2,0 taeglichen Fluegen und Saison Sommer.
27. **Update:** Eine bestehende Berlin-Doha-Verbindung erhaelt Quelle `aerodatabox` und 1,4 taegliche Fluege.
28. **Key und Kontingent:** Ohne Key oder bei Kontingent 0 wird nichts abgerufen.

## Zusaetzliche Szenarien (Wochenmuster)

29. **14 Fenster:** Ein Import fuer Auckland fragt genau 14 FIDS-Fenster ab.
30. **Gruppierung:** AKL-DOH erscheint mit Dienstag und Freitag um 18:00 als ein Muster.
31. **Cache und Kontingent:** Ein frischer Import verbraucht 0; bei 13 Anfragen wird nichts abgerufen.

## Zusaetzliche Szenarien (Stopover-Daten)

32. **Datumspaar:** AKL-DOH Dienstag und DOH-BER Donnerstag ergeben 16.02.2027 bis 18.02.2027 mit 2 Aufenthaltstagen.
33. **Fenster:** Ein Fenster von 3 bis 4 Tagen filtert dasselbe Datumspaar aus und meldet den Grund.
34. **E2E:** Der Planer legt beide Muster per Import an und liest das Datumspaar in der Tabelle.

35. **Fehlende Muster:** Ohne aktive Muster nennt die Anwendung den Grund und zeigt keine Tabelle.
36. **Duplikate:** Zwei Muster mit demselben Datumspaar ergeben genau ein Datumspaar.
37. **Ungueltige Eingaben:** Ungueltiges Startdatum, Wochen oder Aufenthaltstage werden mit HTTP 422 und einem Hinweis abgelehnt.

## Zusaetzliche Szenarien (Verbindungssuche)

38. **Direkt:** BER-DXB wird als Direktverbindung gefunden.
39. **Ein Stopp:** BER-DXB und AKL-DXB ergeben BER -> DXB -> AKL; die zweite Teilstrecke ist `abgeleitet`.
40. **Abgeleitet direkt:** Nur AKL-DXB gespeichert, DXB -> AKL erscheint als Direktverbindung mit Kennzeichen `abgeleitet`.
41. **Ohne Stopp:** Maximal 0 Stopps zeigt keine Ein-Stopp-Verbindung.
42. **Leer:** Ohne Verbindungen nennt die Anwendung den Grund.
43. **Ungueltig:** Gleicher Start/Ziel, ungueltige Stoppzahl und unbekannter Flughafen werden mit HTTP 422 abgelehnt.

## Zusaetzliche Szenarien (Erreichbare Stopover)

44. **Halbweg abgeleitet:** BER-JFK direkt und AKL-JFK als Gegenrichtung machen JFK zu `verbunden (abgeleitet)`.
45. **Erreichbar:** BER-DXB und AKL-DXB zeigen DXB im Abschnitt `Erreichbare Stopover-Staedte`.
46. **Freigabe:** DXB wird ueber die Checkbox im Reiseplan gespeichert.
47. **E2E:** Der Planer legt Plan und Verbindungen an, waehlt DXB und sieht die Freigabe nach dem Speichern.

## Zusaetzliche Szenarien (Nur verbundene Halbweg-Vorschlaege)

48. **Ausblenden:** Nairobi erscheint nicht in der Halbweg-Tabelle, wenn keine Verbindung im Bestand liegt.
49. **Hinweis:** Die Seite nennt die Anzahl der ausgeblendeten Halbweg-Drehkreuze.
50. **Verbindung:** Doha bleibt sichtbar, wenn beide Legs als Verbindung vorliegen.

## Zusaetzliche Szenarien (Netzwerk erkunden)

51. **Suchangebot:** BER-CHC ohne Treffer zeigt `Netzwerk erweitern` und den CHC-Knopf.
52. **Import aus der Suche:** Der CHC-Import zeigt die Direktziele inklusive Sydney und den Ruecklink.
53. **Direktziel:** Die Doha-Zeile der Netzwerkseite traegt den Knopf `Netzwerk laden`.
54. **Rekursion:** Der SYD-Import von der CHC-Seite zeigt die Ziele ab SYD inklusive Melbourne.

## Zusaetzliche Szenarien (Zwei Stopps)

55. **Treffer:** BER-AMS, AMS-SIN und SIN-CHC ergeben BER -> AMS -> SIN -> CHC.
56. **Abgrenzung:** Maximal ein Stopp zeigt keine Zwei-Stopp-Tabelle.
57. **Leer:** Ohne Verbindungen mit maximal zwei Stopps nennt die Anwendung den Grund.

## Zusaetzliche Szenarien (Flugpreise)

58. **Beide Anbieter:** Fuer jedes Leg erscheinen SerpApi- und Ignav-Angebote.
59. **Summe:** Die Gesamtsumme ist die Summe der guenstigsten Leg-Angebote.
60. **Cache:** Eine identische Suche innerhalb von 12 Stunden fragt den Anbieter nicht erneut ab.
61. **Kontingent:** Ein erschoepfter Anbieter wird uebersprungen; der andere liefert weiter.
62. **Ungueltig:** Unbekannte Route, fehlendes Datum oder ungueltige Passagierzahlen werden abgelehnt.
