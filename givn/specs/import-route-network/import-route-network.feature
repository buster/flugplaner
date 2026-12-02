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

  @import-route-network
  Scenario: Frische AeroDataBox-Daten werden nicht erneut abgerufen
    Given  ein AeroDataBox-Import fuer Berlin von heute existiert
    When  der Betreiber das Streckennetz fuer Berlin ohne Neuabruf importiert
    Then  meldet die Anwendung "Daten sind aktuell" und verbraucht keine Anfrage

  @import-route-network
  Scenario: Neuabruf erzwingt die AeroDataBox-Abfrage
    Given  ein AeroDataBox-Import fuer Berlin von heute existiert
    When  der Betreiber das Streckennetz fuer Berlin mit Neuabruf importiert
    Then  fragt die Anwendung AeroDataBox erneut ab

  @e2e @import-route-network
  Scenario: Netzwerk aus der Verbindungssuche laden
    Given  ein Abfragekontingent von 10 Anfragen existiert
    And  der Urlaubsplaner hat von Berlin nach Christchurch ohne Treffer gesucht
    When  der Urlaubsplaner das Netzwerk von Christchurch laedt
    Then  zeigt die Anwendung Sydney als Direktziel ab Christchurch

  @e2e @import-route-network
  Scenario: Netzwerk von einem Direktziel aus erweitern
    Given  ein Abfragekontingent von 10 Anfragen existiert
    And  der Urlaubsplaner hat das Netzwerk von Christchurch geladen
    When  der Urlaubsplaner das Netzwerk von Sydney laedt
    Then  zeigt die Anwendung Melbourne als Direktziel ab Sydney

  @import-route-network
  Scenario: Verbindungssuche bietet Netzwerk-Knoepfe bei fehlenden Treffern
    When  der Urlaubsplaner Verbindungen von Berlin nach Christchurch ohne Treffer sucht
    Then  bietet die Anwendung "Netzwerk von Christchurch (CHC) laden" an

  @import-route-network
  Scenario: Netzwerkseite bietet Ladeknopf je Direktziel
    Given  die Verbindung Berlin nach Doha existiert
    When  der Betreiber die Netzwerkseite fuer Berlin aufruft
    Then  zeigt die Netzwerkseite fuer Doha den Knopf "Netzwerk laden"

  @import-route-network
  Scenario: Externer Ruecklink wird nicht uebernommen
    When  der Betreiber einen externen Ruecklink beim Netzwerkimport sendet
    Then  zeigt die Netzwerkseite keinen externen Ruecklink
