import { NotFoundError, ValidationError } from '../domain/errors.js';
import {
  nearestFallback,
  proposalsFor,
  type StopoverProposal,
} from '../domain/stopover.js';
import type {
  Candidate,
  FlightInventoryStore,
  HubDirectory,
  PlanPoint,
  StopoverApproval,
  TravelPlan,
  TravelPlanStore,
} from '../domain/types.js';
import { searchConnections, type ConnectionLeg } from '../domain/connection-search.js';

export type StopoverConnectionStatus = 'direct' | 'derived' | 'none';

export interface StopoverProposalView extends StopoverProposal {
  connected: boolean;
  connection: StopoverConnectionStatus;
}

export interface ReachableStopoverView {
  hub: PlanPoint;
  first: ConnectionLeg;
  second: ConnectionLeg;
  connection: 'direct' | 'derived';
}

export interface StopoverView {
  plan: TravelPlan;
  candidate: Candidate;
  proposals: StopoverProposalView[];
  reachable: ReachableStopoverView[];
  message?: string;
  fallback: StopoverProposalView[];
}

export interface StopoverSelectionResult {
  plan: TravelPlan;
  candidate: Candidate;
  warning?: string;
}

export interface StopoverSelection {
  view(planId: string, candidateIata: string): Promise<StopoverView>;
  save(
    planId: string,
    candidateIata: string,
    approvedIatas: string[],
    manualIata?: string,
  ): Promise<StopoverSelectionResult>;
}

export const ONE_CITY_WARNING =
  'Fuer einen abweichenden Rueckflug-Stopover sind mindestens zwei Stopover-Staedte erforderlich';
export const NO_HALFWAY_HUB_MESSAGE = 'Kein bekanntes Drehkreuz liegt im Streckenmitte-Korridor';

export class StopoverSelector implements StopoverSelection {
  constructor(
    private readonly store: TravelPlanStore,
    private readonly directory: HubDirectory,
    private readonly inventory: FlightInventoryStore,
  ) {}

  private async requirePlan(planId: string): Promise<TravelPlan> {
    const plan = await this.store.find(planId);
    if (!plan) {
      throw new NotFoundError(`Reiseplan ${planId} wurde nicht gefunden`);
    }
    return plan;
  }

  private requireCandidate(plan: TravelPlan, candidateIata: string): Candidate {
    const candidate = plan.candidates.find((entry) => entry.iata === candidateIata.toUpperCase());
    if (!candidate) {
      throw new NotFoundError(`Zielkandidat ${candidateIata} wurde nicht gefunden`);
    }
    return candidate;
  }

  async view(planId: string, candidateIata: string): Promise<StopoverView> {
    const plan = await this.requirePlan(planId);
    const candidate = this.requireCandidate(plan, candidateIata);
    const corridor = {
      minShare: plan.corridorMinShare,
      maxShare: plan.corridorMaxShare,
      maxDetourPercent: plan.maxDetourPercent,
    };
    const segments = await this.inventory.listSegments();
    const schedules = await this.inventory.listWeeklySchedules();
    const connections = await this.inventory.listConnections();
    const hasDirectLeg = (from: string, to: string): boolean =>
      segments.some(
        (segment) => !segment.archived && segment.origin.iata === from && segment.destination.iata === to,
      ) ||
      schedules.some(
        (schedule) =>
          !schedule.archived && schedule.origin.iata === from && schedule.destination.iata === to,
      ) ||
      connections.some(
        (connection) =>
          !connection.archived && connection.origin.iata === from && connection.destination.iata === to,
      );
    const hasDerivedLeg = (from: string, to: string): boolean =>
      connections.some(
        (connection) =>
          !connection.archived && connection.origin.iata === to && connection.destination.iata === from,
      );
    const legStatus = (from: string, to: string): StopoverConnectionStatus =>
      hasDirectLeg(from, to) ? 'direct' : hasDerivedLeg(from, to) ? 'derived' : 'none';
    const withConnection = (proposal: StopoverProposal): StopoverProposalView => {
      const first = legStatus(plan.origin.iata, proposal.hub.iata);
      const second = legStatus(proposal.hub.iata, candidate.iata);
      const connection: StopoverConnectionStatus =
        first === 'none' || second === 'none'
          ? 'none'
          : first === 'derived' || second === 'derived'
            ? 'derived'
            : 'direct';
      return { ...proposal, connected: connection !== 'none', connection };
    };
    const proposals = proposalsFor(plan.origin, candidate, this.directory.hubs(), corridor).map(withConnection);
    const fallback =
      proposals.length === 0
        ? nearestFallback(plan.origin, candidate, this.directory.hubs()).map(withConnection)
        : [];
    const shownHubs = new Set([...proposals, ...fallback].map((entry) => entry.hub.iata));
    const reachable = searchConnections({
      connections,
      origin: plan.origin.iata,
      destination: candidate.iata,
      maxStops: 1,
    }).oneStop
      .filter((entry) => !shownHubs.has(entry.hub.iata))
      .map((entry) => ({
        hub: entry.hub,
        first: entry.first,
        second: entry.second,
        connection:
          entry.first.provenance === 'derived' || entry.second.provenance === 'derived'
            ? ('derived' as const)
            : ('direct' as const),
      }));
    return {
      plan,
      candidate,
      proposals,
      reachable,
      fallback,
      ...(proposals.length === 0 ? { message: NO_HALFWAY_HUB_MESSAGE } : {}),
    };
  }

  async save(
    planId: string,
    candidateIata: string,
    approvedIatas: string[],
    manualIata?: string,
  ): Promise<StopoverSelectionResult> {
    const plan = await this.requirePlan(planId);
    const candidate = this.requireCandidate(plan, candidateIata);

    const requested = approvedIatas.map((code) => code.trim().toUpperCase()).filter((code) => code.length > 0);
    if (manualIata && manualIata.trim().length > 0) {
      requested.push(manualIata.trim().toUpperCase());
    }
    const uniqueCodes = [...new Set(requested)];
    const corridor = {
      minShare: plan.corridorMinShare,
      maxShare: plan.corridorMaxShare,
      maxDetourPercent: plan.maxDetourPercent,
    };

    const approvals: StopoverApproval[] = uniqueCodes.map((code) => {
      const airport = this.directory.find(code);
      if (!airport) {
        throw new ValidationError('unknown-airport', `Unbekannter Flughafen: ${code}`);
      }
      if (airport.iata === plan.origin.iata) {
        throw new ValidationError('stopover-is-origin', 'Eine Stopover-Stadt darf nicht der Startort sein');
      }
      if (airport.iata === candidate.iata) {
        throw new ValidationError(
          'stopover-is-candidate',
          'Eine Stopover-Stadt darf nicht der Zielkandidat sein',
        );
      }
      const proposal = proposalsFor(plan.origin, candidate, [airport], corridor)[0];
      return {
        iata: airport.iata,
        city: airport.city,
        lat: airport.lat,
        lon: airport.lon,
        outsideCorridor: proposal === undefined,
      };
    });

    const updatedPlan: TravelPlan = {
      ...plan,
      candidates: plan.candidates.map((entry) =>
        entry.iata === candidate.iata ? { ...entry, approvedStopovers: approvals } : entry,
      ),
    };
    await this.store.save(updatedPlan);

    const savedCandidate = updatedPlan.candidates.find((entry) => entry.iata === candidate.iata);
    if (!savedCandidate) {
      throw new NotFoundError(`Zielkandidat ${candidateIata} wurde nicht gefunden`);
    }
    const warning =
      updatedPlan.distinctReturnStopover && savedCandidate.approvedStopovers.length < 2
        ? ONE_CITY_WARNING
        : undefined;
    return { plan: updatedPlan, candidate: savedCandidate, ...(warning ? { warning } : {}) };
  }
}
