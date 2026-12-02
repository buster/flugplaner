# 11. Risks and Technical Debt

| Risiko / Schuld | Ort | Konsequenz | Umgang |
|---|---|---|---|
| Ein einziger JSON-Schreiber | `src/adapters/file-travel-plan-store.ts` | Parallele Prozesse oder mehrere Instanzen koennen sich gegenseitig ueberschreiben. | Ein Prozess pro Datenverzeichnis ist Voraussetzung; ein Datenbankwechsel ist ueber ADR-0001 als migrierbarer Schritt notiert. |
| Keine Authentifizierung | `src/web/app.ts` | Eine oeffentliche Bereitstellung wuerde Reiseplaene fuer jeden erreichbar machen. | Nur im eigenen Netz betreiben; oeffentlicher Betrieb waere ein eigener Change mit Konten und Zugriffsschutz. |
| Kuratierte Flughafendaten | `data/airports.json` | Fehlende Drehkreuze oder falsche Koordinaten verfaelschen Vorschlaege. | Schema-Validierung beim Start; Erweiterung der Datei ist ein Datenpflege-Schritt mit Testfall. |
| Playwright-Browserabhaengigkeit | `e2e/` | Ohne installierten Chromium laeuft die E2E-Ebene nicht. | Setup-Task installiert Chromium; der E2E-Befehl meldet den fehlenden Browser konkret. |
| Keine Nebenlaeufigkeitspruefung im Dateischreiben | `FileTravelPlanStore` | Zwei gleichzeitige Requests koennten trotz Promise-Kette bei Prozessneustart konkurrieren. | Fuer den Einzelnutzerbetrieb akzeptiert; bei Mehrbenutzerbedarf Datenbank und Sperre. |
| Stopover-Korridor ist eine Heuristik | `src/domain/stopover.ts` | Ein geographisch plausibler Zwischenstopp kann ausserhalb des Korridors liegen. | Manuelle Ergaenzung mit sichtbarer Kennzeichnung; der Planer entscheidet. |

| Externe Buchung ohne Preisgarantie | `saved-routes.json`, Routendetail | Der gespeicherte Snapshot kann vom tatsaechlichen Ticketpreis abweichen. | Das Routendetail zeigt Snapshot-Datum, getrennte Tickets und den tatsaechlich gezahlten Betrag getrennt; die Anwendung bucht nicht. |

| Nur lokaler Anbieter-Zwilling | `deterministic-flight-data-provider.ts` | Reale Verfuegbarkeit und Tarifvielfalt sind nicht geprueft. | Der Zwilling ist explizit als Test- und Lokaladapter deklariert; ein echter Anbieter ist ein eigener Change mit eigener Twin-Konfiguration. |
| Kontingent umgehbar durch neuen Prozess | `search-state.json` | Ein zweiter Prozess mit anderem Datenverzeichnis hat ein eigenes Kontingent. | Ein Datenverzeichnis pro Instanz; ein Mehrinstanzbetrieb braucht zentrale Kontingentfuehrung. |

| Verbindungsstatus kann veralten | `src/app/stopover-selector.ts` | `verbunden` sagt nichts ueber Datum, Preis oder reale Verfuegbarkeit. | Die Spalte ist eine Bestandsanzeige; der Routenvergleich prueft Datum und Anschluss, die automatische Suche aktualisiert den Bestand. |

| Verbindungsliste ist ein manueller Schnappschuss | `src/domain/airport-connections.ts` | Eine eingetragene Strecke kann spaeter eingestellt sein; die Liste ist keine Live-Routendatenbank. | Die Liste ist explizit als Merkhilfe deklariert; automatische Suche und Segmente liefern die aktuelle operative Sicht. |

| Import haengt von OurAirports ab | `src/app/airport-directory-importer.ts` | Ohne Netzwerk oder bei CSV-Aenderungen schlaegt der Import fehl. | Der Bericht zeigt den Fehler, der Bestand bleibt unveraendert; die 45 Fallback-Flughaefen bleiben nutzbar. |
| Grosse Trefferlisten bei kurzen Suchbegriffen | `/airports/search` | Ein einbuchstabiger Begriff kann viele Treffer liefern. | Limit 20, maximal 50; die Trefferliste ist begrenzt und scrollbar. |

| Externe Links koennen veralten | `data/airports.json`, Directory-Tabelle | Homepage und Wikipedia-Link stammen aus der CSV und werden nicht geprueft. | Die Tabelle zeigt sie nur an; eine Linkpruefung ist nicht Teil des Imports. |

| BER-Seitenstruktur kann sich aendern | `src/domain/ber-destinations.ts` | Der Parser findet keine Ziele und meldet einen Fehler; der Bestand bleibt unveraendert. | Ein Fixture-Test deckt das Tabellenformat ab; Aenderungen der Seite erfordern eine Parser-Anpassung. |

| AeroDataBox-Abdeckung und Free-Tier | `route-network-importer.ts` | Nicht jeder Flughafen hat Routendaten; der Free-Tier ist begrenzt. | Der Import meldet leere Antworten und Fehler; das Kontingent begrenzt die Kosten. |

| FIDS-Verfuegbarkeit und 14 Calls | `weekly-pattern-importer.ts` | Eine Woche kostet 14 Units; FIDS-Daten fehlen fuer manche Zeitraeume. | Cache pro Woche, Kontingent vor dem Import, Fehlerbericht; leere Wochen werden gemeldet. |

| Stopover rechnet in lokalen Kalendertagen | `src/domain/stopover-patterns.ts` | Die Aufenthaltsdauer ignoriert Zeitzonen und minutengenaue Umsteigezeiten. | Die Anzeige nennt Kalendertage und die Musterzeiten; eine minutengenaue Pruefung bleibt dem Routenvergleich und der Buchung vorbehalten. |

| Abgeleitete Richtung ist eine Annahme | `src/domain/connection-search.ts` | Eine nur in der Gegenrichtung gespeicherte Strecke wird als Rueckflug angenommen; sie kann saisonal oder operativ fehlen. | Die Anzeige kennzeichnet jede abgeleitete Teilstrecke; eine belastbare Pruefung braucht den Import der Gegenrichtung oder eine externe Abfrage. |

| Abgeleitete Stopover-Richtung bleibt eine Annahme | `src/app/stopover-selector.ts` | Eine nur in der Gegenrichtung gespeicherte Strecke macht einen Stopover auswaehlbar, obwohl der Rueckflug nicht separat belegt ist. | Der Status nennt `verbunden (abgeleitet)`; eine belastbare Pruefung braucht den Import der Gegenrichtung oder eine externe Abfrage. |

| Reale Strecke fehlt im Bestand | `src/web/pages.ts` | Ein Halbweg-Drehkreuz mit einer realen, aber nicht importierten Verbindung wird nicht angeboten. | Die Seite nennt die Anzahl der ausgeblendeten Vorschlaege; die manuelle Ergaenzung erlaubt die bewusste Aufnahme, und ein Netzwerkimport macht die Strecke sichtbar. |

| Jeder Netzwerk-Klick kostet eine Anfrage | `src/app/route-network-importer.ts` | Eine unbedachte Klickfolge kann das Monatskontingent aufbrauchen. | Die Seite nennt die Kosten vor dem Knopf, der Cache verhindert frische Doppelabrufe, und die Anwendung importiert nur auf Klick. |

| Kombinatorische Zwei-Stopp-Ergebnisse | `src/domain/connection-search.ts` | Bei dichten Netzen waechst die Zahl der Hub-Paare stark. | Die Ausgabe ist auf 100 Kandidaten begrenzt und nach Drehkreuz-Codes sortiert; die Suche bleibt rein lesend. |

| Preisanbieter aendern Antworten oder Preise | `src/adapters/serpapi-price-provider.ts`, `src/adapters/ignav-price-provider.ts` | Ein API-Update kann das Parsing brechen; Preise sind Momentaufnahmen. | Fixture-Tests, Live-Smoke-Tests, Zeitstempel je Angebot und ein sichtbarer Anbieterfehler; Preise sind unverbindlich. |
| Getrennte Legs sind kein durchgehendes Ticket | `src/app/price-search-service.ts` | Die Summe kann teurer sein als ein Multi-City-Tarif und bietet keine Anschlussgarantie. | Die Oberflaeche kennzeichnet `getrennte Buchungen`; durchgehende Multi-City-Tickets sind ein spaeterer Change. |
| API-Kontingent und Kosten | `price-state.json` | SerpApi 250/Monat, Ignav danach kostenpflichtig. | Getrennte Zaehler, Standardlimit 200 fuer Ignav, Cache und explizites `Beide`. |
