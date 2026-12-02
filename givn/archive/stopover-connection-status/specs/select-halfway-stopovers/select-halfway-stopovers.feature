@givn.delta @select-halfway-stopovers

Feature: Halbweg-Stopovers freigeben

  @givn.added
  Scenario: Verbindungsstatus je Stopover-Vorschlag anzeigen
    Given ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und freigegebenen Stopovers Doha und Dubai existiert
    And aktive Flugsegmente von Berlin nach Doha und von Doha nach Bangkok existieren
    When der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then kennzeichnet die Anwendung Doha als verbunden
    And kennzeichnet die Anwendung Dubai als nicht verbunden

  @givn.modified @e2e
  Scenario: Halbweg-Stopovers fuer einen Zielkandidaten anzeigen
    Given der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok angelegt
    When der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then zeigt die Anwendung Doha mit einem Streckenanteil von 45 Prozent und Dubai mit einem Streckenanteil von 48 Prozent an
    And zeigt die Anwendung Istanbul nicht als Halbweg-Vorschlag an
    And zeigt die Anwendung fuer Doha keine Verbindung im Bestand an
