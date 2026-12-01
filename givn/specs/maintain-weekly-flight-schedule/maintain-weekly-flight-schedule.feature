@maintain-weekly-flight-schedule
Feature: Wochenflugplaene pflegen

  @e2e @maintain-weekly-flight-schedule
  Scenario: Wochenflugplan fuer Berlin nach Doha anlegen
    When  der Urlaubsplaner einen Wochenflugplan fuer Qatar Airways von Berlin nach Doha am Dienstag, Donnerstag und Samstag um 21:40 mit Ankunft 04:55 am Folgetag anlegt
    Then  zeigt die Anwendung den Wochenflugplan Qatar Airways von Berlin nach Doha an Dienstag, Donnerstag und Samstag

  @maintain-weekly-flight-schedule
  Scenario: Wochenflugplan ohne Wochentag ablehnen
    Given  kein Wochenflugplan fuer Qatar Airways von Berlin nach Doha existiert
    When  der Urlaubsplaner einen Wochenflugplan fuer Qatar Airways von Berlin nach Doha ohne Wochentag anlegen will
    Then  lehnt die Anwendung den Wochenflugplan mit dem Hinweis "Mindestens ein Wochentag erforderlich" ab

  @maintain-weekly-flight-schedule
  Scenario: Wochenflugplan mit gleichem Start- und Zielflughafen ablehnen
    Given  kein Wochenflugplan fuer Qatar Airways von Berlin nach Berlin existiert
    When  der Urlaubsplaner einen Wochenflugplan fuer Qatar Airways von Berlin nach Berlin anlegen will
    Then  lehnt die Anwendung den Wochenflugplan mit dem Hinweis "Start- und Zielflughafen duerfen nicht gleich sein" ab

  @maintain-weekly-flight-schedule
  Scenario: Archivierten Wochenflugplan aus der aktiven Liste entfernen
    Given  ein Wochenflugplan fuer Qatar Airways von Berlin nach Doha existiert
    When  der Urlaubsplaner den Wochenflugplan archiviert
    Then  enthaelt die aktive Wochenflugplan-Liste keinen Eintrag fuer Qatar Airways von Berlin nach Doha
