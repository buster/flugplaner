export interface Airport {
  iata: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  hub: boolean;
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
}
