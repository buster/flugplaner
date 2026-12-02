@givn.delta @plan-stopover-patterns

Feature: Stopover-Daten berechnen

  @givn.added @e2e
  Scenario: Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen
    Given Wochenmuster fuer Auckland nach Doha am Dienstag und Freitag und fuer Doha nach Berlin am Donnerstag existieren
    When der Urlaubsplaner Stopover-Daten von Auckland ueber Doha nach Berlin ab dem 15.02.2027 fuer 1 bis 2 Tage berechnet
    Then zeigt die Anwendung einen Kandidaten mit Hinflug am 16.02.2027 und Rueckflug am 18.02.2027

  @givn.added
  Scenario: Zwei Muster ergeben einen Kandidaten
    Given die Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When der Urlaubsplaner die Kandidaten ab dem 15.02.2027 fuer 1 bis 2 Tage berechnet
    Then enthaelt der Kandidat den Hinflug am 16.02.2027 und den Rueckflug am 18.02.2027 mit 2 Aufenthaltstagen

  @givn.added
  Scenario: Zu enges Aufenthaltsfenster ergibt keine Kandidaten
    Given die Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When der Urlaubsplaner die Kandidaten ab dem 15.02.2027 fuer 3 bis 4 Tage berechnet
    Then meldet die Anwendung fuer den Stopover "Keine Kandidaten im Aufenthaltsfenster"

  @givn.added
  Scenario: Fehlende Muster nennen den Grund
    Given keine Wochenmuster fuer Auckland nach Doha und Doha nach Berlin existieren
    When der Urlaubsplaner die Kandidaten ab dem 15.02.2027 fuer 1 bis 2 Tage berechnet
    Then meldet die Anwendung fuer den Stopover "Keine Wochenmuster fuer Start, Drehkreuz und Ziel"

  @givn.added
  Scenario: Doppelte Datumspaare werden zusammengefasst
    Given zwei Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When der Urlaubsplaner die Kandidaten ab dem 15.02.2027 fuer 1 bis 2 Tage berechnet
    Then enthaelt die Anwendung fuer den 16.02.2027 genau einen Kandidaten

  @givn.added
  Scenario: Ungueltige Eingaben werden abgelehnt
    Given die Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren
    When der Urlaubsplaner Stopover-Daten mit ungueltigen Eingaben berechnet
    Then lehnt die Anwendung jede Stopover-Berechnung mit einem Hinweis ab
