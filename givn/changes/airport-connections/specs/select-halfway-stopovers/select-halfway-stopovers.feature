@givn.delta @select-halfway-stopovers

Feature: Halbweg-Stopovers freigeben

  @givn.added
  Scenario: Verbindungsstatus aus dem Verbindungsbestand
    Given ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und freigegebenen Stopovers Doha und Dubai existiert
    And die Verbindungen Berlin nach Doha und Doha nach Bangkok existieren
    When der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then kennzeichnet die Anwendung Doha als verbunden
    And kennzeichnet die Anwendung Dubai als nicht verbunden
