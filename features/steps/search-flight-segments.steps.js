import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { toIsoDate } from '../support/world.js';

Given(
  'ein Reiseplan mit Zielkandidat Bangkok und ein Abfragekontingent von {int} Anfragen existiert',
  async function (max) {
    const plan = await this.createPlan({ candidateIatas: ['BKK'], latestReturn: '2027-04-28' });
    this.comparisonPlan = plan;
    await this.search.configure(max);
  },
);

Given('ein Reiseplan mit Zielkandidat Bangkok existiert', async function () {
  this.comparisonPlan = await this.createPlan({ candidateIatas: ['BKK'], latestReturn: '2027-04-28' });
});

Given('ein Abfragekontingent von {int} Anfragen existiert', async function (max) {
  await this.search.configure(max);
});

Given(
  'ein manuelles Flugsegment und ein fehlschlagender Anbieter existieren',
  async function () {
    this.manualSegment = await this.segments.create(
      this.segmentDraft({ flightNumber: 'QR82', note: 'manuell' }),
    );
    await this.search.configure(10);
    const plan = await this.createPlan({ candidateIatas: ['BKK'], latestReturn: '2027-04-28' });
    this.comparisonPlan = plan;
  },
);

Given(
  'ein Wochenflugplan Berlin nach Bangkok an Dienstag, Donnerstag und Samstag und ein Abfragekontingent von {int} Anfragen existieren',
  async function (max) {
    await this.weekly.create(
      this.weeklyDraft({
        destinationIata: 'BKK',
        weekdays: ['DI', 'DO', 'SA'],
        departureTime: '21:40',
        arrivalTime: '12:00',
        arrivalDayOffset: 1,
        durationMinutes: 860,
      }),
    );
    await this.search.configure(max);
  },
);

When(
  'der Urlaubsplaner fuer Berlin nach Bangkok vom {word} bis {word} ohne Wochenfilter sucht',
  async function (from, to) {
    this.lastSearch = await this.search.search(this.comparisonPlan.id, {
      originIata: 'BER',
      destinationIata: 'BKK',
      from: toIsoDate(from),
      to: toIsoDate(to),
      weeklyFilter: false,
    });
  },
);

When(
  'der Urlaubsplaner fuer Berlin nach Bangkok vom {word} bis {word} sucht',
  async function (from, to) {
    this.lastSearch = await this.search.search(this.comparisonPlan.id, {
      originIata: 'BER',
      destinationIata: 'BKK',
      from: toIsoDate(from),
      to: toIsoDate(to),
      weeklyFilter: false,
    });
  },
);

When(
  'der Urlaubsplaner fuer Berlin nach Bangkok vom {word} bis {word} mit Wochenfilter sucht',
  async function (from, to) {
    this.lastSearch = await this.search.search(this.comparisonPlan.id, {
      originIata: 'BER',
      destinationIata: 'BKK',
      from: toIsoDate(from),
      to: toIsoDate(to),
      weeklyFilter: true,
    });
  },
);

When('der Urlaubsplaner eine automatische Suche startet', async function () {
  this.lastSearch = await this.failingSearch.search(this.comparisonPlan.id, {
    originIata: 'BER',
    destinationIata: 'BKK',
    from: '2027-04-01',
    to: '2027-04-02',
    weeklyFilter: false,
  });
});

Then(
  'zeigt die Anwendung drei uebernommene Flugsegmente und drei verbrauchte Anfragen',
  function () {
    assert.equal(this.lastSearch?.created, 3);
    assert.equal(this.lastSearch?.used, 3);
  },
);

Then(
  'meldet die Anwendung {string} und sendet keine externe Anfrage',
  async function (message) {
    assert.equal(this.lastSearch?.status, 'blocked');
    assert.equal(this.lastSearch?.message, message);
    const segments = await this.segments.list();
    assert.equal(segments.length, 0);
  },
);

Then(
  'bleibt das manuelle Flugsegment erhalten und der Suchlauf ist als fehlgeschlagen protokolliert',
  async function () {
    const segments = await this.segments.list();
    assert.equal(segments.some((segment) => segment.id === this.manualSegment.id), true);
    assert.equal(this.lastSearch?.status, 'failed');
    const state = await this.searchState.load();
    const lastRun = state.runs[state.runs.length - 1];
    assert.equal(lastRun?.status, 'failed');
  },
);

Then('zeigt die Anwendung drei verbrauchte Anfragen', function () {
  assert.equal(this.lastSearch?.used, 3);
});

Then(
  'tragen die uebernommenen Flugsegmente die Herkunft extern und einen Preis-Snapshot',
  async function () {
    const segments = await this.segments.list();
    assert.equal(segments.length, 2);
    assert.equal(segments.every((segment) => segment.source === 'external'), true);
    assert.equal(segments.every((segment) => segment.priceCapturedAt.length > 0), true);
  },
);
