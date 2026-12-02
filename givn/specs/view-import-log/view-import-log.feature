@view-import-log
Feature: Importprotokoll anzeigen

  @e2e @view-import-log
  Scenario: Importprotokoll anzeigen
    Given  ein Netzwerkimport fuer Berlin durchgefuehrt wurde
    When  der Betreiber das Importprotokoll oeffnet
    Then  zeigt die Anwendung den Netzwerkimport fuer Berlin mit Anzahl und Zeitpunkt
