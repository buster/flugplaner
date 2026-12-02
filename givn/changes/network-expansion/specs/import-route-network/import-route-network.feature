@givn.delta @import-route-network

Feature: Netzwerk erkunden

  @givn.added @e2e
  Scenario: Netzwerk aus der Verbindungssuche laden
    Given ein Abfragekontingent von 10 Anfragen existiert
    And der Urlaubsplaner hat von Berlin nach Christchurch ohne Treffer gesucht
    When der Urlaubsplaner das Netzwerk von Christchurch laedt
    Then zeigt die Anwendung Sydney als Direktziel ab Christchurch

  @givn.added @e2e
  Scenario: Netzwerk von einem Direktziel aus erweitern
    Given ein Abfragekontingent von 10 Anfragen existiert
    And der Urlaubsplaner hat das Netzwerk von Christchurch geladen
    When der Urlaubsplaner das Netzwerk von Sydney laedt
    Then zeigt die Anwendung Melbourne als Direktziel ab Sydney

  @givn.added
  Scenario: Verbindungssuche bietet Netzwerk-Knoepfe bei fehlenden Treffern
    When der Urlaubsplaner Verbindungen von Berlin nach Christchurch ohne Treffer sucht
    Then bietet die Anwendung "Netzwerk von Christchurch (CHC) laden" an

  @givn.added
  Scenario: Netzwerkseite bietet Ladeknopf je Direktziel
    Given die Verbindung Berlin nach Doha existiert
    When der Betreiber die Netzwerkseite fuer Berlin aufruft
    Then zeigt die Netzwerkseite fuer Doha den Knopf "Netzwerk laden"

  @givn.added
  Scenario: Externer Ruecklink wird nicht uebernommen
    When der Betreiber einen externen Ruecklink beim Netzwerkimport sendet
    Then zeigt die Netzwerkseite keinen externen Ruecklink
