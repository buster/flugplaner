@givn.delta @configure-query-quota

Feature: Abfragekontingent festlegen

  @givn.added @e2e
  Scenario: Abfragekontingent auf 50 Anfragen pro Monat setzen
    When der Betreiber das Abfragekontingent auf 50 Anfragen pro Monat setzt
    Then zeigt die Anwendung ein Abfragekontingent von 50 Anfragen pro Monat mit 0 verbrauchten Anfragen

  @givn.added
  Scenario: Negatives Abfragekontingent ablehnen
    Given ein Abfragekontingent von 50 Anfragen pro Monat existiert
    When der Betreiber ein Abfragekontingent von -5 Anfragen setzen will
    Then lehnt die Anwendung das Kontingent mit dem Hinweis "Das Abfragekontingent darf nicht negativ sein" ab
