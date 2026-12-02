import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import { createApp } from '../../dist/web/app.js';

function stopoverApp(world) {
  return createApp({
    editing: world.editing,
    selection: world.selection,
    weekly: world.weekly,
    segments: world.segments,
    comparer: world.comparer,
    savedRoutes: world.savedRoutes,
    search: world.search,
    connections: world.connections,
    importer: world.importer,
    berImporter: world.berImporter,
    networkImporter: world.networkImporter,
    importLog: world.importLog,
    weeklyPatterns: world.weeklyPatterns,
    priceSearch: world.priceSearch,
    directory: world.directory,
  });
}

When('der Urlaubsplaner die Stopover-Seite fuer Auckland aufruft', async function () {
  const app = stopoverApp(this);
  const server = await new Promise((resolve) => {
    const started = app.listen(0, '127.0.0.1', () => resolve(started));
  });
  const port = server.address().port;
  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/plans/${this.currentPlanId}/stopovers/AKL`,
    );
    this.stopoverPageResponse = { status: response.status, text: await response.text() };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

Then(
  'zeigt die Seite New York als verbundenen Halbweg-Vorschlag und nicht Nairobi',
  function () {
    assert.equal(this.stopoverPageResponse?.status, 200);
    assert.ok(this.stopoverPageResponse.text.includes('New York (JFK)'));
    assert.ok(this.stopoverPageResponse.text.includes('verbunden (abgeleitet)'));
    assert.equal(this.stopoverPageResponse.text.includes('Nairobi (NBO)'), false);
    assert.ok(
      this.stopoverPageResponse.text.includes(
        'ohne Verbindung im Bestand werden nicht angeboten',
      ),
    );
  },
);
