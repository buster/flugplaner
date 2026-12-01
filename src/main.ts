import { FileTravelPlanStore } from './adapters/file-travel-plan-store.js';
import { StaticHubDirectory } from './adapters/static-hub-directory.js';
import { StopoverSelector } from './app/stopover-selector.js';
import { TravelPlanner } from './app/travel-planner.js';
import { createApp } from './web/app.js';

async function main(): Promise<void> {
  const airportsFile = process.env.AIRPORTS_FILE ?? './data/airports.json';
  const dataDir = process.env.DATA_DIR ?? './data';
  const port = Number(process.env.PORT ?? '8080');

  const directory = await StaticHubDirectory.load(airportsFile);
  const store = new FileTravelPlanStore(dataDir);
  await store.init();

  const editing = new TravelPlanner(store, directory);
  const selection = new StopoverSelector(store, directory);
  const app = createApp({ editing, selection, directory });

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
