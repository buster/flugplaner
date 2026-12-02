@givn.delta @maintain-airport-connections

Feature: Flugverbindungen erfassen

  @givn.added @e2e
  Scenario: Flugverbindungen als Liste eingeben
    When der Urlaubsplaner die Verbindungen "BER-DOH; Qatar Airways" und "DOH-BKK" speichert
    Then zeigt die Anwendung die Verbindungen Berlin nach Doha und Doha nach Bangkok

  @givn.added
  Scenario: Unbekannten Flughafen in einer Verbindung melden
    When der Urlaubsplaner die Verbindungen "BER-DOH" und "BER-XXX" speichert
    Then meldet die Anwendung fuer "XXX" einen unbekannten Flughafen
    And zeigt die Anwendung die Verbindung Berlin nach Doha

  @givn.added
  Scenario: Doppelte Verbindung nicht erneut anlegen
    Given die Verbindung Berlin nach Doha existiert
    When der Urlaubsplaner die Verbindung "BER-DOH" erneut speichert
    Then existiert genau eine Verbindung Berlin nach Doha

  @givn.added
  Scenario: Archivierte Verbindung zaehlt nicht fuer den Verbindungsstatus
    Given ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und freigegebenen Stopovers Doha und Dubai existiert
    And die Verbindung Berlin nach Doha existiert und ist archiviert
    When der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then kennzeichnet die Anwendung Doha als nicht verbunden
