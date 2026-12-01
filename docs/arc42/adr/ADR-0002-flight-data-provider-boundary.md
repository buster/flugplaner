---
status: accepted
date: 2026-12-01
decision-makers: Projekt-Eigentuemer (Selbstbetreiber)
consulted: keine
informed: keine
---

# Flugdaten-Anbieter hinter Component interface mit lokalem Zwilling

## Context and Problem Statement

Die automatische Suche braucht externe Flugdaten. Ein direkter Vendor-SDK-Aufruf wuerde die Domaene an einen Anbieter binden und Tests von Netzwerk und Kontingenten abhaengig machen. Die Entscheidung bestimmt, wie ein spaeterer echter Anbieter integriert wird.

## Decision Drivers

- Keine Netzwerkabhaengigkeit in Tests und lokalem Betrieb
- Austausch des Anbieters ohne Domaenenänderung
- Nachvollziehbare Herkunft und Fehlerbehandlung

## Considered Options

- Component interface `FlightDataProvider` mit deterministischem In-Process-Zwilling
- Lokaler HTTP-Zwillingsdienst im Compose-Netz
- Direkter Vendor-SDK-Aufruf in der Domaene

## Decision Outcome

Chosen option: "Component interface mit deterministischem In-Process-Zwilling", because es die Domaene testbar haelt und den Anbieterwechsel auf einen Adapter begrenzt.

### Consequences

- Good, because Tests deterministisch und offline laufen.
- Good, because Herkunft und Fehlerbehandlung im Service liegen, nicht im Vendor-Code.
- Bad, because reale Latenz, Rate-Limits und Tarifvielfalt nicht abgebildet werden; ein echter Anbieter braucht einen eigenen Change mit eigener Twin-Konfiguration.

### Confirmation

Die Such-Szenarien decken Erfolg, Blockade und Anbieterfehler ab; der Review-Check liest `grep -n "FlightDataProvider" src/app/flight-search-service.ts`. Ein spaeterer HTTP-Adapter ersetzt nur `DeterministicFlightDataProvider`.

## Pros and Cons of the Options

### Component interface mit In-Process-Zwilling

- Good, because keine Netzwerkabhaengigkeit und volle Determinismus.
- Neutral, because der Zwilling nicht die reale API abbildet.
- Bad, because reale Integration bleibt offen.

### Lokaler HTTP-Zwillingsdienst

- Good, because naeher an der realen Netzwerkgrenze.
- Bad, because zusaetzlicher Dienst, Port und Teststart fuer denselben Nutzen.

### Direkter Vendor-SDK-Aufruf

- Good, because keine Zwischenschicht.
- Bad, because Domaene, Tests und Kontingent an einen Anbieter gebunden sind.

## More Information

Verwandt: `docs/arc42/05-building-block-view.md` (Komponenten) und `givn/changes/automated-flight-search-with-quota/design.md` (Suchalgorithmus).
