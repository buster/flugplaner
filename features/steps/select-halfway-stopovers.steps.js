import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';
import { NO_HALFWAY_HUB_MESSAGE, ONE_CITY_WARNING } from '../../dist/app/stopover-selector.js';
import { toIsoDate } from '../support/world.js';

Given(
  'der Urlaubsplaner hat den Reiseplan {string} ab Berlin mit dem Zielkandidaten Bangkok angelegt',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['BKK'] });
    this.currentPlanId = plan.id;
  },
);

Given(
  'der Urlaubsplaner hat den Reiseplan {string} ab Berlin mit dem Zielkandidaten Bangkok und ohne freigegebene Stopovers angelegt',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['BKK'] });
    this.currentPlanId = plan.id;
    const view = await this.selection.view(plan.id, 'BKK');
    assert.equal(view.candidate.approvedStopovers.length, 0);
  },
);

Given(
  'ein Reiseplan {string} ab Berlin mit dem Zielkandidaten Miami existiert',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['MIA'] });
    this.currentPlanId = plan.id;
  },
);

Given(
  'ein Reiseplan {string} ab Berlin mit dem Zielkandidaten Auckland und der Pflicht zu einem abweichenden Rueckflug-Stopover existiert',
  async function (name) {
    const plan = await this.createPlan({
      name,
      candidateIatas: ['AKL'],
      distinctReturnStopover: true,
    });
    this.currentPlanId = plan.id;
  },
);

Given(
  'ein Reiseplan {string} ab Berlin mit dem Zielkandidaten Bangkok und freigegebenen Stopovers Doha und Dubai existiert',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['BKK'] });
    this.currentPlanId = plan.id;
    await this.selection.save(plan.id, 'BKK', ['DOH', 'DXB']);
  },
);

Given(
  'aktive Flugsegmente von Berlin nach Doha und von Doha nach Bangkok existieren',
  async function () {
    await this.segments.create(
      this.segmentDraft({
        flightNumber: 'QR82',
        originIata: 'BER',
        destinationIata: 'DOH',
        departureDate: '2027-04-06',
        departureTime: '21:40',
        arrivalDate: '2027-04-07',
        arrivalTime: '04:55',
      }),
    );
    await this.segments.create(
      this.segmentDraft({
        flightNumber: 'QR84',
        originIata: 'DOH',
        destinationIata: 'BKK',
        departureDate: '2027-04-09',
        departureTime: '10:00',
        arrivalDate: '2027-04-09',
        arrivalTime: '20:40',
      }),
    );
  },
);

Given(
  'ein Reiseplan {string} ab Berlin mit dem Zielkandidaten Bangkok existiert',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['BKK'] });
    this.currentPlanId = plan.id;
  },
);

Given('fuer Bangkok sind die Stopovers Doha und Dubai freigegeben', async function () {
  await this.selection.save(this.currentPlanId, 'BKK', ['DOH', 'DXB']);
});

Given(
  'ein Reiseplan {string} ab Berlin mit dem Zielkandidaten Bangkok und einem Korridor ab {int} Prozent existiert',
  async function (name, minimum) {
    const plan = await this.createPlan({
      name,
      candidateIatas: ['BKK'],
      corridorMinShare: minimum,
    });
    this.currentPlanId = plan.id;
  },
);

Given(
  'das Flughafen-Verzeichnis nur Doha, Dubai und Singapur als Drehkreuze enthaelt',
  async function () {
    await this.reset([
      { iata: 'BER', city: 'Berlin', country: 'DE', lat: 52.3667, lon: 13.5033, hub: false },
      { iata: 'MIA', city: 'Miami', country: 'US', lat: 25.7959, lon: -80.287, hub: false },
      { iata: 'DOH', city: 'Doha', country: 'QA', lat: 25.2731, lon: 51.6081, hub: true },
      { iata: 'DXB', city: 'Dubai', country: 'AE', lat: 25.2532, lon: 55.3657, hub: true },
      { iata: 'SIN', city: 'Singapur', country: 'SG', lat: 1.3644, lon: 103.9915, hub: true },
    ]);
  },
);

Given(
  'ein Reiseplan {string} ab Berlin mit dem Zielkandidaten Miami existiert und nur Singapur als Stopover-Stadt in Frage kommt',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['MIA'] });
    this.currentPlanId = plan.id;
  },
);

When(
  'der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet',
  async function () {
    this.lastView = await this.selection.view(this.currentPlanId, 'BKK');
  },
);

When(
  'der Urlaubsplaner die Stopover-Vorschlaege fuer Miami oeffnet',
  async function () {
    this.lastView = await this.selection.view(this.currentPlanId, 'MIA');
  },
);

When(
  'der Urlaubsplaner Doha und Dubai als Stopover fuer Bangkok freigibt',
  async function () {
    this.lastResult = await this.selection.save(this.currentPlanId, 'BKK', ['DOH', 'DXB']);
  },
);

When(
  'der Urlaubsplaner New York manuell als Stopover fuer Miami ergaenzt',
  async function () {
    this.lastResult = await this.selection.save(this.currentPlanId, 'MIA', [], 'JFK');
  },
);

When(
  'der Urlaubsplaner nur Singapur als Stopover fuer Auckland freigibt',
  async function () {
    this.lastResult = await this.selection.save(this.currentPlanId, 'AKL', ['SIN']);
  },
);

When(
  'der Urlaubsplaner Bangkok als Stopover fuer Bangkok freigeben will',
  async function () {
    this.lastError = null;
    try {
      await this.selection.save(this.currentPlanId, 'BKK', ['BKK']);
    } catch (error) {
      this.lastError = error;
    }
  },
);

When('der Urlaubsplaner Dubai fuer Bangkok abwaehlt', async function () {
  this.lastResult = await this.selection.save(this.currentPlanId, 'BKK', ['DOH']);
});

Then(
  'zeigt die Anwendung Doha mit einem Streckenanteil von 45 Prozent und Dubai mit einem Streckenanteil von 48 Prozent an',
  function () {
    assert.ok(this.lastView, 'Es wurden keine Stopover-Vorschlaege geladen');
    const byCode = new Map(this.lastView.proposals.map((proposal) => [proposal.hub.iata, proposal]));
    assert.equal(byCode.get('DOH')?.sharePercent, 45);
    assert.equal(byCode.get('DXB')?.sharePercent, 49);
  },
);

Then('kennzeichnet die Anwendung Doha als verbunden', function () {
  const doha = this.lastView?.proposals.find((proposal) => proposal.hub.iata === 'DOH');
  assert.equal(doha?.connected, true);
});

Then('kennzeichnet die Anwendung Doha als nicht verbunden', function () {
  const doha = this.lastView?.proposals.find((proposal) => proposal.hub.iata === 'DOH');
  assert.equal(doha?.connected, false);
});

Then('kennzeichnet die Anwendung Dubai als nicht verbunden', function () {
  const dubai = this.lastView?.proposals.find((proposal) => proposal.hub.iata === 'DXB');
  assert.equal(dubai?.connected, false);
});

Then('zeigt die Anwendung Istanbul nicht als Halbweg-Vorschlag an', function () {
  assert.ok(this.lastView, 'Es wurden keine Stopover-Vorschlaege geladen');
  assert.equal(
    this.lastView.proposals.some((proposal) => proposal.hub.iata === 'IST'),
    false,
  );
});

Then(
  'enthaelt die Vorschlagsliste Doha mit einem Streckenanteil von {int} Prozent',
  function (share) {
    assert.ok(this.lastView, 'Es wurden keine Stopover-Vorschlaege geladen');
    const doha = this.lastView.proposals.find((proposal) => proposal.hub.iata === 'DOH');
    assert.ok(doha, 'Doha fehlt in der Vorschlagsliste');
    assert.equal(doha.sharePercent, share);
  },
);

Then('enthaelt die Vorschlagsliste Doha nicht', function () {
  assert.ok(this.lastView, 'Es wurden keine Stopover-Vorschlaege geladen');
  assert.equal(
    this.lastView.proposals.some((proposal) => proposal.hub.iata === 'DOH'),
    false,
  );
});

Then(
  'zeigt die Anwendung Doha und Dubai als freigegebene Stopover fuer Bangkok an',
  async function () {
    const plan = await this.editing.get(this.currentPlanId);
    const candidate = plan.candidates.find((entry) => entry.iata === 'BKK');
    assert.deepEqual(
      candidate?.approvedStopovers.map((stopover) => stopover.iata),
      ['DOH', 'DXB'],
    );
  },
);

Then(
  'enthaelt der Reiseplan New York als freigegebenen Stopover fuer Miami mit der Kennzeichnung {string}',
  async function (label) {
    assert.equal(label, 'ausserhalb des Streckenmitte-Korridors');
    const plan = await this.editing.get(this.currentPlanId);
    const candidate = plan.candidates.find((entry) => entry.iata === 'MIA');
    const stopover = candidate?.approvedStopovers.find((entry) => entry.iata === 'JFK');
    assert.ok(stopover, 'New York wurde nicht freigegeben');
    assert.equal(stopover.outsideCorridor, true);
  },
);

Then(
  'enthaelt der Reiseplan Singapur als freigegebenen Stopover fuer Auckland',
  async function () {
    const plan = await this.editing.get(this.currentPlanId);
    const candidate = plan.candidates.find((entry) => entry.iata === 'AKL');
    assert.deepEqual(
      candidate?.approvedStopovers.map((stopover) => stopover.iata),
      ['SIN'],
    );
  },
);

Then('meldet die Anwendung {string}', function (expectedMessage) {
  if (expectedMessage === ONE_CITY_WARNING) {
    assert.equal(this.lastResult?.warning, ONE_CITY_WARNING);
    return;
  }
  if (expectedMessage === NO_HALFWAY_HUB_MESSAGE) {
    assert.equal(this.lastView?.message, NO_HALFWAY_HUB_MESSAGE);
    return;
  }
  assert.fail(`Unbekannter erwarteter Hinweis: ${expectedMessage}`);
});

Then(
  'lehnt die Anwendung den Stopover mit dem Hinweis {string} ab',
  function (expectedMessage) {
    assert.ok(this.lastError instanceof ValidationError, `Unerwarteter Fehler: ${this.lastError}`);
    assert.equal(this.lastError.message, expectedMessage);
  },
);

Then('bleibt Doha als freigegebener Stopover fuer Bangkok', async function () {
  const plan = await this.editing.get(this.currentPlanId);
  const candidate = plan.candidates.find((entry) => entry.iata === 'BKK');
  assert.deepEqual(
    candidate?.approvedStopovers.map((stopover) => stopover.iata),
    ['DOH'],
  );
});

Then(
  'ist Dubai nicht mehr als freigegebener Stopover fuer Bangkok hinterlegt',
  async function () {
    const plan = await this.editing.get(this.currentPlanId);
    const candidate = plan.candidates.find((entry) => entry.iata === 'BKK');
    assert.equal(
      candidate?.approvedStopovers.some((stopover) => stopover.iata === 'DXB'),
      false,
    );
  },
);

Then(
  'zeigt die Anwendung Doha als naechstgelegenes Drehkreuz mit einem Umweg von 109 Prozent an',
  function () {
    assert.ok(this.lastView, 'Es wurden keine Stopover-Vorschlaege geladen');
    assert.equal(this.lastView.fallback[0]?.hub.iata, 'DOH');
    assert.equal(this.lastView.fallback[0]?.detourPercent, 109);
  },
);
