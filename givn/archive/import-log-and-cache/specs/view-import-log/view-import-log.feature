@givn.delta @view-import-log

Feature: Importprotokoll anzeigen

  @givn.added @e2e
  Scenario: Importprotokoll anzeigen
    Given ein Netzwerkimport fuer Berlin durchgefuehrt wurde
    When der Betreiber das Importprotokoll oeffnet
    Then zeigt die Anwendung den Netzwerkimport fuer Berlin mit Anzahl und Zeitpunkt
