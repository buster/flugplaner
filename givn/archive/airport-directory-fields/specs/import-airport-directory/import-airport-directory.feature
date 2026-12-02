@givn.delta @import-airport-directory

Feature: Flughafenliste importieren

  @givn.added
  Scenario: Import speichert Name, Region und Links
    When die Anwendung eine CSV mit Name, Region, Hoehe und Links importiert
    Then traegt der Flughafen Test City den Namen "Test International", die Region "DE-BE" und den Link "https://example.org/test"

  @givn.modified @e2e
  Scenario: Flughafenliste importieren und durchsuchen
    When der Betreiber den Flughafenimport startet
    Then meldet die Anwendung drei importierte Flughaefen
    And findet die serverseitige Suche nach "Test City" den Flughafen Test City (TST)
    And zeigt die Flughafensuche Region "DE-BE" und den Link "https://example.org/test" fuer Test City
