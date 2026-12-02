@plan-stopover-patterns
Feature: Stopover-Daten berechnen

  @e2e @plan-stopover-patterns
  Scenario: Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen
    Given  Wochenmuster fuer Auckland nach Doha am Dienstag und Freitag und fuer Doha nach Berlin am Donnerstag existieren
    When  der Urlaubsplaner Stopover-Daten von Auckland ueber Doha nach Berlin ab dem 15.02.2027 fuer 1 bis 2 Tage berechnet
    Then  zeigt die Anwendung ein Datumspaar mit Hinflug am 16.02.2027 und Weiterflug am 18.02.2027

  @plan-stopover-patterns
  Scenario: Zwei Muster ergeben ein Datumspaar
    Given  die Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When  der Urlaubsplaner die Datumspaare ab dem 15.02.2027 fuer 1 bis 2 Tage berechnet
    Then  enthaelt das Datumspaar den Hinflug am 16.02.2027 und den Weiterflug am 18.02.2027 mit 2 Aufenthaltstagen

  @plan-stopover-patterns
  Scenario: Zu enges Aufenthaltsfenster ergibt keine Datumspaare
    Given  die Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When  der Urlaubsplaner die Datumspaare ab dem 15.02.2027 fuer 3 bis 4 Tage berechnet
    Then  meldet die Anwendung fuer den Stopover "Keine Datumspaare im Aufenthaltsfenster"

  @plan-stopover-patterns
  Scenario: Fehlende Muster nennen den Grund
    Given  keine Wochenmuster fuer Auckland nach Doha und Doha nach Berlin existieren
    When  der Urlaubsplaner Stopover-Daten ohne Muster berechnet
    Then  zeigt die Anwendung den Hinweis "Keine Wochenmuster fuer Start, Drehkreuz und Ziel"

  @plan-stopover-patterns
  Scenario: Doppelte Datumspaare werden zusammengefasst
    Given  zwei Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When  der Urlaubsplaner die Datumspaare ab dem 15.02.2027 fuer 1 bis 2 Tage berechnet
    Then  enthaelt die Anwendung fuer den 16.02.2027 genau ein Datumspaar

  @plan-stopover-patterns
  Scenario: Ungueltige Eingaben werden abgelehnt
    Given  die Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When  der Urlaubsplaner Stopover-Daten mit ungueltigen Eingaben berechnet
    Then  lehnt die Anwendung jede Stopover-Berechnung mit einem Hinweis ab
