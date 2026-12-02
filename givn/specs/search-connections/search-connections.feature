@search-connections
Feature: Verbindungen suchen

  @e2e @search-connections
  Scenario: Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen
    Given  die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When  der Urlaubsplaner Verbindungen von Berlin nach Auckland mit maximal einem Stopp sucht
    Then  zeigt die Anwendung Dubai als Stopp und kennzeichnet den zweiten Flug als "abgeleitet"

  @search-connections
  Scenario: Direktverbindung wird gefunden
    Given  die Verbindung Berlin nach Dubai existiert
    When  der Urlaubsplaner Verbindungen von Berlin nach Dubai mit maximal einem Stopp sucht
    Then  enthaelt das Ergebnis eine Direktverbindung Berlin nach Dubai

  @search-connections
  Scenario: Abgeleitete Gegenrichtung wird gekennzeichnet
    Given  die Verbindung Auckland nach Dubai existiert
    When  der Urlaubsplaner Verbindungen von Dubai nach Auckland mit maximal einem Stopp sucht
    Then  enthaelt das Ergebnis eine Direktverbindung Dubai nach Auckland mit dem Kennzeichen "abgeleitet"

  @search-connections
  Scenario: Ohne Stopps erscheinen keine Ein-Stopp-Verbindungen
    Given  die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When  der Urlaubsplaner Verbindungen von Berlin nach Auckland mit maximal null Stopps sucht
    Then  enthaelt das Ergebnis keine Ein-Stopp-Verbindung

  @search-connections
  Scenario: Ohne Treffer nennt die Anwendung den Grund
    Given  keine Flugverbindungen existieren
    When  der Urlaubsplaner Verbindungen von Berlin nach Auckland mit maximal einem Stopp sucht
    Then  meldet die Anwendung fuer die Verbindungssuche "Keine Verbindung mit maximal einem Stopp"

  @search-connections
  Scenario: Ungueltige Verbindungssuche wird abgelehnt
    Given  die Verbindung Berlin nach Dubai existiert
    When  der Urlaubsplaner Verbindungen mit ungueltigen Eingaben sucht
    Then  lehnt die Anwendung jede Verbindungssuche mit einem Hinweis ab

  @search-connections
  Scenario: Zwei Stopps ergeben eine Verbindung
    Given  die Verbindungen Berlin nach Amsterdam, Amsterdam nach Singapur und Singapur nach Christchurch existieren
    When  der Urlaubsplaner Verbindungen von Berlin nach Christchurch mit maximal zwei Stopps sucht
    Then  enthaelt das Ergebnis eine Verbindung ueber Amsterdam und Singapur

  @search-connections
  Scenario: Maximal ein Stopp zeigt keine Zwei-Stopp-Verbindung
    Given  die Verbindungen Berlin nach Amsterdam, Amsterdam nach Singapur und Singapur nach Christchurch existieren
    When  der Urlaubsplaner Verbindungen von Berlin nach Christchurch mit maximal einem Stopp sucht
    Then  enthaelt das Ergebnis keine Zwei-Stopp-Verbindung

  @search-connections
  Scenario: Ohne Treffer mit zwei Stopps nennt die Anwendung den Grund
    When  der Urlaubsplaner Verbindungen von Berlin nach Christchurch mit maximal zwei Stopps sucht
    Then  meldet die Anwendung fuer die Verbindungssuche "Keine Verbindung mit maximal zwei Stopps"
