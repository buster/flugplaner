import { randomUUID } from 'node:crypto';
import { NotFoundError } from '../domain/errors.js';
import {
  buildSavedRoute,
  markBooked as markBookedDomain,
  resetBooking as resetBookingDomain,
  updateMeta as updateMetaDomain,
} from '../domain/saved-routes.js';
import type {
  FlightInventoryStore,
  SavedRoute,
  SavedRouteDraft,
  SavedRouteStore,
  TravelPlanStore,
} from '../domain/types.js';

export interface SavedRouteEditing {
  save(planId: string, draft: SavedRouteDraft): Promise<SavedRoute>;
  list(planId: string, includeDiscarded?: boolean): Promise<SavedRoute[]>;
  find(id: string): Promise<SavedRoute>;
  updateMeta(
    id: string,
    meta: { favorite: boolean; note: string; discarded: boolean; confirm: boolean },
  ): Promise<SavedRoute>;
}

export interface BookingTracking {
  markBooked(id: string, index: number, pnr: string, platform: string, paidAmount: number): Promise<SavedRoute>;
  reset(id: string, index: number): Promise<SavedRoute>;
}

export class SavedRouteOrganizer implements SavedRouteEditing, BookingTracking {
  constructor(
    private readonly store: SavedRouteStore,
    private readonly plans: TravelPlanStore,
    private readonly inventory: FlightInventoryStore,
  ) {}

  async find(id: string): Promise<SavedRoute> {
    const route = await this.store.find(id);
    if (!route) {
      throw new NotFoundError(`Flugroute ${id} wurde nicht gefunden`);
    }
    return route;
  }

  async list(planId: string, includeDiscarded = false): Promise<SavedRoute[]> {
    const routes = await this.store.list();
    return routes.filter(
      (route) => route.planId === planId && (includeDiscarded || !route.discarded),
    );
  }

  async save(planId: string, draft: SavedRouteDraft): Promise<SavedRoute> {
    const plan = await this.plans.find(planId);
    if (!plan) {
      throw new NotFoundError(`Reiseplan ${planId} wurde nicht gefunden`);
    }
    const orderedIds = [...draft.outboundSegmentIds, ...draft.returnSegmentIds];
    const existing = (await this.store.list()).find(
      (route) =>
        route.planId === planId &&
        route.segments.map((segment) => segment.segmentId).join(',') === orderedIds.join(','),
    );
    if (existing) {
      return existing;
    }
    const segments = await this.inventory.listSegments();
    const route = buildSavedRoute(plan, draft, segments, randomUUID(), new Date().toISOString());
    await this.store.save(route);
    return route;
  }

  async updateMeta(
    id: string,
    meta: { favorite: boolean; note: string; discarded: boolean; confirm: boolean },
  ): Promise<SavedRoute> {
    const route = await this.find(id);
    const updated = updateMetaDomain(route, meta);
    await this.store.save(updated);
    return updated;
  }

  async markBooked(
    id: string,
    index: number,
    pnr: string,
    platform: string,
    paidAmount: number,
  ): Promise<SavedRoute> {
    const route = await this.find(id);
    const updated = markBookedDomain(route, index, pnr, platform, paidAmount);
    await this.store.save(updated);
    return updated;
  }

  async reset(id: string, index: number): Promise<SavedRoute> {
    const route = await this.find(id);
    const updated = resetBookingDomain(route, index);
    await this.store.save(updated);
    return updated;
  }
}

