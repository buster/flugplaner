import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';
import { draftFromPlan, toIsoDate } from '../support/world.js';

Given('kein Reiseplan mit dem Namen {string} existiert', async function (name) {
  assert.equal(await this.store.findByName(name), undefined);
});

Given('ein Reiseplan {string} existiert', async function (name) {
  const plan = await this.createPlan({ name });
  this.currentPlanId = plan.id;
});

Given(
  'ein Reiseplan {string} mit den Zielkandidaten Miami und Bangkok existiert',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['MIA', 'BKK'] });
    this.currentPlanId = plan.id;
  },
);

Given('fuer Miami sind die Stopovers Ponta Delgada und New York freigegeben', async function () {
  await this.selection.save(this.currentPlanId, 'MIA', ['PDL', 'JFK']);
});

When(
  'der Urlaubsplaner einen Reiseplan {string} mit Startdatum {word} und Enddatum {word} anlegen will',
  async function (name, start, end) {
    await this.attemptCreate({
      name,
      earliestDeparture: toIsoDate(start),
      latestReturn: toIsoDate(end),
    });
  },
);

When(
  'der Urlaubsplaner einen Reiseplan {string} mit 0 Personen anlegen will',
  async function (name) {
    await this.attemptCreate({ name, travelers: 0 });
  },
);

When(
  'der Urlaubsplaner einen Reiseplan {string} ab Berlin mit dem Zielkandidaten Berlin anlegen will',
  async function (name) {
    await this.attemptCreate({ name, originIata: 'BER', candidateIatas: ['BER'] });
  },
);

When('der Urlaubsplaner einen Reiseplan ohne Namen anlegen will', async function () {
  await this.attemptCreate({ name: '   ' });
});

When(
  'der Urlaubsplaner einen Reiseplan {string} ohne Zielkandidaten anlegen will',
  async function (name) {
    await this.attemptCreate({ name, candidateIatas: [] });
  },
);

When(
  'der Urlaubsplaner einen Reiseplan {string} mit Mindest-Reisedauer {int} und Hoechst-Reisedauer {int} Tagen anlegen will',
  async function (name, minimum, maximum) {
    await this.attemptCreate({ name, minTripDays: minimum, maxTripDays: maximum });
  },
);

When(
  'der Urlaubsplaner einen Reiseplan {string} ab dem Flughafen XYZ anlegen will',
  async function (name) {
    await this.attemptCreate({ name, originIata: 'XYZ' });
  },
);

When('der Urlaubsplaner einen zweiten Reiseplan {string} anlegen will', async function (name) {
  await this.attemptCreate({ name });
});

When(
  'der Urlaubsplaner einen Reiseplan {string} mit einem Stopover-Aufenthalt von {int} bis {int} Stunden anlegen will',
  async function (name, minimum, maximum) {
    await this.attemptCreate({ name, stopoverMinHours: minimum, stopoverMaxHours: maximum });
  },
);

When(
  'der Urlaubsplaner einen Reiseplan {string} mit einem Streckenmitte-Korridor von {int} bis {int} Prozent anlegen will',
  async function (name, minimum, maximum) {
    await this.attemptCreate({ name, corridorMinShare: minimum, corridorMaxShare: maximum });
  },
);

When('der Urlaubsplaner den Zielkandidaten Miami entfernt', async function () {
  const plan = await this.editing.get(this.currentPlanId);
  const remaining = plan.candidates
    .map((candidate) => candidate.iata)
    .filter((iata) => iata !== 'MIA');
  await this.editing.update(plan.id, draftFromPlan(plan, { candidateIatas: remaining }));
});

Then(
  'lehnt die Anwendung den Reiseplan mit dem Hinweis {string} ab',
  function (expectedMessage) {
    assert.ok(this.lastError, 'Es wurde kein Fehler ausgeloest');
    assert.ok(this.lastError instanceof ValidationError, `Unerwarteter Fehler: ${this.lastError}`);
    assert.equal(this.lastError.message, expectedMessage);
  },
);

Then('existiert kein Reiseplan mit dem Namen {string}', async function (name) {
  assert.equal(await this.store.findByName(name), undefined);
});

Then('existiert genau ein Reiseplan mit dem Namen {string}', async function (name) {
  const plans = await this.editing.list();
  assert.equal(plans.filter((plan) => plan.name === name).length, 1);
});

Then('enthaelt der Reiseplan nur noch den Zielkandidaten Bangkok', async function () {
  const plan = await this.editing.get(this.currentPlanId);
  assert.deepEqual(
    plan.candidates.map((candidate) => candidate.iata),
    ['BKK'],
  );
});

Then('enthaelt der Reiseplan keine Stopover-Freigaben fuer Miami', async function () {
  const plan = await this.editing.get(this.currentPlanId);
  assert.equal(
    plan.candidates.some((candidate) => candidate.iata === 'MIA'),
    false,
  );
});
