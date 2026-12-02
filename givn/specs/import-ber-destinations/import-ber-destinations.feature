@import-ber-destinations
Feature: BER-Zielliste importieren

  @e2e @import-ber-destinations
  Scenario: BER-Zielliste importieren
    When  der Betreiber die BER-Zielliste importiert
    Then  zeigt die Anwendung die Verbindungen Berlin nach Doha und Berlin nach Dubai mit Airline und Flugzeit

  @import-ber-destinations
  Scenario: Mehrere Flughaefencodes je Zeile anlegen
    When  der Betreiber eine BER-Zeile mit den Codes IST und SAW importiert
    Then  existieren die Verbindungen Berlin nach Istanbul und Berlin nach Sabiha

  @import-ber-destinations
  Scenario: Unbekanntes Ziel melden und ueberspringen
    When  der Betreiber eine BER-Zeile mit einem unbekannten Ziel importiert
    Then  meldet die Anwendung das unbekannte Ziel und speichert die bekannten Ziele
