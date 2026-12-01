import { ValidationError } from './errors.js';
import type { Airport, HubDirectory, TravelPlan, TravelPlanDraft } from './types.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function requireAirport(directory: HubDirectory, iata: string, label: string): Airport {
  const airport = directory.find(iata);
  if (!airport) {
    throw new ValidationError('unknown-airport', `Unbekannter Flughafen: ${iata || '(leer)'} (${label})`);
  }
  return airport;
}

function parseIsoDate(value: string, label: string): string {
  const parsed = new Date(`${value}T00:00:00Z`);
  const normalized = Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
  if (!ISO_DATE.test(value) || normalized !== value) {
    throw new ValidationError('invalid-date', `Ungueltiges Datum: ${label}`);
  }
  return value;
}

function requireInteger(value: number, minimum: number, message: string): number {
  if (!Number.isInteger(value) || value < minimum) {
    throw new ValidationError('invalid-number', message);
  }
  return value;
}

export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

export function buildPlan(
  draft: TravelPlanDraft,
  directory: HubDirectory,
  existingPlans: TravelPlan[],
  id: string,
  keepCandidateApprovalsFrom?: TravelPlan,
): TravelPlan {
  const name = draft.name.trim();
  if (name.length === 0) {
    throw new ValidationError('missing-name', 'Der Name des Reiseplans darf nicht leer sein');
  }
  const duplicate = existingPlans.some((plan) => normalizeName(plan.name) === normalizeName(name));
  if (duplicate) {
    throw new ValidationError('duplicate-name', 'Ein Reiseplan mit diesem Namen existiert bereits');
  }

  const originAirport = requireAirport(directory, draft.originIata, 'Startort');
  const earliestDeparture = parseIsoDate(draft.earliestDeparture, 'Frueheste Hinreise');
  const latestReturn = parseIsoDate(draft.latestReturn, 'Spaeteste Rueckkehr');
  if (latestReturn < earliestDeparture) {
    throw new ValidationError('invalid-period', 'Das Enddatum liegt vor dem Startdatum');
  }

  const travelers = requireInteger(draft.travelers, 1, 'Die Personenzahl muss mindestens 1 sein');
  const maxStopoversPerDirection = requireInteger(
    draft.maxStopoversPerDirection,
    0,
    'Die maximale Stopover-Anzahl darf nicht negativ sein',
  );
  const stopoverMinHours = requireInteger(
    draft.stopoverMinHours,
    0,
    'Der minimale Stopover-Aufenthalt darf nicht negativ sein',
  );
  const stopoverMaxHours = requireInteger(
    draft.stopoverMaxHours,
    0,
    'Der maximale Stopover-Aufenthalt darf nicht negativ sein',
  );
  if (stopoverMinHours > stopoverMaxHours) {
    throw new ValidationError(
      'invalid-stopover-window',
      'Der minimale Stopover-Aufenthalt darf den maximalen nicht ueberschreiten',
    );
  }

  const corridorMinShare = draft.corridorMinShare;
  const corridorMaxShare = draft.corridorMaxShare;
  if (
    !Number.isFinite(corridorMinShare) ||
    !Number.isFinite(corridorMaxShare) ||
    corridorMinShare < 0 ||
    corridorMaxShare > 100 ||
    corridorMinShare > corridorMaxShare
  ) {
    throw new ValidationError(
      'invalid-corridor',
      'Der Streckenmitte-Korridor muss zwischen 0 und 100 Prozent liegen und die Untergrenze darf die Obergrenze nicht ueberschreiten',
    );
  }
  if (!Number.isFinite(draft.maxDetourPercent) || draft.maxDetourPercent < 0 || draft.maxDetourPercent > 100) {
    throw new ValidationError('invalid-detour', 'Die Umweggrenze muss zwischen 0 und 100 Prozent liegen');
  }
  if (!Number.isInteger(draft.nightFlightMinHours) || draft.nightFlightMinHours < 0) {
    throw new ValidationError('invalid-night-flight', 'Die Nachtflug-Mindestdauer darf nicht negativ sein');
  }
  for (const [label, value] of [
    ['Mindest-Reisedauer', draft.minTripDays],
    ['Hoechst-Reisedauer', draft.maxTripDays],
  ] as const) {
    if (value !== null && (!Number.isInteger(value) || value < 0)) {
      throw new ValidationError('invalid-trip-days', `${label} muss eine ganze Zahl ab 0 sein`);
    }
  }
  if (draft.minTripDays !== null && draft.maxTripDays !== null && draft.minTripDays > draft.maxTripDays) {
    throw new ValidationError('invalid-trip-days', 'Die Mindest-Reisedauer darf die Hoechst-Reisedauer nicht ueberschreiten');
  }

  const candidateIatas = [...new Set(draft.candidateIatas.map((code) => code.trim().toUpperCase()))].filter(
    (code) => code.length > 0,
  );
  if (candidateIatas.length === 0) {
    throw new ValidationError('missing-candidates', 'Bitte mindestens einen Zielkandidaten waehlen');
  }
  const candidates = candidateIatas.map((code) => {
    const airport = requireAirport(directory, code, 'Zielkandidat');
    if (airport.iata === originAirport.iata) {
      throw new ValidationError('origin-as-candidate', 'Ein Zielkandidat darf nicht der Startort sein');
    }
    const previous = keepCandidateApprovalsFrom?.candidates.find((entry) => entry.iata === airport.iata);
    return {
      iata: airport.iata,
      city: airport.city,
      lat: airport.lat,
      lon: airport.lon,
      approvedStopovers: previous ? previous.approvedStopovers : [],
    };
  });

  return {
    id,
    name,
    origin: {
      iata: originAirport.iata,
      city: originAirport.city,
      lat: originAirport.lat,
      lon: originAirport.lon,
    },
    earliestDeparture,
    latestReturn,
    minTripDays: draft.minTripDays,
    maxTripDays: draft.maxTripDays,
    travelers,
    maxStopoversPerDirection,
    stopoverMinHours,
    stopoverMaxHours,
    distinctReturnStopover: draft.distinctReturnStopover,
    corridorMinShare,
    corridorMaxShare,
    maxDetourPercent: draft.maxDetourPercent,
    nightFlightMinHours: draft.nightFlightMinHours,
    candidates,
  };
}
