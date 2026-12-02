@import-route-network
Feature: Streckennetz importieren

  @e2e @import-route-network
  Scenario: Streckennetz fuer Berlin importieren
    Given  ein Abfragekontingent von 50 Anfragen existiert
    When  der Betreiber das Streckennetz fuer Berlin am 15.07.2027 importiert
    Then  zeigt die Anwendung die Ziele Doha und Bangkok mit Airline, taeglichen Fluegen und Saison Sommer

  @import-route-network
  Scenario: Bestehende Verbindung wird aktualisiert
    Given  ein Abfragekontingent von 50 Anfragen existiert
    And  die Verbindung Berlin nach Doha existiert
    When  der Betreiber das Streckennetz fuer Berlin am 15.07.2027 importiert
    Then  traegt die Verbindung Berlin nach Doha die Quelle aerodatabox und 1.4 taegliche Fluege

  @import-route-network
  Scenario: Fehlender API-Key blockiert den Import
    Given  kein AeroDataBox-Key konfiguriert ist
    When  der Betreiber das Streckennetz ohne Key fuer Berlin importiert
    Then  meldet die Anwendung "AERODATABOX_API_KEY ist nicht gesetzt" und ruft nichts ab

  @import-route-network
  Scenario: Erschoepftes Kontingent blockiert den Import
    Given  ein Abfragekontingent von 0 Anfragen existiert
    When  der Betreiber das Streckennetz fuer Berlin am 15.07.2027 importiert
    Then  meldet die Anwendung "Abfragekontingent erschoepft" und ruft nichts ab
