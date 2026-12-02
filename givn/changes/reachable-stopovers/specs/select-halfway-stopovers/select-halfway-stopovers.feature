@givn.delta @select-halfway-stopovers

Feature: Erreichbare Stopover-Staedte auswaehlen

  @givn.added @e2e
  Scenario: Erreichbare Stopover-Stadt auswaehlen
    Given der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland angelegt
    And die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When der Urlaubsplaner die erreichbare Stopover-Stadt Dubai fuer Auckland auswaehlt
    Then zeigt die Anwendung Dubai als freigegebene Stopover fuer Auckland an

  @givn.added
  Scenario: Abgeleitete Verbindung macht einen Halbweg-Vorschlag verbunden
    Given ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And die Verbindungen Berlin nach New York und Auckland nach New York existieren
    When der Urlaubsplaner die Stopover-Vorschlaege fuer Auckland prueft
    Then kennzeichnet die Anwendung New York als verbunden (abgeleitet)

  @givn.added
  Scenario: Erreichbare Stadt ausserhalb des Korridors wird angeboten
    Given ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When der Urlaubsplaner die Stopover-Vorschlaege fuer Auckland prueft
    Then enthaelt die Auswahl Dubai als erreichbare Stopover-Stadt mit dem Kennzeichen "verbunden (abgeleitet)"

  @givn.added
  Scenario: Erreichbare Stadt wird freigegeben
    Given ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When der Urlaubsplaner Dubai als erreichbaren Stopover fuer Auckland freigibt
    Then enthaelt der Reiseplan Dubai als freigegebenen Stopover fuer Auckland
