import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { searchConnections } from '../../dist/domain/connection-search.js';
import { createApp } from '../../dist/web/app.js';

const IATA_BY_CITY = {
  Berlin: 'BER',
  Auckland: 'AKL',
  Dubai: 'DXB',
  Doha: 'DOH',
  Bangkok: 'BKK',
  Amsterdam: 'AMS',
  Singapur: 'SIN',
  Christchurch: 'CHC',
};

function provenanceText(provenance) {
  return provenance === 'direct' ? 'direkt' : 'abgeleitet';
}

function iata(city) {
  const code = IATA_BY_CITY[city];
  if (!code) {
    throw new Error(`Unbekannte Stadt im Schritt: ${city}`);
  }
  return code;
}

Given('die Verbindung Berlin nach Dubai existiert', async function () {
  const origin = this.directory.find('BER');
  const destination = this.directory.find('DXB');
  await this.inventory.saveConnection({
    id: 'test-ber-dxb',
    origin,
    destination,
    airline: 'Eurowings',
    note: '',
    durationMinutes: 390,
    source: 'aerodatabox',
    season: 'winter',
    seasonDate: '2027-02-01',
    dailyFlights: 1.14,
    lastSeen: '2026-12-02T10:57:11.354Z',
    archived: false,
  });
});

Given('die Verbindung Auckland nach Dubai existiert', async function () {
  await this.connections.importList('AKL-DXB; Emirates');
});

Given(
  'die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren',
  async function () {
    await this.connections.importList('BER-DXB; Eurowings\nAKL-DXB; Emirates');
  },
);

Given('keine Flugverbindungen existieren', async function () {
  assert.equal((await this.connections.list()).length, 0);
});

Given(
  'die Verbindungen Berlin nach Amsterdam, Amsterdam nach Singapur und Singapur nach Christchurch existieren',
  async function () {
    await this.connections.importList(
      'BER-AMS; KLM\nAMS-SIN; Singapore Airlines\nSIN-CHC; Air New Zealand',
    );
  },
);

async function runConnectionSearch(world, originCity, destinationCity, maxStops) {
  const connections = await world.connections.list();
  world.connectionSearchResult = searchConnections({
    connections,
    origin: iata(originCity),
    destination: iata(destinationCity),
    maxStops,
  });
  world.connectionSearchPage = await getConnectionSearch(world, {
    origin: iata(originCity),
    destination: iata(destinationCity),
    maxStops: String(maxStops),
  });
}

When(
  'der Urlaubsplaner Verbindungen von {word} nach {word} mit maximal einem Stopp sucht',
  async function (originCity, destinationCity) {
    await runConnectionSearch(this, originCity, destinationCity, 1);
  },
);

When(
  'der Urlaubsplaner Verbindungen von {word} nach {word} mit maximal null Stopps sucht',
  async function (originCity, destinationCity) {
    await runConnectionSearch(this, originCity, destinationCity, 0);
  },
);

When(
  'der Urlaubsplaner Verbindungen von {word} nach {word} mit maximal zwei Stopps sucht',
  async function (originCity, destinationCity) {
    await runConnectionSearch(this, originCity, destinationCity, 2);
  },
);

Then(
  'zeigt die Anwendung {word} als Stopp und kennzeichnet den zweiten Flug als {string}',
  function (hubCity, provenance) {
    const entry = this.connectionSearchResult?.oneStop.find(
      (candidate) => candidate.hub.iata === iata(hubCity),
    );
    assert.ok(entry, `Kein Ein-Stopp-Kandidat ueber ${hubCity}`);
    assert.equal(entry.first.provenance, 'direct');
    assert.equal(provenanceText(entry.second.provenance), provenance);
  },
);

Then(
  'enthaelt das Ergebnis eine Direktverbindung {word} nach {word}',
  function (originCity, destinationCity) {
    const entry = this.connectionSearchResult?.direct[0];
    assert.ok(entry);
    assert.equal(entry.leg.from.iata, iata(originCity));
    assert.equal(entry.leg.to.iata, iata(destinationCity));
    assert.ok(
      this.connectionSearchPage.text.includes('Berlin (BER) nach Dubai (DXB)'),
      'Direktverbindung fehlt auf der Seite',
    );
    assert.ok(this.connectionSearchPage.text.includes('direkt'));
    assert.ok(this.connectionSearchPage.text.includes('1.1'));
    assert.ok(this.connectionSearchPage.text.includes('Winter'));
    assert.ok(this.connectionSearchPage.text.includes('6:30 h'));
  },
);

Then(
  'enthaelt das Ergebnis eine Direktverbindung {word} nach {word} mit dem Kennzeichen {string}',
  function (originCity, destinationCity, provenance) {
    const entry = this.connectionSearchResult?.direct[0];
    assert.ok(entry);
    assert.equal(entry.leg.from.iata, iata(originCity));
    assert.equal(entry.leg.to.iata, iata(destinationCity));
    assert.equal(provenanceText(entry.leg.provenance), provenance);
    assert.ok(
      this.connectionSearchPage.text.includes('Dubai (DXB) nach Auckland (AKL)'),
      'Abgeleitete Direktverbindung fehlt auf der Seite',
    );
    assert.ok(this.connectionSearchPage.text.includes(provenance));
  },
);

Then('enthaelt das Ergebnis keine Ein-Stopp-Verbindung', function () {
  assert.equal(this.connectionSearchResult?.oneStop.length, 0);
  assert.equal(this.connectionSearchPage.text.includes('Mit einem Stopp'), false);
});

Then('meldet die Anwendung fuer die Verbindungssuche {string}', function (message) {
  assert.equal(this.connectionSearchResult?.message, message);
  assert.ok(this.connectionSearchPage.text.includes(message), `Hinweis fehlt: ${message}`);
});

function connectionSearchApp(world) {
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

async function getConnectionSearch(world, query) {
  const app = connectionSearchApp(world);
  const server = await new Promise((resolve) => {
    const started = app.listen(0, '127.0.0.1', () => resolve(started));
  });
  const port = server.address().port;
  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/connection-search?${new URLSearchParams(query).toString()}`,
    );
    return { status: response.status, text: await response.text() };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

When('der Urlaubsplaner Verbindungen mit ungueltigen Eingaben sucht', async function () {
  const cases = [
    {
      query: { origin: 'Berlin (BER)', destination: 'Berlin (BER)', maxStops: '1' },
      message: 'Start und Ziel muessen verschieden sein',
    },
    {
      query: { origin: 'Berlin (BER)', destination: 'Auckland (AKL)', maxStops: '3' },
      message: 'Maximale Stopps muessen 0, 1 oder 2 sein',
    },
    {
      query: { origin: 'Berlin (BER)', destination: 'Unbekannt (XXX)', maxStops: '1' },
      message: 'Unbekannter Flughafen: XXX (Ziel)',
    },
  ];
  const results = [];
  for (const entry of cases) {
    const response = await getConnectionSearch(this, entry.query);
    results.push({ ...response, message: entry.message });
  }
  this.connectionSearchValidation = results;
});

Then('lehnt die Anwendung jede Verbindungssuche mit einem Hinweis ab', function () {
  assert.ok(this.connectionSearchValidation.length > 0);
  for (const entry of this.connectionSearchValidation) {
    assert.equal(entry.status, 422);
    assert.ok(entry.text.includes(entry.message), `Hinweis fehlt: ${entry.message}`);
  }
});

Then('enthaelt das Ergebnis eine Verbindung ueber Amsterdam und Singapur', function () {
  const entry = this.connectionSearchResult?.twoStop.find(
    (candidate) => candidate.firstHub.iata === 'AMS' && candidate.secondHub.iata === 'SIN',
  );
  assert.ok(entry, 'Zwei-Stopp-Verbindung ueber AMS und SIN fehlt');
  assert.ok(this.connectionSearchPage.text.includes('Mit zwei Stopps'));
  assert.ok(this.connectionSearchPage.text.includes('Amsterdam (AMS)'));
  assert.ok(this.connectionSearchPage.text.includes('Singapore (SIN)'));
});

Then('enthaelt das Ergebnis keine Zwei-Stopp-Verbindung', function () {
  assert.equal(this.connectionSearchResult?.twoStop.length, 0);
  assert.equal(this.connectionSearchPage.text.includes('Mit zwei Stopps'), false);
});
