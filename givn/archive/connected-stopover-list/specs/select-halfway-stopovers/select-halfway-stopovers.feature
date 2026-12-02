@givn.delta @select-halfway-stopovers

Feature: Nur verbundene Halbweg-Vorschlaege anbieten

  @givn.modified @e2e @select-halfway-stopovers
  Scenario: Halbweg-Stopovers fuer einen Zielkandidaten anzeigen
    Given  der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok angelegt
    And  die Verbindungen Berlin nach Doha, Doha nach Bangkok, Berlin nach Dubai und Dubai nach Bangkok existieren
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then  zeigt die Anwendung Doha mit einem Streckenanteil von 45 Prozent und Dubai mit einem Streckenanteil von 48 Prozent an
    And  zeigt die Anwendung Istanbul nicht als Halbweg-Vorschlag an
    And  zeigt die Anwendung Nairobi nicht als Halbweg-Vorschlag an
    And  kennzeichnet die Anwendung Doha als verbunden
    And  zeigt die Anwendung einen Hinweis auf nicht angebotene Halbweg-Drehkreuze

  @givn.modified @e2e @select-halfway-stopovers
  Scenario: Stopover-Staedte fuer Bangkok freigeben
    Given  der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und ohne freigegebene Stopovers angelegt
    And  die Verbindungen Berlin nach Doha, Doha nach Bangkok, Berlin nach Dubai und Dubai nach Bangkok existieren
    When  der Urlaubsplaner Doha und Dubai als Stopover fuer Bangkok freigibt
    Then  zeigt die Anwendung Doha und Dubai als freigegebene Stopover fuer Bangkok an

  @givn.added
  Scenario: Nicht verbundene Halbweg-Vorschlaege werden nicht angeboten
    Given ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And die Verbindungen Berlin nach New York und Auckland nach New York existieren
    When der Urlaubsplaner die Stopover-Seite fuer Auckland aufruft
    Then zeigt die Seite New York als verbundenen Halbweg-Vorschlag und nicht Nairobi
