import { ValidationError } from './errors.js';
import type {
  FlightSegment,
  SavedRoute,
  SavedRouteDraft,
  SavedRouteSegment,
  TravelPlan,
} from './types.js';

export function bookingStatus(route: SavedRoute): { label: string; booked: number; total: number } {
  const booked = route.segments.filter((segment) => segment.booking.status === 'booked').length;
  const total = route.segments.length;
  if (booked === 0) {
    return { label: 'gespeichert', booked, total };
  }
  return { label: booked === total ? 'vollstaendig gebucht' : 'teilweise gebucht', booked, total };
}

export function paidAndOpen(route: SavedRoute): { paid: number; open: number } {
  const paid = route.segments
    .filter((segment) => segment.booking.status === 'booked')
    .reduce((sum, segment) => sum + (segment.booking.paidAmount ?? 0), 0);
  return { paid, open: Math.max(0, route.totalPrice - paid) };
}

export function buildSavedRoute(
  plan: TravelPlan,
  draft: SavedRouteDraft,
  segments: FlightSegment[],
  id: string,
  createdAt: string,
): SavedRoute {
  const ordered = [
    ...draft.outboundSegmentIds.map((segmentId) => ({ segmentId, direction: 'outbound' as const })),
    ...draft.returnSegmentIds.map((segmentId) => ({ segmentId, direction: 'return' as const })),
  ];
  if (ordered.length === 0) {
    throw new ValidationError('empty-route', 'Eine Flugroute braucht mindestens ein Segment');
  }
  const snapshots: SavedRouteSegment[] = ordered.map(({ segmentId }) => {
    const segment = segments.find((entry) => entry.id === segmentId);
    if (!segment || segment.archived) {
      throw new ValidationError('unknown-segment', `Unbekanntes oder archiviertes Segment: ${segmentId}`);
    }
    return {
      segmentId: segment.id,
      airline: segment.airline,
      flightNumber: segment.flightNumber,
      origin: segment.origin,
      destination: segment.destination,
      departureDate: segment.departureDate,
      departureTime: segment.departureTime,
      arrivalDate: segment.arrivalDate,
      arrivalTime: segment.arrivalTime,
      durationMinutes: segment.durationMinutes,
      nightFlight: segment.nightFlight,
      priceAmount: segment.priceAmount,
      currency: segment.currency,
      priceBasis: segment.priceBasis,
      priceCapturedAt: segment.priceCapturedAt,
      booking: { status: 'open' },
    };
  });
  const currencies = new Set(snapshots.map((segment) => segment.currency));
  if (currencies.size > 1) {
    throw new ValidationError('mixed-currency', 'Eine Flugroute darf nur eine Waehrung enthalten');
  }
  const currency = snapshots[0]?.currency ?? 'EUR';
  const totalPrice = snapshots.reduce(
    (sum, segment) =>
      sum + (segment.priceBasis === 'person' ? segment.priceAmount * plan.travelers : segment.priceAmount),
    0,
  );
  const longHaul = snapshots.filter((segment) => segment.durationMinutes >= plan.nightFlightMinHours * 60);
  const nightCount = longHaul.filter((segment) => segment.nightFlight).length;
  const candidate = plan.candidates.find((entry) => entry.iata === draft.candidateIata);
  if (!candidate) {
    throw new ValidationError('unknown-candidate', `Unbekannter Zielkandidat: ${draft.candidateIata}`);
  }
  return {
    id,
    planId: plan.id,
    planName: plan.name,
    candidateIata: candidate.iata,
    candidateCity: candidate.city,
    outboundStopover: draft.outboundStopover,
    returnStopover: draft.returnStopover,
    segments: snapshots,
    totalPrice,
    currency,
    nightSharePercent: longHaul.length === 0 ? 0 : Math.round((nightCount / longHaul.length) * 100),
    note: '',
    favorite: false,
    discarded: false,
    createdAt,
  };
}

export function updateMeta(
  route: SavedRoute,
  meta: { favorite: boolean; note: string; discarded: boolean; confirm: boolean },
): SavedRoute {
  if (meta.discarded && route.segments.some((segment) => segment.booking.status === 'booked') && !meta.confirm) {
    throw new ValidationError(
      'discard-needs-confirmation',
      'Eine gebuchte Flugroute erfordert eine Bestaetigung',
    );
  }
  return { ...route, favorite: meta.favorite, note: meta.note.trim(), discarded: meta.discarded };
}

export function markBooked(
  route: SavedRoute,
  index: number,
  pnr: string,
  platform: string,
  paidAmount: number,
): SavedRoute {
  if (!Number.isFinite(paidAmount) || paidAmount < 0) {
    throw new ValidationError('invalid-paid-amount', 'Der gezahlte Betrag darf nicht negativ sein');
  }
  const segment = route.segments[index];
  if (!segment) {
    throw new ValidationError('unknown-segment', `Unbekanntes Segment an Position ${index}`);
  }
  const segments = route.segments.map((entry, position) =>
    position === index
      ? {
          ...entry,
          booking: {
            status: 'booked' as const,
            pnr: pnr.trim(),
            platform: platform.trim(),
            paidAmount,
          },
        }
      : entry,
  );
  return { ...route, segments };
}

export function resetBooking(route: SavedRoute, index: number): SavedRoute {
  const segment = route.segments[index];
  if (!segment) {
    throw new ValidationError('unknown-segment', `Unbekanntes Segment an Position ${index}`);
  }
  const segments = route.segments.map((entry, position) =>
    position === index ? { ...entry, booking: { status: 'open' as const } } : entry,
  );
  return { ...route, segments };
}
