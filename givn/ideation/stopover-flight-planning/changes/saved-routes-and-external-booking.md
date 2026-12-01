# Change seed: saved-routes-and-external-booking

Status: ready

- Use-case IDs: `organize-saved-route`, `track-external-booking`
- Topic: `stopover-flight-planning`
- Personas: `travel-planner--stopover-optimizer`, `external-provider--flight-api-and-airline`
- Suggested start: 3 (depends on `manual-flight-inventory-and-route-comparison`; independent of `automated-flight-search-with-quota`)
- Handoff: published 2026-12-01 (confirmed by user)

## Accepted decisions

### Externe Buchung ohne Zahlungsabwicklung mit segmentweisem Buchungsstatus (`Q3`)

- Context: Mehrstopp-Routen mit abweichendem Rueckflug-Stopover werden haeufig als mehrere getrennte Einzeltickets bei verschiedenen Airlines gekauft; Direktbuchung und Zahlung liegen laut bestaetigtem Frame ausserhalb des Scopes.
- Options:
  1. **Planung und Buchungsuebersicht mit externer Buchung** - Gespeicherte `Flugroute`n halten Buchungslinks, Self-Transfer-Hinweis, `Preis-Snapshot`-Alter sowie je Segment PNR, gezahlten Preis und Status bis `vollstaendig gebucht` fest.
     In practice: Hin-Segmente bei Qatar Airways gebucht (2/4 bezahlt), Rueck-Segmente noch offen mit aktuellem `Preis-Snapshot`, anschliessend vollstaendig abgeschlossen (4/4).
     Gain: Keine Zahlungs- oder Ticket-Haftung, volle Kontrolle beim schrittweisen Buchen getrennter Tickets.
     Cost: Der Kauf selbst erfolgt extern auf der jeweiligen Airline- oder Portalseite.
  2. **Direkte Buchung ueber die Anwendung** - Ticketkauf und Zahlung innerhalb der Webseite.
     In practice: Integrierter Checkout.
     Gain: Durchgehender Kauf in einer Oberflaeche.
     Cost: Hohe rechtliche, finanzielle und vertragliche Anforderungen; laut Frame ausgeschlossen.
- Chosen: **Planung und Buchungsuebersicht mit externer Buchung** because der bestaetigte Frame Direktbuchung ausschliesst und getrennte Einzeltickets sauber abgebildet werden muessen. Rejected: **Direkte Buchung** wegen Scope-Ausschluss und Haftung.

## Open questions

None. All framing and behavioral questions for this seed are closed.
