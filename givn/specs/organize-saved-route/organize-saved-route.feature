@organize-saved-route
Feature: Flugrouten organisieren

  @e2e @organize-saved-route
  Scenario: Routenvergleich-Route als Flugroute speichern
    Given  ein Reiseplan mit acht Flugsegmenten fuer die Routenauswahl existiert
    When  der Urlaubsplaner die erste Route aus dem Routenvergleich speichert
    Then  zeigt die Anwendung die Flugroute ueber Doha hin und Dubai zurueck mit 6000 EUR

  @organize-saved-route
  Scenario: Dieselbe Segmentkette erzeugt kein Duplikat
    Given  eine gespeicherte Flugroute fuer den Reiseplan existiert
    When  der Urlaubsplaner dieselbe Route erneut speichert
    Then  existiert genau eine Flugroute fuer diese Segmentkette

  @organize-saved-route
  Scenario: Flugroute als Favorit mit Notiz speichern
    Given  eine gespeicherte Flugroute existiert
    When  der Urlaubsplaner die Route als Favorit markiert und die Notiz "Doha Museum" speichert
    Then  zeigt die Flugroute den Favoritenstatus und die Notiz "Doha Museum"

  @organize-saved-route
  Scenario: Teilgebuchte Route nur mit Bestaetigung verwerfen
    Given  eine teilgebuchte Flugroute existiert
    When  der Urlaubsplaner die Route ohne Bestaetigung verwirft
    Then  lehnt die Anwendung das Verwerfen mit dem Hinweis "Eine gebuchte Flugroute erfordert eine Bestaetigung" ab
