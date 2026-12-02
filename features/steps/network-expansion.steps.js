import assert from 'node:assert/strict';
import { Then, When } from '@cucumber/cucumber';
import { createApp } from '../../dist/web/app.js';

function appFor(world) {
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
    directory: world.directory,
  });
}

async function getPage(world, path) {
  const app = appFor(world);
  const server = await new Promise((resolve) => {
    const started = app.listen(0, '127.0.0.1', () => resolve(started));
  });
  const port = server.address().port;
  try {
    const response = await fetch(`http://127.0.0.1:${port}${path}`);
    return { status: response.status, text: await response.text() };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

When(
  'der Urlaubsplaner Verbindungen von Berlin nach Christchurch ohne Treffer sucht',
  async function () {
    this.connectionSearchPage = await getPage(
      this,
      '/connection-search?origin=Berlin%20(BER)&destination=Christchurch%20(CHC)&maxStops=1',
    );
  },
);

Then('bietet die Anwendung {string} an', function (label) {
  assert.equal(this.connectionSearchPage?.status, 200);
  assert.ok(this.connectionSearchPage.text.includes('Netzwerk erweitern'));
  assert.ok(this.connectionSearchPage.text.includes(label));
});

When('der Betreiber die Netzwerkseite fuer Berlin aufruft', async function () {
  this.networkPage = await getPage(
    this,
    '/network?airport=Berlin%20(BER)&date=2027-02-15',
  );
});

Then(
  'zeigt die Netzwerkseite fuer Doha den Knopf {string}',
  function (label) {
    assert.equal(this.networkPage?.status, 200);
    assert.ok(this.networkPage.text.includes('Doha (DOH)'));
    assert.ok(this.networkPage.text.includes(label));
  },
);
