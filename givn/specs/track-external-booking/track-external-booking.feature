@track-external-booking
Feature: Externen Buchungsstatus fortschreiben

  @e2e @track-external-booking
  Scenario: Erstes Segment als extern gebucht markieren
    Given  eine gespeicherte Flugroute mit vier offenen Segmenten existiert
    When  der Urlaubsplaner das erste Segment mit PNR QTR99A und 1045 EUR als extern gebucht markiert
    Then  zeigt die Flugroute den Status teilweise gebucht (1 von 4)

  @track-external-booking
  Scenario: Flugroute nach Buchung aller Segmente abschliessen
    Given  eine Flugroute mit drei von vier gebuchten Segmenten existiert
    When  der Urlaubsplaner das letzte offene Segment als extern gebucht markiert
    Then  zeigt die Flugroute den Status vollstaendig gebucht (4 von 4)

  @track-external-booking
  Scenario: Zuruecksetzen eines Segments stuft den Status herab
    Given  eine vollstaendig gebuchte Flugroute existiert
    When  der Urlaubsplaner das letzte Segment zuruecksetzt
    Then  zeigt die Flugroute den Status teilweise gebucht (3 von 4)

  @track-external-booking
  Scenario: Negativen gezahlten Betrag ablehnen
    Given  eine gespeicherte Flugroute mit vier offenen Segmenten existiert
    When  der Urlaubsplaner das erste Segment mit einem negativen Betrag buchen will
    Then  lehnt die Anwendung die Buchung mit dem Hinweis "Der gezahlte Betrag darf nicht negativ sein" ab
