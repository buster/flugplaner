@givn.delta @search-flight-segments

Feature: Flugsegmente automatisch suchen

  @givn.added @e2e
  Scenario: Flugsegmente fuer Berlin nach Bangkok automatisch suchen
    Given ein Reiseplan mit Zielkandidat Bangkok und ein Abfragekontingent von 50 Anfragen existiert
    When der Urlaubsplaner fuer Berlin nach Bangkok vom 01.04.2027 bis 03.04.2027 ohne Wochenfilter sucht
    Then zeigt die Anwendung drei uebernommene Flugsegmente und drei verbrauchte Anfragen

  @givn.added
  Scenario: Suche bei erschoepftem Kontingent blockieren
    Given ein Reiseplan mit Zielkandidat Bangkok existiert
    And ein Abfragekontingent von 2 Anfragen existiert
    When der Urlaubsplaner fuer Berlin nach Bangkok vom 01.04.2027 bis 03.04.2027 sucht
    Then meldet die Anwendung "Abfragekontingent erschoepft" und sendet keine externe Anfrage

  @givn.added
  Scenario: Anbieterfehler bewahrt bestehende Segmente
    Given ein manuelles Flugsegment und ein fehlschlagender Anbieter existieren
    When der Urlaubsplaner eine automatische Suche startet
    Then bleibt das manuelle Flugsegment erhalten und der Suchlauf ist als fehlgeschlagen protokolliert

  @givn.added
  Scenario: Wochenfilter reduziert die Anfragen
    Given ein Reiseplan mit Zielkandidat Bangkok existiert
    And ein Wochenflugplan Berlin nach Bangkok an Dienstag, Donnerstag und Samstag und ein Abfragekontingent von 10 Anfragen existieren
    When der Urlaubsplaner fuer Berlin nach Bangkok vom 01.04.2027 bis 07.04.2027 mit Wochenfilter sucht
    Then zeigt die Anwendung drei verbrauchte Anfragen

  @givn.added
  Scenario: Automatisch uebernommene Segmente tragen Herkunft und Preis-Snapshot
    Given ein Reiseplan mit Zielkandidat Bangkok existiert
    And ein Abfragekontingent von 10 Anfragen existiert
    When der Urlaubsplaner fuer Berlin nach Bangkok vom 01.04.2027 bis 02.04.2027 sucht
    Then tragen die uebernommenen Flugsegmente die Herkunft extern und einen Preis-Snapshot
