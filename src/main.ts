import { FileFlightInventoryStore } from './adapters/file-flight-inventory-store.js';
import { FileSavedRouteStore } from './adapters/file-saved-route-store.js';
import { FileSearchStateStore } from './adapters/file-search-state-store.js';
import { FileImportLogStore } from './adapters/file-import-log-store.js';
import { FilePriceStateStore } from './adapters/file-price-state-store.js';
import { DeterministicFlightDataProvider } from './adapters/deterministic-flight-data-provider.js';
import { FileTravelPlanStore } from './adapters/file-travel-plan-store.js';
import { StaticHubDirectory } from './adapters/static-hub-directory.js';
import { FlightSegmentRecorder, WeeklySchedulePlanner } from './app/flight-inventory-services.js';
import { SavedRouteOrganizer } from './app/saved-route-organizer.js';
import { FlightSearchService } from './app/flight-search-service.js';
import { AirportConnectionService } from './app/airport-connection-service.js';
import { AirportDirectoryImporter } from './app/airport-directory-importer.js';
import { BerDestinationsImporter } from './app/ber-destinations-importer.js';
import { RouteNetworkImporter } from './app/route-network-importer.js';
import { WeeklyPatternImporter } from './app/weekly-pattern-importer.js';
import { AeroDataBoxFidsProvider, FixtureFidsProvider } from './adapters/aerodatabox-fids-provider.js';
import { StopoverSelector } from './app/stopover-selector.js';
import { PriceSearchService } from './app/price-search-service.js';
import { SerpApiPriceProvider } from './adapters/serpapi-price-provider.js';
import { IgnavPriceProvider } from './adapters/ignav-price-provider.js';
import { FixturePriceProvider } from './adapters/fixture-price-provider.js';
import { RouteComparer } from './domain/route-comparison.js';
import { TravelPlanner } from './app/travel-planner.js';
import { createApp } from './web/app.js';

async function main(): Promise<void> {
  const airportsFile = process.env.AIRPORTS_FILE ?? './data/airports.json';
  const dataDir = process.env.DATA_DIR ?? './data';
  const port = Number(process.env.PORT ?? '8080');

  const directory = await StaticHubDirectory.load(airportsFile);
  const store = new FileTravelPlanStore(dataDir);
  await store.init();
  const inventory = new FileFlightInventoryStore(dataDir);
  await inventory.init();
  const savedRouteStore = new FileSavedRouteStore(dataDir);
  await savedRouteStore.init();
  const searchStateStore = new FileSearchStateStore(dataDir);
  await searchStateStore.init();
  const importLog = new FileImportLogStore(dataDir);
  await importLog.init();

  const editing = new TravelPlanner(store, directory);
  const selection = new StopoverSelector(store, directory, inventory);
  const weekly = new WeeklySchedulePlanner(inventory, directory);
  const segments = new FlightSegmentRecorder(inventory, directory);
  const comparer = new RouteComparer(store, inventory);
  const savedRoutes = new SavedRouteOrganizer(savedRouteStore, store, inventory);
  const connections = new AirportConnectionService(inventory, directory);
  const berImporter = new BerDestinationsImporter(
    inventory,
    directory,
    process.env.BER_DESTINATIONS_SOURCE ?? 'https://ber.berlin-airport.de/en/flying/destinations-from-ber.html',
  );
  const fidsProvider = process.env.AERODATABOX_FIDS_FIXTURE
    ? new FixtureFidsProvider(process.env.AERODATABOX_FIDS_FIXTURE)
    : new AeroDataBoxFidsProvider(
        process.env.AERODATABOX_API_KEY ?? process.env.RAPID_API_KEY ?? '',
        process.env.AERODATABOX_BASE_URL ?? 'https://aerodatabox.p.rapidapi.com',
        process.env.AERODATABOX_API_HOST ?? 'aerodatabox.p.rapidapi.com',
      );
  const importer = new AirportDirectoryImporter(
    directory,
    airportsFile,
    process.env.AIRPORT_IMPORT_SOURCE ?? 'https://davidmegginson.github.io/ourairports-data/airports.csv',
  );
  const search = new FlightSearchService(
    searchStateStore,
    inventory,
    store,
    directory,
    new DeterministicFlightDataProvider(),
  );
  const weeklyPatterns = new WeeklyPatternImporter(inventory, directory, search, fidsProvider);
  const priceProviders =
    process.env.PRICE_FIXTURE === '1'
      ? [
          new FixturePriceProvider('serpapi', 'SerpApi', 500, false),
          new FixturePriceProvider('ignav', 'Ignav', 480, true),
        ]
      : [
          new SerpApiPriceProvider(process.env.SERPAPI_API_KEY ?? ''),
          new IgnavPriceProvider(process.env.IGNAV_API_KEY ?? ''),
        ];
  const priceSearch = new PriceSearchService(
    priceProviders,
    new FilePriceStateStore(dataDir),
    {
      cacheHours: Number(process.env.PRICE_CACHE_TTL_HOURS ?? '12'),
      limits: {
        serpapi: Number(process.env.SERPAPI_MONTHLY_LIMIT ?? '250'),
        ignav: Number(process.env.IGNAV_MONTHLY_LIMIT ?? '200'),
      },
    },
  );
  const networkImporter = new RouteNetworkImporter(
    inventory,
    directory,
    search,
    process.env.AERODATABOX_API_KEY ?? process.env.RAPID_API_KEY ?? '',
    process.env.AERODATABOX_BASE_URL ?? 'https://aerodatabox.p.rapidapi.com',
    process.env.AERODATABOX_API_HOST ?? 'aerodatabox.p.rapidapi.com',
    process.env.AERODATABOX_FIXTURE,
  );
  const app = createApp({ editing, selection, weekly, segments, comparer, savedRoutes, search, connections, importer, berImporter, networkImporter, importLog, weeklyPatterns, priceSearch, directory });

  const server = app.listen(port, () => {
    console.log(`flugplaner listening on http://127.0.0.1:${port}`);
  });

  const shutdown = (): void => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 3_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
