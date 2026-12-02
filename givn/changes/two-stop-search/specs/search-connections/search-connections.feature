@givn.delta @search-connections

Feature: Zwei Stopps suchen

  @givn.added
  Scenario: Zwei Stopps ergeben eine Verbindung
    Given die Verbindungen Berlin nach Amsterdam, Amsterdam nach Singapur und Singapur nach Christchurch existieren
    When der Urlaubsplaner Verbindungen von Berlin nach Christchurch mit maximal zwei Stopps sucht
    Then enthaelt das Ergebnis eine Verbindung ueber Amsterdam und Singapur

  @givn.added
  Scenario: Maximal ein Stopp zeigt keine Zwei-Stopp-Verbindung
    Given die Verbindungen Berlin nach Amsterdam, Amsterdam nach Singapur und Singapur nach Christchurch existieren
    When der Urlaubsplaner Verbindungen von Berlin nach Christchurch mit maximal einem Stopp sucht
    Then enthaelt das Ergebnis keine Zwei-Stopp-Verbindung

  @givn.added
  Scenario: Ohne Treffer mit zwei Stopps nennt die Anwendung den Grund
    When der Urlaubsplaner Verbindungen von Berlin nach Christchurch mit maximal zwei Stopps sucht
    Then meldet die Anwendung fuer die Verbindungssuche "Keine Verbindung mit maximal zwei Stopps"
