@search-flight-prices
Feature: Flugpreise suchen

  @e2e @search-flight-prices
  Scenario: Preise fuer eine Zwei-Stopp-Route suchen
    Given  die Verbindungen Berlin nach Amsterdam, Amsterdam nach Singapur und Singapur nach Christchurch existieren
    When  der Urlaubsplaner Preise fuer Berlin ueber Amsterdam und Singapur nach Christchurch sucht
    Then  zeigt die Anwendung Preise fuer alle drei Legs und eine Gesamtsumme

  @search-flight-prices
  Scenario: Beide Anbieter liefern Preise je Leg
    Given  eine Route mit zwei Legs existiert
    When  der Urlaubsplaner die Preise mit beiden Anbietern sucht
    Then  enthaelt jedes Leg Angebote von SerpApi und Ignav
    And  ist die Gesamtsumme die Summe der guenstigsten Leg-Angebote

  @search-flight-prices
  Scenario: Cache verhindert doppelte Anfrage
    Given  eine Route mit einem Leg existiert
    When  der Urlaubsplaner dieselbe Preissuche zweimal startet
    Then  wird der Anbieter nur einmal abgefragt

  @search-flight-prices
  Scenario: Kontingent blockiert einen Anbieter
    Given  eine Route mit einem Leg existiert
    And  das SerpApi-Kontingent ist aufgebraucht
    When  der Urlaubsplaner die Preise mit beiden Anbietern sucht
    Then  erscheinen nur Ignav-Angebote mit einem Hinweis auf SerpApi

  @search-flight-prices
  Scenario: Ungueltige Route wird abgelehnt
    When  der Urlaubsplaner eine ungueltige Preissuche startet
    Then  lehnt die Anwendung die Preissuche mit einem Hinweis ab

  @search-flight-prices
  Scenario: Anbieterantworten werden gelesen
    When  die Preisanbieter Testantworten liefern
    Then  liest die Anwendung SerpApi- und Ignav-Angebote mit Preis und Segmenten

  @search-flight-prices
  Scenario: Maximale Verbindungen je Leg werden gefiltert
    Given eine Route mit einem Leg existiert
    When der Urlaubsplaner die Preise mit maximal 0 Verbindungen je Leg sucht
    Then haben alle Angebote 0 Verbindungen im Leg
    When der Urlaubsplaner die Preise mit maximal 1 Verbindung je Leg sucht
    Then gibt es ein Angebot mit 1 Verbindung im Leg

  @search-flight-prices
  Scenario: Hin- und Rueckrichtung werden summiert
    Given eine Route mit vier Legs existiert
    When der Urlaubsplaner die Preise mit beiden Anbietern sucht
    Then enthaelt jedes Leg Angebote von SerpApi und Ignav
    And ist die Gesamtsumme die Summe der guenstigsten Leg-Angebote

  @search-flight-prices
  Scenario: Planseite verlinkt Hin- und Rueckrichtung
    Given ein Reiseplan mit drei freigegebenen Stopover-Staedten existiert
    When der Urlaubsplaner die Planseite oeffnet
    Then zeigt die Planseite sechs Preislinks mit drei Personen und vier Legs

  @search-flight-prices
  Scenario: Planseite zeigt das beste bekannte Angebot
    Given ein Reiseplan mit drei freigegebenen Stopover-Staedten existiert
    And eine zwischengespeicherte Preissuche fuer Beijing hin und Dubai zurueck existiert
    When der Urlaubsplaner die Planseite oeffnet
    Then zeigt die Planseite das beste bekannte Angebot mit Summe und Preisstand
