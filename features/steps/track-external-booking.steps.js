import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';
import { bookingStatus } from '../../dist/domain/saved-routes.js';

Given('eine gespeicherte Flugroute mit vier offenen Segmenten existiert', async function () {
  await this.seedSavedRoute();
  assert.equal(this.currentSavedRoute.segments.length, 4);
});

Given('eine Flugroute mit drei von vier gebuchten Segmenten existiert', async function () {
  await this.seedSavedRoute();
  for (const index of [0, 1, 2]) {
    this.currentSavedRoute = await this.savedRoutes.markBooked(
      this.currentSavedRoute.id,
      index,
      `PNR-${index}`,
      'Qatar Airways',
      1000,
    );
  }
});

Given('eine vollstaendig gebuchte Flugroute existiert', async function () {
  await this.seedSavedRoute();
  for (const index of [0, 1, 2, 3]) {
    this.currentSavedRoute = await this.savedRoutes.markBooked(
      this.currentSavedRoute.id,
      index,
      `PNR-${index}`,
      'Qatar Airways',
      1000,
    );
  }
});

When(
  'der Urlaubsplaner das erste Segment mit PNR QTR99A und {int} EUR als extern gebucht markiert',
  async function (amount) {
    this.currentSavedRoute = await this.savedRoutes.markBooked(
      this.currentSavedRoute.id,
      0,
      'QTR99A',
      'Qatar Airways',
      amount,
    );
  },
);

When(
  'der Urlaubsplaner das letzte offene Segment als extern gebucht markiert',
  async function () {
    this.currentSavedRoute = await this.savedRoutes.markBooked(
      this.currentSavedRoute.id,
      3,
      'SQ44B',
      'Singapore Airlines',
      900,
    );
  },
);

When('der Urlaubsplaner das letzte Segment zuruecksetzt', async function () {
  this.currentSavedRoute = await this.savedRoutes.reset(this.currentSavedRoute.id, 3);
});

When(
  'der Urlaubsplaner das erste Segment mit einem negativen Betrag buchen will',
  async function () {
    this.lastError = null;
    try {
      await this.savedRoutes.markBooked(this.currentSavedRoute.id, 0, 'X', 'X', -5);
    } catch (error) {
      this.lastError = error;
    }
  },
);

Then(
  'zeigt die Flugroute den Status teilweise gebucht \\({int} von {int}\\)',
  async function (booked, total) {
    const route = await this.savedRoutes.find(this.currentSavedRoute.id);
    const status = bookingStatus(route);
    assert.equal(status.label, 'teilweise gebucht');
    assert.equal(status.booked, booked);
    assert.equal(status.total, total);
  },
);

Then(
  'zeigt die Flugroute den Status vollstaendig gebucht \\({int} von {int}\\)',
  async function (booked, total) {
    const route = await this.savedRoutes.find(this.currentSavedRoute.id);
    const status = bookingStatus(route);
    assert.equal(status.label, 'vollstaendig gebucht');
    assert.equal(status.booked, booked);
    assert.equal(status.total, total);
  },
);

Then(
  'lehnt die Anwendung die Buchung mit dem Hinweis {string} ab',
  function (message) {
    assert.ok(this.lastError instanceof ValidationError, `Unerwarteter Fehler: ${this.lastError}`);
    assert.equal(this.lastError.message, message);
  },
);
