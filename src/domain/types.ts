export interface Airport {
  iata: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  hub: boolean;
  name?: string;
  region?: string;
  continent?: string;
  elevationFt?: number;
  ident?: string;
  icaoCode?: string;
  homeLink?: string;
  wikipediaLink?: string;
  keywords?: string;
  type?: string;
  scheduledService?: boolean;
}

export interface StopoverApproval {
  iata: string;
  city: string;
  lat: number;
  lon: number;
  outsideCorridor: boolean;
}

export interface Candidate {
  iata: string;
  city: string;
  lat: number;
  lon: number;
  approvedStopovers: StopoverApproval[];
}

export interface PlanPoint {
  iata: string;
  city: string;
  lat: number;
  lon: number;
}

export interface TravelPlan {
  id: string;
  name: string;
  origin: PlanPoint;
  earliestDeparture: string;
  latestReturn: string;
  minTripDays: number | null;
  maxTripDays: number | null;
  travelers: number;
  maxStopoversPerDirection: number;
  stopoverMinHours: number;
  stopoverMaxHours: number;
  distinctReturnStopover: boolean;
  corridorMinShare: number;
  corridorMaxShare: number;
  maxDetourPercent: number;
  nightFlightMinHours: number;
  candidates: Candidate[];
}

export interface TravelPlanDraft {
  name: string;
  originIata: string;
  earliestDeparture: string;
  latestReturn: string;
  minTripDays: number | null;
  maxTripDays: number | null;
  travelers: number;
  maxStopoversPerDirection: number;
  stopoverMinHours: number;
  stopoverMaxHours: number;
  distinctReturnStopover: boolean;
  corridorMinShare: number;
  corridorMaxShare: number;
  maxDetourPercent: number;
  nightFlightMinHours: number;
  candidateIatas: string[];
}

export interface TravelPlanStore {
  list(): Promise<TravelPlan[]>;
  find(id: string): Promise<TravelPlan | undefined>;
  findByName(name: string): Promise<TravelPlan | undefined>;
  save(plan: TravelPlan): Promise<void>;
}

export interface HubDirectory {
  all(): Airport[];
  hubs(): Airport[];
  find(iata: string): Airport | undefined;
  search(query: string, limit?: number): Airport[];
}

export type Weekday = 'MO' | 'DI' | 'MI' | 'DO' | 'FR' | 'SA' | 'SO';

export interface WeeklySchedule {
  id: string;
  airline: string;
  origin: PlanPoint;
  destination: PlanPoint;
  weekdays: Weekday[];
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  nightFlight: boolean;
  note: string;
  source?: 'manual' | 'aerodatabox';
  weekStart?: string;
  season?: 'summer' | 'winter' | 'unknown';
  lastSeen?: string;
  archived: boolean;
}

export interface WeeklyScheduleDraft {
  airline: string;
  originIata: string;
  destinationIata: string;
  weekdays: string[];
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  nightFlight: boolean;
  note: string;
}

export type PriceBasis = 'person' | 'family';

export interface FlightSegment {
  id: string;
  airline: string;
  flightNumber: string;
  origin: PlanPoint;
  destination: PlanPoint;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  durationMinutes: number;
  nightFlight: boolean;
  priceAmount: number;
  currency: string;
  priceBasis: PriceBasis;
  priceCapturedAt: string;
  source: 'manual' | 'external';
  note: string;
  archived: boolean;
}

export interface FlightSegmentDraft {
  airline: string;
  flightNumber: string;
  originIata: string;
  destinationIata: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  priceAmount: number;
  currency: string;
  priceBasis: PriceBasis;
  note: string;
}

export interface AirportConnection {
  id: string;
  origin: PlanPoint;
  destination: PlanPoint;
  airline: string;
  note: string;
  durationMinutes?: number;
  source?: 'manual' | 'ber' | 'aerodatabox';
  season?: 'summer' | 'winter' | 'unknown';
  seasonDate?: string;
  dailyFlights?: number;
  lastSeen?: string;
  archived: boolean;
}

export interface ImportLogEntry {
  id: string;
  at: string;
  type: 'airports' | 'ber' | 'network' | 'weekly';
  subject: string;
  created: number;
  updated: number;
  skipped: number;
  errors: string[];
  cached?: boolean;
}

export interface ImportLogStore {
  append(entry: Omit<ImportLogEntry, 'id' | 'at'>): Promise<ImportLogEntry>;
  list(limit?: number): Promise<ImportLogEntry[]>;
}

export interface FlightInventoryStore {
  listWeeklySchedules(): Promise<WeeklySchedule[]>;
  findWeeklySchedule(id: string): Promise<WeeklySchedule | undefined>;
  saveWeeklySchedule(schedule: WeeklySchedule): Promise<void>;
  listSegments(): Promise<FlightSegment[]>;
  findSegment(id: string): Promise<FlightSegment | undefined>;
  saveSegment(segment: FlightSegment): Promise<void>;
  listConnections(): Promise<AirportConnection[]>;
  saveConnection(connection: AirportConnection): Promise<void>;
}

export interface SegmentBooking {
  status: 'open' | 'booked';
  pnr?: string;
  platform?: string;
  paidAmount?: number;
}

export interface SavedRouteSegment {
  segmentId: string;
  airline: string;
  flightNumber: string;
  origin: PlanPoint;
  destination: PlanPoint;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  durationMinutes: number;
  nightFlight: boolean;
  priceAmount: number;
  currency: string;
  priceBasis: PriceBasis;
  priceCapturedAt: string;
  booking: SegmentBooking;
}

export interface SavedRoute {
  id: string;
  planId: string;
  planName: string;
  candidateIata: string;
  candidateCity: string;
  outboundStopover: string | null;
  returnStopover: string | null;
  segments: SavedRouteSegment[];
  totalPrice: number;
  currency: string;
  nightSharePercent: number;
  note: string;
  favorite: boolean;
  discarded: boolean;
  createdAt: string;
}

export interface SavedRouteDraft {
  candidateIata: string;
  outboundStopover: string | null;
  returnStopover: string | null;
  outboundSegmentIds: string[];
  returnSegmentIds: string[];
}

export interface SavedRouteStore {
  list(): Promise<SavedRoute[]>;
  find(id: string): Promise<SavedRoute | undefined>;
  save(route: SavedRoute): Promise<void>;
}
