@compare-stopover-routes
Feature: Stopover-Routen vergleichen

  @e2e @compare-stopover-routes
  Scenario: Routenvergleich zwischen Familienpreis und Gesamtbewertung umschalten
    Given  ein Reiseplan mit freigegebenen Stopovers und acht Flugsegmenten existiert
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  steht die Route ueber Doha hin und Dubai zurueck an erster Stelle
    When  der Urlaubsplaner den Routenvergleich nach Gesamtbewertung sortiert
    Then  steht die Route ueber Dubai hin und Doha zurueck an erster Stelle

  @compare-stopover-routes
  Scenario: Gueltige Hin- und Rueckroute mit zwei Stopovers anzeigen
    Given  ein Reiseplan mit freigegebenen Stopovers und acht Flugsegmenten existiert
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  zeigt die Anwendung eine Route ueber Doha hin und Dubai zurueck fuer 6000 EUR

  @compare-stopover-routes
  Scenario: Gleichen Rueckflug-Stopover ausschliessen
    Given  ein Reiseplan mit freigegebenen Stopovers und nur Rueckflugsegmenten ueber Doha existiert
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  zeigt der Routenvergleich keine Route mit Doha auf Hin- und Rueckflug

  @compare-stopover-routes
  Scenario: Stopover ausserhalb des Aufenthaltsfensters ausschliessen
    Given  ein Reiseplan mit hoechstens 30 Stunden Stopover und acht Flugsegmenten existiert
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  meldet der Routenvergleich "Keine gueltige Route gefunden: Stopover-Aufenthalt ausserhalb des Fensters"

  @compare-stopover-routes
  Scenario: Zeitlich unmoegliche Verbindung ausschliessen
    Given  ein Reiseplan mit freigegebenen Stopovers und acht Flugsegmenten existiert
    And  das Anschlusssegment Doha nach Bangkok startet vor der Ankunft in Doha
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  zeigt der Routenvergleich keine Route ueber Doha auf dem Hinflug

  @compare-stopover-routes
  Scenario: Gesamtbewertung bevorzugt Nachtfluege
    Given  ein Reiseplan mit freigegebenen Stopovers und acht Flugsegmenten existiert
    When  der Urlaubsplaner den Routenvergleich nach Gesamtbewertung sortiert
    Then  zeigt die erste Route einen Nachtflug-Anteil von 100 Prozent

  @compare-stopover-routes
  Scenario: Gemischte Waehrungen ausschliessen
    Given  ein Reiseplan mit freigegebenen Stopovers und gemischten Waehrungen existiert
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  meldet der Routenvergleich "Keine gueltige Route gefunden: Waehrungen gemischt"

  @compare-stopover-routes
  Scenario: Direkte Hin- und Rueckfluege ohne Stopover anzeigen
    Given  ein Reiseplan mit freigegebenen Stopovers und direkten Fluegen existiert
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  zeigt die Anwendung eine direkte Route ohne Stopover

  @compare-stopover-routes
  Scenario: Fehlende Rueckflug-Segmente mit Hinweis melden
    Given  ein Reiseplan mit freigegebenen Stopovers und nur Hinflugsegmenten existiert
    When  der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert
    Then  meldet der Routenvergleich "Keine gueltige Route gefunden: Rueckflugsegmente fehlen"
