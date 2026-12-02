@select-halfway-stopovers
Feature: Halbweg-Stopovers freigeben

  @e2e @select-halfway-stopovers
  Scenario: Halbweg-Stopovers fuer einen Zielkandidaten anzeigen
    Given  der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok angelegt
    And  die Verbindungen Berlin nach Doha, Doha nach Bangkok, Berlin nach Dubai und Dubai nach Bangkok existieren
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then  zeigt die Anwendung Doha mit einem Streckenanteil von 45 Prozent und Dubai mit einem Streckenanteil von 48 Prozent an
    And  zeigt die Anwendung Istanbul nicht als Halbweg-Vorschlag an
    And  zeigt die Anwendung Nairobi nicht als Halbweg-Vorschlag an
    And  kennzeichnet die Anwendung Doha als verbunden
    And  zeigt die Anwendung einen Hinweis auf nicht angebotene Halbweg-Drehkreuze

  @e2e @select-halfway-stopovers
  Scenario: Stopover-Staedte fuer Bangkok freigeben
    Given  der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und ohne freigegebene Stopovers angelegt
    And  die Verbindungen Berlin nach Doha, Doha nach Bangkok, Berlin nach Dubai und Dubai nach Bangkok existieren
    When  der Urlaubsplaner Doha und Dubai als Stopover fuer Bangkok freigibt
    Then  zeigt die Anwendung Doha und Dubai als freigegebene Stopover fuer Bangkok an

  @select-halfway-stopovers
  Scenario: Drehkreuz am unteren Korridorrand wird vorgeschlagen
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und einem Korridor ab 45 Prozent existiert
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then  enthaelt die Vorschlagsliste Doha mit einem Streckenanteil von 45 Prozent

  @select-halfway-stopovers
  Scenario: Drehkreuz knapp unterhalb des Korridors wird nicht vorgeschlagen
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und einem Korridor ab 46 Prozent existiert
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then  enthaelt die Vorschlagsliste Doha nicht

  @select-halfway-stopovers
  Scenario: Manuell ergaenzter Stopover ausserhalb des Korridors wird gekennzeichnet
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Miami existiert
    When  der Urlaubsplaner New York manuell als Stopover fuer Miami ergaenzt
    Then  enthaelt der Reiseplan New York als freigegebenen Stopover fuer Miami mit der Kennzeichnung "ausserhalb des Streckenmitte-Korridors"

  @select-halfway-stopovers
  Scenario: Hinweis bei nur einer Stopover-Stadt und gefordertem abweichendem Rueckflug
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland und der Pflicht zu einem abweichenden Rueckflug-Stopover existiert
    When  der Urlaubsplaner nur Singapur als Stopover fuer Auckland freigibt
    Then  enthaelt der Reiseplan Singapur als freigegebenen Stopover fuer Auckland
    And  meldet die Anwendung "Fuer einen abweichenden Rueckflug-Stopover sind mindestens zwei Stopover-Staedte erforderlich"

  @select-halfway-stopovers
  Scenario: Stopover-Stadt gleich Zielkandidat ablehnen
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok existiert
    When  der Urlaubsplaner Bangkok als Stopover fuer Bangkok freigeben will
    Then  lehnt die Anwendung den Stopover mit dem Hinweis "Eine Stopover-Stadt darf nicht der Zielkandidat sein" ab

  @select-halfway-stopovers
  Scenario: Freigegebenen Stopover wieder abwaehlen
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok existiert
    And  fuer Bangkok sind die Stopovers Doha und Dubai freigegeben
    When  der Urlaubsplaner Dubai fuer Bangkok abwaehlt
    Then  bleibt Doha als freigegebener Stopover fuer Bangkok
    And  ist Dubai nicht mehr als freigegebener Stopover fuer Bangkok hinterlegt

  @select-halfway-stopovers
  Scenario: Fehlende Halbweg-Drehkreuze mit naechstgelegenen Alternativen melden
    Given  das Flughafen-Verzeichnis nur Doha, Dubai und Singapur als Drehkreuze enthaelt
    And  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Miami existiert
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Miami oeffnet
    Then  meldet die Anwendung "Kein bekanntes Drehkreuz liegt im Streckenmitte-Korridor"
    And  zeigt die Anwendung Doha als naechstgelegenes Drehkreuz mit einem Umweg von 109 Prozent an

  @select-halfway-stopovers
  Scenario: Verbindungsstatus je Stopover-Vorschlag anzeigen
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und freigegebenen Stopovers Doha und Dubai existiert
    And  aktive Flugsegmente von Berlin nach Doha und von Doha nach Bangkok existieren
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then  kennzeichnet die Anwendung Doha als verbunden
    And  kennzeichnet die Anwendung Dubai als nicht verbunden

  @select-halfway-stopovers
  Scenario: Verbindungsstatus aus dem Verbindungsbestand
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Bangkok und freigegebenen Stopovers Doha und Dubai existiert
    And  die Verbindungen Berlin nach Doha und Doha nach Bangkok existieren
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet
    Then  kennzeichnet die Anwendung Doha als verbunden
    And  kennzeichnet die Anwendung Dubai als nicht verbunden

  @e2e @select-halfway-stopovers
  Scenario: Erreichbare Stopover-Stadt auswaehlen
    Given  der Urlaubsplaner hat den Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland angelegt
    And  die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When  der Urlaubsplaner die erreichbare Stopover-Stadt Dubai fuer Auckland auswaehlt
    Then  zeigt die Anwendung Dubai als freigegebene Stopover fuer Auckland an

  @select-halfway-stopovers
  Scenario: Abgeleitete Verbindung macht einen Halbweg-Vorschlag verbunden
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And  die Verbindungen Berlin nach New York und Auckland nach New York existieren
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Auckland prueft
    Then  kennzeichnet die Anwendung New York als verbunden (abgeleitet)

  @select-halfway-stopovers
  Scenario: Erreichbare Stadt ausserhalb des Korridors wird angeboten
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And  die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When  der Urlaubsplaner die Stopover-Vorschlaege fuer Auckland prueft
    Then  enthaelt die Auswahl Dubai als erreichbare Stopover-Stadt mit dem Kennzeichen "verbunden (abgeleitet)"

  @select-halfway-stopovers
  Scenario: Erreichbare Stadt wird freigegeben
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And  die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren
    When  der Urlaubsplaner Dubai als erreichbaren Stopover fuer Auckland freigibt
    Then  enthaelt der Reiseplan Dubai als freigegebenen Stopover fuer Auckland

  @select-halfway-stopovers
  Scenario: Nicht verbundene Halbweg-Vorschlaege werden nicht angeboten
    Given  ein Reiseplan "Fruehjahr 2027" ab Berlin mit dem Zielkandidaten Auckland existiert
    And  die Verbindungen Berlin nach New York und Auckland nach New York existieren
    When  der Urlaubsplaner die Stopover-Seite fuer Auckland aufruft
    Then  zeigt die Seite New York als verbundenen Halbweg-Vorschlag und nicht Nairobi
