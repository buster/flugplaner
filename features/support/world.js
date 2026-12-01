import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FileTravelPlanStore } from '../../dist/adapters/file-travel-plan-store.js';
import { StaticHubDirectory } from '../../dist/adapters/static-hub-directory.js';
import { StopoverSelector } from '../../dist/app/stopover-selector.js';
import { TravelPlanner } from '../../dist/app/travel-planner.js';

export const DEFAULT_AIRPORTS_FILE = fileURLToPath(new URL('../../data/airports.json', import.meta.url));

export function toIsoDate(germanDate) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(germanDate);
  if (!match) {
    throw new Error(`Datum ${germanDate} ist nicht im Format TT.MM.JJJJ`);
  }
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function draftFromPlan(plan, overrides = {}) {
  return {
    name: plan.name,
    originIata: plan.origin.iata,
    earliestDeparture: plan.earliestDeparture,
    latestReturn: plan.latestReturn,
    minTripDays: plan.minTripDays,
    maxTripDays: plan.maxTripDays,
    travelers: plan.travelers,
    maxStopoversPerDirection: plan.maxStopoversPerDirection,
    stopoverMinHours: plan.stopoverMinHours,
    stopoverMaxHours: plan.stopoverMaxHours,
    distinctReturnStopover: plan.distinctReturnStopover,
    corridorMinShare: plan.corridorMinShare,
    corridorMaxShare: plan.corridorMaxShare,
    maxDetourPercent: plan.maxDetourPercent,
    nightFlightMinHours: plan.nightFlightMinHours,
    candidateIatas: plan.candidates.map((candidate) => candidate.iata),
    ...overrides,
  };
}

export class FlugplanerWorld {
  constructor() {
    this.dataDir = null;
    this.directory = null;
    this.editing = null;
    this.selection = null;
    this.lastError = null;
    this.lastView = null;
    this.lastResult = null;
  }

  async reset(airportEntries = null) {
    await this.cleanup();
    this.dataDir = await mkdtemp(path.join(tmpdir(), 'flugplaner-'));
    let airportsFile = DEFAULT_AIRPORTS_FILE;
    if (airportEntries) {
      airportsFile = path.join(this.dataDir, 'airports.json');
      await writeFile(airportsFile, `${JSON.stringify({ airports: airportEntries }, null, 2)}\n`, 'utf8');
    }
    this.directory = await StaticHubDirectory.load(airportsFile);
    const store = new FileTravelPlanStore(this.dataDir);
    await store.init();
    this.store = store;
    this.editing = new TravelPlanner(store, this.directory);
    this.selection = new StopoverSelector(store, this.directory);
  }

  draft(overrides = {}) {
    return {
      name: 'Fruehjahr 2027',
      originIata: 'BER',
      earliestDeparture: '2027-03-20',
      latestReturn: '2027-04-25',
      minTripDays: 14,
      maxTripDays: 21,
      travelers: 4,
      maxStopoversPerDirection: 1,
      stopoverMinHours: 24,
      stopoverMaxHours: 72,
      distinctReturnStopover: true,
      corridorMinShare: 30,
      corridorMaxShare: 70,
      maxDetourPercent: 25,
      nightFlightMinHours: 6,
      candidateIatas: ['MIA'],
      ...overrides,
    };
  }

  async createPlan(overrides = {}) {
    return this.editing.create(this.draft(overrides));
  }

  async attemptCreate(overrides = {}) {
    this.lastError = null;
    try {
      return await this.editing.create(this.draft(overrides));
    } catch (error) {
      this.lastError = error;
      return null;
    }
  }

  async cleanup() {
    if (this.dataDir) {
      await rm(this.dataDir, { recursive: true, force: true });
      this.dataDir = null;
    }
  }
}
