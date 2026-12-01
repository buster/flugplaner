# Frame: Stopover Flight Planning

Status: confirmed 2026-12-01 (user)

## Research protocol

Inspected on 2026-12-01:

- `givn status`: SCM is `git`; no active changes exist.
- `givn spec tree`: empty; no permanent use cases or `.feature` specifications exist under `givn/specs/`.
- `docs/domain-model.md` and `docs/glossary.md`: scaffold templates only; no established domain terms or structural model.
- `docs/arc42/01-introduction-and-goals.md`, `02-architecture-constraints.md`, `03-context-and-scope.md`: empty templates.
- `README.md`: scaffold with 7 open `givn readme check` placeholders.
- `givn/personas/` and `givn/ideation/`: empty; no existing personas or sibling topics to reuse.

Summary: greenfield project. No permanent specs, no domain model, no personas, and no application code exist yet.

## Problem statement

Wer komplexe Fernreisen mit mehrtaegigen Zwischenstopps (Stopovers), unterschiedlichem Hin- und Rueckflug-Routing, Nachtflug-Praeferenz und flexiblen Zielregionen plant, muss Airlines, Flugtage, Teilstrecken, Aufenthaltsdauern und Preise manuell aus verschiedenen Quellen zusammentragen und vergleichen, weil uebliche Flugsuchmaschinen solche mehrteiligen Muster nicht zusammenhaengend suchen und organisieren.

## Vision

Die Webanwendung ermoeglicht es Urlaubsplanern, Suchkriterien fuer komplexe Mehrstopp-Flugrouten festzuhalten, passende Teilfluege systematisch zu sammeln oder automatisch zu suchen, zu vollstaendigen Hin- und Rueckflug-Routen zu kombinieren und die guenstigsten sowie passendsten Optionen uebersichtlich zu vergleichen.

## Scope (draft)

### In scope

- **Reisekriterien definieren:** Startort (z. B. Berlin), flexibler Reisezeitraum (z. B. naechstes Fruehjahr), Zielkandidaten oder Klimaregion (z. B. Florida, Thailand, Neuseeland), maximale Stopp-Anzahl (z. B. 1 Stopp pro Richtung), Stopover-Position (etwa halbe Strecke), Aufenthaltsdauer am Stopover (1 bis 2 Tage), abweichender Rueckflug-Stopover sowie Praeferenz fuer Nachtfluege auf Langstrecken.
- **Verbindungen sammeln und merken:** Speichern von Flugverbindungen mit Airline, Abflug- und Zielstadt, Flugtagen/Flugzeiten, Dauer und Preis sowie Zuordnen zu konkreten Reiseplaenen.
- **Automatische Flugsuche:** Automatisches Finden und Aktualisieren passender Teilstrecken und Kombinationen anhand der hinterlegten Kriterien (konkrete Datenquellen und Automatisierungsgrad werden in `Q1` geklaert).
- **Routen organisieren und vergleichen:** Zusammensetzen gueltiger Hin- und Rueckflug-Routen aus Teilstrecken sowie Vergleichen und Sortieren nach Preis und Erfuellung der Reisekriterien.

### Out of scope (initial assumption, to confirm)

- **Direktbuchung und Zahlung:** Tickets werden nicht innerhalb der Anwendung gekauft; die Buchung erfolgt extern bei Airlines oder Buchungsportalen (`Q3`).
- **Unterkuenfte und Vor-Ort-Planung:** Hotels, Mietwagen und Aktivitaeten an Stopover- oder Zielorten sind kein Teil der Flugrouten-Planung.
- **Reisebuero-Mandantenbetrieb:** Keine Abrechnungs-, Provisions- oder Agenturverwaltung (`Q2` klaert persoenliche Nutzung vs. Mehrbenutzerbetrieb).

## Stakeholders

| Stakeholder | Role / Relationship | Interest and expectation |
|---|---|---|
| Familien-Urlaubsplaner (Primaer-Stakeholder) | Reist selbst mit und plant, sucht, sammelt und vergleicht die Flugrouten fuer sich und seine Familie direkt in der Anwendung. | Findet schnell gueltige, guenstige und familientaugliche Stopover-Routen (inkl. Gesamtpreis fuer die Familie), ohne Flugtage, Airlines und Verbindungen manuell nachhalten zu muessen. |
| Mitreisende Familie (Partner / Kinder) | Reisen mit und profitieren vom Ergebnis, bedienen die Anwendung aber nicht selbst. | Nachvollziehbare Optionen mit familientauglichen Flugzeiten, sinnvollen Nachtfluegen, erholsamen Stopover-Aufenthalten und tragbarem Familienbudget. |
| Anwendungsbetreiber / Eigentuemer | Betreibt und finanziert die Webanwendung (kann dieselbe Person wie der Urlaubsplaner sein, hat aber eigene Betriebsinteressen). | Kontrollierbare laufende Kosten (insbesondere fuer externe Flugdaten-APIs), einfache Wartbarkeit und zuverlaessiger Betrieb. |
| Externe Flugdaten-Anbieter / Airlines / Buchungsportale | Stellen Flugplaene, Preise oder Buchungsstrecken bereit; nutzen die Anwendung nicht selbst. | Einhaltung von Nutzungsbedingungen, Rate-Limits und korrekter Weiterleitung/Zuordnung bei externen Buchungen. |

## Frame quality review

- **Research protocol completeness:** Verified `givn status`, `givn spec tree`, `README.md`, `docs/glossary.md`, `docs/domain-model.md`, `docs/arc42/*`, `givn/personas/`, and `givn/ideation/`. No uninspected project specs or personas remain.
- **Stakeholder list with interests:** Covers direct user (Urlaubsplaner), indirect beneficiaries (Mitreisende), operator/owner (Anwendungsbetreiber), and external counterparties (Flugdaten-Anbieter / Airlines / Buchungsportale), each with distinct interests.
- **Open items parked:** Data-source strategy (`Q1`), usage/multi-user model (`Q2`), and booking boundary (`Q3`) are parked in `questions.md` rather than assumed silently.
