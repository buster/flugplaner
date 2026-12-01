import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';

Given('eine gespeicherte Flugroute fuer den Reiseplan existiert', async function () {
  await this.seedSavedRoute();
});

Given('eine gespeicherte Flugroute existiert', async function () {
  await this.seedSavedRoute();
});

Given('eine teilgebuchte Flugroute existiert', async function () {
  await this.seedSavedRoute();
  this.currentSavedRoute = await this.savedRoutes.markBooked(
    this.currentSavedRoute.id,
    0,
    'QTR99A',
    'Qatar Airways',
    1045,
  );
});

When('der Urlaubsplaner die erste Route aus dem Routenvergleich speichert', async function () {
  const comparison = await this.comparer.compare(this.comparisonPlan.id, 'price');
  this.comparisonRoute = comparison.routes[0];
  this.currentSavedRoute = await this.savedRoutes.save(
    this.comparisonPlan.id,
    this.routeDraft(this.comparisonRoute),
  );
});

Then(
  'zeigt die Anwendung die Flugroute ueber Doha hin und Dubai zurueck mit {int} EUR',
  async function (price) {
    const route = await this.savedRoutes.find(this.currentSavedRoute.id);
    assert.equal(route.outboundStopover, 'DOH');
    assert.equal(route.returnStopover, 'DXB');
    assert.equal(route.totalPrice, price);
  },
);

When('der Urlaubsplaner dieselbe Route erneut speichert', async function () {
  await this.savedRoutes.save(this.comparisonPlan.id, this.routeDraft(this.comparisonRoute));
});

Then(
  'existiert genau eine Flugroute fuer diese Segmentkette',
  async function () {
    const routes = await this.savedRoutes.list(this.comparisonPlan.id);
    const key = [
      ...this.comparisonRoute.outboundSegments.map((segment) => segment.id),
      ...this.comparisonRoute.returnSegments.map((segment) => segment.id),
    ].join(',');
    assert.equal(
      routes.filter((route) => route.segments.map((segment) => segment.segmentId).join(',') === key).length,
      1,
    );
  },
);

When(
  'der Urlaubsplaner die Route als Favorit markiert und die Notiz {string} speichert',
  async function (note) {
    this.currentSavedRoute = await this.savedRoutes.updateMeta(this.currentSavedRoute.id, {
      favorite: true,
      note,
      discarded: false,
      confirm: false,
    });
  },
);

Then(
  'zeigt die Flugroute den Favoritenstatus und die Notiz {string}',
  async function (note) {
    const route = await this.savedRoutes.find(this.currentSavedRoute.id);
    assert.equal(route.favorite, true);
    assert.equal(route.note, note);
  },
);

When('der Urlaubsplaner die Route ohne Bestaetigung verwirft', async function () {
  this.lastError = null;
  try {
    await this.savedRoutes.updateMeta(this.currentSavedRoute.id, {
      favorite: false,
      note: '',
      discarded: true,
      confirm: false,
    });
  } catch (error) {
    this.lastError = error;
  }
});

Then(
  'lehnt die Anwendung das Verwerfen mit dem Hinweis {string} ab',
  function (message) {
    assert.ok(this.lastError instanceof ValidationError, `Unerwarteter Fehler: ${this.lastError}`);
    assert.equal(this.lastError.message, message);
  },
);
