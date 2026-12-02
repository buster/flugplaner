@givn.delta @search-connections

Feature: Verbindungen suchen

  @givn.added @e2e
  Scenario: Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen
    Given die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When der Urlaubsplaner Verbindungen von Berlin nach Auckland mit maximal einem Stopp sucht
    Then zeigt die Anwendung Dubai als Stopp und kennzeichnet den zweiten Flug als "abgeleitet"

  @givn.added
  Scenario: Direktverbindung wird gefunden
    Given die Verbindung Berlin nach Dubai existiert
    When der Urlaubsplaner Verbindungen von Berlin nach Dubai mit maximal einem Stopp sucht
    Then enthaelt das Ergebnis eine Direktverbindung Berlin nach Dubai

  @givn.added
  Scenario: Abgeleitete Gegenrichtung wird gekennzeichnet
    Given die Verbindung Auckland nach Dubai existiert
    When der Urlaubsplaner Verbindungen von Dubai nach Auckland mit maximal einem Stopp sucht
    Then enthaelt das Ergebnis eine Direktverbindung Dubai nach Auckland mit dem Kennzeichen "abgeleitet"

  @givn.added
  Scenario: Ohne Stopps erscheinen keine Ein-Stopp-Verbindungen
    Given die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When der Urlaubsplaner Verbindungen von Berlin nach Auckland mit maximal null Stopps sucht
    Then enthaelt das Ergebnis keine Ein-Stopp-Verbindung

  @givn.added
  Scenario: Ohne Treffer nennt die Anwendung den Grund
    Given keine Flugverbindungen existieren
    When der Urlaubsplaner Verbindungen von Berlin nach Auckland mit maximal einem Stopp sucht
    Then meldet die Anwendung fuer die Verbindungssuche "Keine Verbindung mit maximal einem Stopp"

  @givn.added
  Scenario: Ungueltige Verbindungssuche wird abgelehnt
    Given die Verbindung Berlin nach Dubai existiert
    When der Urlaubsplaner Verbindungen mit ungueltigen Eingaben sucht
    Then lehnt die Anwendung jede Verbindungssuche mit einem Hinweis ab
