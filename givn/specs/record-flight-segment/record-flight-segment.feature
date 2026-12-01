@record-flight-segment
Feature: Flugsegmente manuell pflegen

  @e2e @record-flight-segment
  Scenario: Manuelles Flugsegment fuer Berlin nach Doha erfassen
    When  der Urlaubsplaner ein Flugsegment fuer Qatar Airways QR82 von Berlin nach Doha am 06.04.2027 um 21:40 mit Ankunft am 07.04.2027 um 04:55 fuer 430 EUR pro Person anlegt
    Then  zeigt die Anwendung das Flugsegment Qatar Airways QR82 von Berlin nach Doha mit einem Preis von 430 EUR pro Person

  @record-flight-segment
  Scenario: Flugsegment mit Ankunft vor Abflug ablehnen
    Given  kein Flugsegment fuer Qatar Airways QR99 von Berlin nach Doha existiert
    When  der Urlaubsplaner ein Flugsegment fuer Qatar Airways QR99 von Berlin nach Doha am 06.04.2027 um 21:40 mit Ankunft am 06.04.2027 um 18:00 anlegen will
    Then  lehnt die Anwendung das Flugsegment mit dem Hinweis "Die Ankunft muss nach dem Abflug liegen" ab

  @record-flight-segment
  Scenario: Flugsegment mit negativem Preis ablehnen
    Given  kein Flugsegment fuer Qatar Airways QR98 von Berlin nach Doha existiert
    When  der Urlaubsplaner ein Flugsegment fuer Qatar Airways QR98 von Berlin nach Doha mit einem Preis von -10 EUR anlegen will
    Then  lehnt die Anwendung das Flugsegment mit dem Hinweis "Der Preis darf nicht negativ sein" ab

  @record-flight-segment
  Scenario: Preisaenderung erhaelt die Notiz
    Given  ein Flugsegment fuer Qatar Airways QR82 von Berlin nach Doha mit der Notiz "Gepaeck inklusive" existiert
    When  der Urlaubsplaner den Preis des Flugsegments auf 395 EUR pro Person aendert
    Then  zeigt das Flugsegment den Preis 395 EUR pro Person und die Notiz "Gepaeck inklusive"

  @record-flight-segment
  Scenario: Archiviertes Flugsegment fehlt im Routenvergleich
    Given  ein Reiseplan mit freigegebenen Stopovers und Flugsegmenten existiert
    When  der Urlaubsplaner das Hinflugsegment Berlin nach Doha archiviert
    Then  enthaelt der Routenvergleich keine Route ueber den Hinflug Berlin nach Doha
