import { copyFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FileFlightInventoryStore } from '../../dist/adapters/file-flight-inventory-store.js';
import { FileSavedRouteStore } from '../../dist/adapters/file-saved-route-store.js';
import { FileSearchStateStore } from '../../dist/adapters/file-search-state-store.js';
import { FileImportLogStore } from '../../dist/adapters/file-import-log-store.js';
import { DeterministicFlightDataProvider, FailingFlightDataProvider } from '../../dist/adapters/deterministic-flight-data-provider.js';
import { FileTravelPlanStore } from '../../dist/adapters/file-travel-plan-store.js';
import { StaticHubDirectory } from '../../dist/adapters/static-hub-directory.js';
import { FlightSegmentRecorder, WeeklySchedulePlanner } from '../../dist/app/flight-inventory-services.js';
import { SavedRouteOrganizer } from '../../dist/app/saved-route-organizer.js';
import { FlightSearchService } from '../../dist/app/flight-search-service.js';
import { AirportConnectionService } from '../../dist/app/airport-connection-service.js';
import { AirportDirectoryImporter } from '../../dist/app/airport-directory-importer.js';
import { BerDestinationsImporter } from '../../dist/app/ber-destinations-importer.js';
import { RouteNetworkImporter } from '../../dist/app/route-network-importer.js';
import { WeeklyPatternImporter } from '../../dist/app/weekly-pattern-importer.js';
import { FixtureFidsProvider } from '../../dist/adapters/aerodatabox-fids-provider.js';
import { FilePriceStateStore } from '../../dist/adapters/file-price-state-store.js';
import { FixturePriceProvider } from '../../dist/adapters/fixture-price-provider.js';
import { PriceSearchService } from '../../dist/app/price-search-service.js';
import { StopoverSelector } from '../../dist/app/stopover-selector.js';
import { RouteComparer } from '../../dist/domain/route-comparison.js';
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
    const airportsFile = path.join(this.dataDir, 'airports.json');
    if (airportEntries) {
      await writeFile(airportsFile, `${JSON.stringify({ airports: airportEntries }, null, 2)}\n`, 'utf8');
    } else {
      await copyFile(DEFAULT_AIRPORTS_FILE, airportsFile);
    }
    this.airportsFile = airportsFile;
    this.directory = await StaticHubDirectory.load(airportsFile);
    const store = new FileTravelPlanStore(this.dataDir);
    await store.init();
    this.store = store;
    this.editing = new TravelPlanner(store, this.directory);
    const inventory = new FileFlightInventoryStore(this.dataDir);
    await inventory.init();
    this.inventory = inventory;
    this.selection = new StopoverSelector(store, this.directory, inventory);
    this.weekly = new WeeklySchedulePlanner(inventory, this.directory);
    this.segments = new FlightSegmentRecorder(inventory, this.directory);
    this.comparer = new RouteComparer(store, inventory);
    const savedRouteStore = new FileSavedRouteStore(this.dataDir);
    await savedRouteStore.init();
    this.savedRoutes = new SavedRouteOrganizer(savedRouteStore, store, inventory);
    const searchStateStore = new FileSearchStateStore(this.dataDir);
    await searchStateStore.init();
    const importLog = new FileImportLogStore(this.dataDir);
    await importLog.init();
    this.importLog = importLog;
    this.searchState = searchStateStore;
    this.connections = new AirportConnectionService(inventory, this.directory);
    this.importer = new AirportDirectoryImporter(this.directory, this.airportsFile, 'unused');
    this.berImporter = new BerDestinationsImporter(inventory, this.directory, 'unused');
    this.search = new FlightSearchService(
      searchStateStore,
      inventory,
      store,
      this.directory,
      new DeterministicFlightDataProvider(),
    );
    this.failingSearch = new FlightSearchService(
      searchStateStore,
      inventory,
      store,
      this.directory,
      new FailingFlightDataProvider(),
    );
    this.networkImporter = new RouteNetworkImporter(
      inventory,
      this.directory,
      this.search,
      'test',
      'https://example.invalid',
      'example.invalid',
      path.resolve('e2e/fixtures/aerodatabox-ber.json'),
    );
    this.fidsProvider = new FixtureFidsProvider(path.resolve('e2e/fixtures/fids-akl.json'));
    this.weeklyPatterns = new WeeklyPatternImporter(
      inventory,
      this.directory,
      this.search,
      this.fidsProvider,
    );
    this.priceStateStore = new FilePriceStateStore(this.dataDir);
    this.priceSearch = new PriceSearchService(
      [
        new FixturePriceProvider('serpapi', 'SerpApi', 500, false),
        new FixturePriceProvider('ignav', 'Ignav', 480, true),
      ],
      this.priceStateStore,
      {
        cacheHours: 12,
        limits: { serpapi: 250, ignav: 200 },
      },
    );
    this.noKeyImporter = new RouteNetworkImporter(
      inventory,
      this.directory,
      this.search,
      '',
      'https://example.invalid',
      'example.invalid',
    );
  }

  routeDraft(route) {
    return {
      candidateIata: route.candidateIata,
      outboundStopover: route.outboundStopover,
      returnStopover: route.returnStopover,
      outboundSegmentIds: route.outboundSegments.map((segment) => segment.id),
      returnSegmentIds: route.returnSegments.map((segment) => segment.id),
    };
  }

  async seedSavedRoute() {
    await this.seedComparison();
    const comparison = await this.comparer.compare(this.comparisonPlan.id, 'price');
    this.comparisonRoute = comparison.routes[0];
    this.currentSavedRoute = await this.savedRoutes.save(
      this.comparisonPlan.id,
      this.routeDraft(this.comparisonRoute),
    );
    return this.currentSavedRoute;
  }

  weeklyDraft(overrides = {}) {
    return {
      airline: 'Qatar Airways',
      originIata: 'BER',
      destinationIata: 'DOH',
      weekdays: ['DI', 'DO', 'SA'],
      departureTime: '21:40',
      arrivalTime: '04:55',
      arrivalDayOffset: 1,
      durationMinutes: 375,
      nightFlight: true,
      note: '',
      ...overrides,
    };
  }

  segmentDraft(overrides = {}) {
    return {
      airline: 'Qatar Airways',
      flightNumber: 'QR82',
      originIata: 'BER',
      destinationIata: 'DOH',
      departureDate: '2027-04-06',
      departureTime: '21:40',
      arrivalDate: '2027-04-07',
      arrivalTime: '04:55',
      priceAmount: 430,
      currency: 'EUR',
      priceBasis: 'person',
      note: '',
      ...overrides,
    };
  }

  async attemptCreateWeekly(overrides = {}) {
    this.lastError = null;
    try {
      return await this.weekly.create(this.weeklyDraft(overrides));
    } catch (error) {
      this.lastError = error;
      return null;
    }
  }

  async attemptCreateSegment(overrides = {}) {
    this.lastError = null;
    try {
      return await this.segments.create(this.segmentDraft(overrides));
    } catch (error) {
      this.lastError = error;
      return null;
    }
  }

  async seedComparison(options = {}) {
    const plan = await this.createPlan({
      candidateIatas: ['BKK'],
      latestReturn: '2027-04-28',
      stopoverMaxHours: options.maxStopoverHours ?? 72,
    });
    await this.selection.save(plan.id, 'BKK', ['DOH', 'DXB']);
    const definitions = {
      s1: { flightNumber: 'QR82', originIata: 'BER', destinationIata: 'DOH', departureDate: '2027-04-06', departureTime: '21:40', arrivalDate: '2027-04-07', arrivalTime: '04:55', priceAmount: 430 },
      s2: { flightNumber: 'QR84', originIata: 'DOH', destinationIata: 'BKK', departureDate: options.breakDohaConnection ? '2027-04-07' : '2027-04-09', departureTime: options.breakDohaConnection ? '04:00' : '10:00', arrivalDate: '2027-04-09', arrivalTime: '20:40', priceAmount: 390 },
      s3: { flightNumber: 'EK48', originIata: 'BER', destinationIata: 'DXB', departureDate: '2027-04-06', departureTime: '22:00', arrivalDate: '2027-04-07', arrivalTime: '06:00', priceAmount: 520 },
      s4: { flightNumber: 'EK372', originIata: 'DXB', destinationIata: 'BKK', departureDate: '2027-04-08', departureTime: '22:00', arrivalDate: '2027-04-09', arrivalTime: '07:00', priceAmount: 470 },
      s5: { flightNumber: 'QR831', originIata: 'BKK', destinationIata: 'DOH', departureDate: '2027-04-23', departureTime: '19:00', arrivalDate: '2027-04-23', arrivalTime: '22:00', priceAmount: 300, currency: options.mixedCurrency ? 'USD' : 'EUR' },
      s6: { flightNumber: 'QR80', originIata: 'DOH', destinationIata: 'BER', departureDate: '2027-04-26', departureTime: '02:00', arrivalDate: '2027-04-26', arrivalTime: '07:30', priceAmount: 350, currency: options.mixedCurrency ? 'USD' : 'EUR' },
      s7: { flightNumber: 'EK375', originIata: 'BKK', destinationIata: 'DXB', departureDate: '2027-04-23', departureTime: '18:00', arrivalDate: '2027-04-23', arrivalTime: '23:30', priceAmount: 320, currency: options.mixedCurrency ? 'USD' : 'EUR' },
      s8: { flightNumber: 'EK47', originIata: 'DXB', destinationIata: 'BER', departureDate: '2027-04-26', departureTime: '02:00', arrivalDate: '2027-04-26', arrivalTime: '07:00', priceAmount: 360, currency: options.mixedCurrency ? 'USD' : 'EUR' },
    };
    const keys = options.onlyOutbound
      ? ['s1', 's2', 's3', 's4']
      : options.returnOnlyDoha
        ? ['s1', 's2', 's3', 's4', 's5', 's6']
        : ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
    this.segmentsByKey = {};
    for (const key of keys) {
      const segment = await this.segments.create(this.segmentDraft(definitions[key]));
      this.segmentsByKey[key] = segment;
    }
    this.comparisonPlan = plan;
    return plan;
  }

  async seedDirectFlights() {
    const plan = await this.createPlan({
      candidateIatas: ['BKK'],
      latestReturn: '2027-04-28',
    });
    await this.selection.save(plan.id, 'BKK', ['DOH', 'DXB']);
    this.segmentsByKey = {
      out: await this.segments.create(this.segmentDraft({
        flightNumber: 'TG921', originIata: 'BER', destinationIata: 'BKK',
        departureDate: '2027-04-06', departureTime: '10:00',
        arrivalDate: '2027-04-07', arrivalTime: '06:00', priceAmount: 500,
      })),
      back: await this.segments.create(this.segmentDraft({
        flightNumber: 'TG920', originIata: 'BKK', destinationIata: 'BER',
        departureDate: '2027-04-23', departureTime: '10:00',
        arrivalDate: '2027-04-24', arrivalTime: '06:00', priceAmount: 500,
      })),
    };
    this.comparisonPlan = plan;
    return plan;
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
