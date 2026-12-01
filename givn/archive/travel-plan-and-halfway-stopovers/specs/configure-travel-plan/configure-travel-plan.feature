@givn.delta @configure-travel-plan

Feature: Familien-Reiseplan festlegen

  @givn.added @e2e
  Scenario: Familien-Reiseplan anlegen
    When der Urlaubsplaner einen neuen Reiseplan "Fruehjahr 2027" ab Berlin fuer 4 Personen vom 20.03.2027 bis 25.04.2027 mit den Zielkandidaten Miami, Bangkok und Auckland anlegt
    Then zeigt die Anwendung den Reiseplan "Fruehjahr 2027" mit Startort Berlin, 4 Personen und den Zielkandidaten Miami, Bangkok und Auckland

  @givn.added @e2e
  Scenario: Reiseplan-Kriterien aendern
    Given der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" mit Rueckkehr bis 25.04.2027 angelegt
    When der Urlaubsplaner das Rueckkehrdatum des Reiseplans auf 02.05.2027 aendert
    Then zeigt die Anwendung den Reiseplan "Fruehjahr 2027" mit Rueckkehr bis 02.05.2027

  @givn.added
  Scenario: Reiseplan mit Enddatum vor Startdatum ablehnen
    Given kein Reiseplan mit dem Namen "Ungueltiger Zeitraum" existiert
    When der Urlaubsplaner einen Reiseplan "Ungueltiger Zeitraum" mit Startdatum 25.04.2027 und Enddatum 20.03.2027 anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Das Enddatum liegt vor dem Startdatum" ab
    And existiert kein Reiseplan mit dem Namen "Ungueltiger Zeitraum"

  @givn.added
  Scenario: Reiseplan ohne Familien-Personenzahl ablehnen
    Given kein Reiseplan mit dem Namen "Familie ohne Personen" existiert
    When der Urlaubsplaner einen Reiseplan "Familie ohne Personen" mit 0 Personen anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Die Personenzahl muss mindestens 1 sein" ab
    And existiert kein Reiseplan mit dem Namen "Familie ohne Personen"

  @givn.added
  Scenario: Zielkandidat am Startort ablehnen
    Given kein Reiseplan mit dem Namen "Ziel gleich Start" existiert
    When der Urlaubsplaner einen Reiseplan "Ziel gleich Start" ab Berlin mit dem Zielkandidaten Berlin anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Ein Zielkandidat darf nicht der Startort sein" ab
    And existiert kein Reiseplan mit dem Namen "Ziel gleich Start"

  @givn.added
  Scenario: Startort ausserhalb des Flughafen-Verzeichnisses ablehnen
    Given kein Reiseplan mit dem Namen "Unbekannter Startort" existiert
    When der Urlaubsplaner einen Reiseplan "Unbekannter Startort" ab dem Flughafen XYZ anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Unbekannter Flughafen: XYZ (Startort)" ab
    And existiert kein Reiseplan mit dem Namen "Unbekannter Startort"

  @givn.added
  Scenario: Reiseplan ohne Namen ablehnen
    Given kein Reiseplan mit dem Namen "Ohne Namen" existiert
    When der Urlaubsplaner einen Reiseplan ohne Namen anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Der Name des Reiseplans darf nicht leer sein" ab
    And existiert kein Reiseplan mit dem Namen "Ohne Namen"

  @givn.added
  Scenario: Reiseplan ohne Zielkandidaten ablehnen
    Given kein Reiseplan mit dem Namen "Ohne Ziele" existiert
    When der Urlaubsplaner einen Reiseplan "Ohne Ziele" ohne Zielkandidaten anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Bitte mindestens einen Zielkandidaten waehlen" ab
    And existiert kein Reiseplan mit dem Namen "Ohne Ziele"

  @givn.added
  Scenario: Mindest-Reisedauer ueber Hoechst-Reisedauer ablehnen
    Given kein Reiseplan mit dem Namen "Falsche Reisedauer" existiert
    When der Urlaubsplaner einen Reiseplan "Falsche Reisedauer" mit Mindest-Reisedauer 30 und Hoechst-Reisedauer 14 Tagen anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Die Mindest-Reisedauer darf die Hoechst-Reisedauer nicht ueberschreiten" ab
    And existiert kein Reiseplan mit dem Namen "Falsche Reisedauer"

  @givn.added
  Scenario: Unmoegliches Startdatum ablehnen
    Given kein Reiseplan mit dem Namen "Unmoegliches Datum" existiert
    When der Urlaubsplaner einen Reiseplan "Unmoegliches Datum" mit Startdatum 31.02.2027 und Enddatum 25.04.2027 anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Ungueltiges Datum: Frueheste Hinreise" ab
    And existiert kein Reiseplan mit dem Namen "Unmoegliches Datum"

  @givn.added
  Scenario: Reiseplan mit bereits vergebenem Namen ablehnen
    Given ein Reiseplan "Fruehjahr 2027" existiert
    When der Urlaubsplaner einen zweiten Reiseplan "Fruehjahr 2027" anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Ein Reiseplan mit diesem Namen existiert bereits" ab
    And existiert genau ein Reiseplan mit dem Namen "Fruehjahr 2027"

  @givn.added
  Scenario: Stopover-Aufenthalt mit Minimum ueber Maximum ablehnen
    Given kein Reiseplan mit dem Namen "Falsche Stopover-Dauer" existiert
    When der Urlaubsplaner einen Reiseplan "Falsche Stopover-Dauer" mit einem Stopover-Aufenthalt von 72 bis 24 Stunden anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Der minimale Stopover-Aufenthalt darf den maximalen nicht ueberschreiten" ab
    And existiert kein Reiseplan mit dem Namen "Falsche Stopover-Dauer"

  @givn.added
  Scenario: Streckenmitte-Korridor ausserhalb von 0 bis 100 Prozent ablehnen
    Given kein Reiseplan mit dem Namen "Falscher Korridor" existiert
    When der Urlaubsplaner einen Reiseplan "Falscher Korridor" mit einem Streckenmitte-Korridor von 80 bis 70 Prozent anlegen will
    Then lehnt die Anwendung den Reiseplan mit dem Hinweis "Der Streckenmitte-Korridor muss zwischen 0 und 100 Prozent liegen und die Untergrenze darf die Obergrenze nicht ueberschreiten" ab
    And existiert kein Reiseplan mit dem Namen "Falscher Korridor"

  @givn.added
  Scenario: Zielkandidat entfernen bereinigt dessen Stopover-Freigaben
    Given ein Reiseplan "Fruehjahr 2027" mit den Zielkandidaten Miami und Bangkok existiert
    And fuer Miami sind die Stopovers Ponta Delgada und New York freigegeben
    When der Urlaubsplaner den Zielkandidaten Miami entfernt
    Then enthaelt der Reiseplan nur noch den Zielkandidaten Bangkok
    And enthaelt der Reiseplan keine Stopover-Freigaben fuer Miami
