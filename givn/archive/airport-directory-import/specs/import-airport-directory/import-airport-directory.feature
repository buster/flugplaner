@givn.delta @import-airport-directory

Feature: Flughafenliste importieren

  @givn.added @e2e
  Scenario: Flughafenliste importieren und durchsuchen
    When der Betreiber den Flughafenimport startet
    Then meldet die Anwendung drei importierte Flughaefen
    And findet die serverseitige Suche nach "Test City" den Flughafen Test City (TST)

  @givn.added
  Scenario: Importfilter nimmt nur grosse planmaessige Flughaefen
    When die Anwendung die CSV mit einem grossen, einem mittleren und einem geschlossenen Flughafen importiert
    Then enthaelt das Verzeichnis nur den grossen planmaessigen Flughafen

  @givn.added
  Scenario: Bestehende Hubs bleiben beim Import erhalten
    When die Anwendung eine CSV ohne den bisherigen Hub Doha importiert
    Then bleibt Doha ein Hub im Verzeichnis
