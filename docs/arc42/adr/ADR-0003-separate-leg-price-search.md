# ADR-0003: Getrennte Leg-Preise vor durchgehenden Multi-City-Tickets

- Status: accepted
- Datum: 2026-12-02
- Kontext: Preissuche fuer Routen mit bis zu drei Legs und zwei Anbietern

## Kontext

SerpApi Google Flights kann Multi-City-Suchen, liefert die Legs aber ueber `departure_token` in Folgeanfragen. Ignav `fares/search` unterstuetzt ein oder zwei geordnete Legs. Beide Anbieter koennen One-Way-Suchen fuer einzelne Legs. Ein durchgehendes Ticket fuer drei Legs waere mit SerpApi nur ueber mehrere Anfragen und mit Ignav gar nicht in einem Request moeglich.

## Entscheidung

Die erste Preissuche fragt jedes Leg einzeln als One-Way ab. Die angezeigte Gesamtsumme ist die Summe der guenstigsten Leg-Angebote und wird sichtbar als `getrennte Buchungen` gekennzeichnet. SerpApi und Ignav werden beide ueber dasselbe `FlightPriceProvider`-Interface unterstuetzt.

## Konsequenzen

- Beide Anbieter sind fuer Direkt-, Ein-Stopp- und Zwei-Stopp-Routen nutzbar.
- Cache und Kontingent arbeiten pro Leg und Anbieter.
- Die Summe ist keine durchgehende Buchung und bietet keine Anschlussgarantie.
- Durchgehende Multi-City-Tickets mit `departure_token` bleiben ein spaeterer Change.

## Alternativen

- **SerpApi Multi-City mit Folgeanfragen:** ein Ticket, aber mehrere Calls pro Kandidat und Ignav faellt fuer drei Legs aus.
- **Ignav Zwei-Leg-Suche plus separates drittes Leg:** kein einzelnes Ticket und uneinheitliche Abdeckung.
- **Nur ein Anbieter:** weniger Vergleich, aber geringere Komplexitaet.
