@givn.delta @import-route-network

Feature: Streckennetz importieren

  @givn.added
  Scenario: Frische AeroDataBox-Daten werden nicht erneut abgerufen
    Given ein AeroDataBox-Import fuer Berlin von heute existiert
    When der Betreiber das Streckennetz fuer Berlin ohne Neuabruf importiert
    Then meldet die Anwendung "Daten sind aktuell" und verbraucht keine Anfrage

  @givn.added
  Scenario: Neuabruf erzwingt die AeroDataBox-Abfrage
    Given ein AeroDataBox-Import fuer Berlin von heute existiert
    When der Betreiber das Streckennetz fuer Berlin mit Neuabruf importiert
    Then fragt die Anwendung AeroDataBox erneut ab
