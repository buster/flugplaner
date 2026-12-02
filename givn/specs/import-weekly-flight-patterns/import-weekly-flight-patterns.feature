@import-weekly-flight-patterns
Feature: Wochenmuster importieren

  @e2e @import-weekly-flight-patterns
  Scenario: Wochenmuster fuer Auckland importieren
    Given  ein Abfragekontingent von 50 Anfragen existiert
    When  der Betreiber die Wochenmuster fuer Auckland ab dem 15.02.2027 importiert
    Then  zeigt die Anwendung das Muster Auckland nach Doha am Dienstag um 18:00

  @import-weekly-flight-patterns
  Scenario: Vierzehn Fenster werden abgefragt
    Given  ein Abfragekontingent von 50 Anfragen existiert
    When  der Betreiber die Wochenmuster fuer Auckland importiert
    Then  wurden 14 FIDS-Fenster abgefragt

  @import-weekly-flight-patterns
  Scenario: Frische Wochenmuster werden nicht erneut abgerufen
    Given  ein Wochenmuster-Import fuer Auckland von heute existiert
    When  der Betreiber die Wochenmuster fuer Auckland ohne Neuabruf importiert
    Then  meldet die Anwendung "Daten sind aktuell" und verbraucht keine Anfrage

  @import-weekly-flight-patterns
  Scenario: Weniger als vierzehn Anfragen blockieren den Import
    Given  ein Abfragekontingent von 13 Anfragen existiert
    When  der Betreiber die Wochenmuster fuer Auckland importiert
    Then  meldet die Anwendung "Abfragekontingent erschoepft" und ruft nichts ab
