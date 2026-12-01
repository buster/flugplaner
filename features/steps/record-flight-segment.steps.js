import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';
import { toIsoDate } from '../support/world.js';

When(
  'der Urlaubsplaner ein Flugsegment fuer Qatar Airways {word} von Berlin nach Doha am {word} um {word} mit Ankunft am {word} um {word} fuer {int} EUR pro Person anlegt',
  async function (flightNumber, departure, departureTime, arrival, arrivalTime, price) {
    this.currentSegment = await this.segments.create(
      this.segmentDraft({
        flightNumber,
        departureDate: toIsoDate(departure),
        departureTime,
        arrivalDate: toIsoDate(arrival),
        arrivalTime,
        priceAmount: price,
      }),
    );
  },
);

Given(
  'kein Flugsegment fuer Qatar Airways {word} von Berlin nach Doha existiert',
  async function (flightNumber) {
    const list = await this.segments.list(true);
    assert.equal(
      list.some((segment) => segment.flightNumber === flightNumber),
      false,
    );
  },
);

When(
  'der Urlaubsplaner ein Flugsegment fuer Qatar Airways {word} von Berlin nach Doha am {word} um {word} mit Ankunft am {word} um {word} anlegen will',
  async function (flightNumber, departure, departureTime, arrival, arrivalTime) {
    await this.attemptCreateSegment({
      flightNumber,
      departureDate: toIsoDate(departure),
      departureTime,
      arrivalDate: toIsoDate(arrival),
      arrivalTime,
    });
  },
);

When(
  'der Urlaubsplaner ein Flugsegment fuer Qatar Airways {word} von Berlin nach Doha mit einem Preis von {int} EUR anlegen will',
  async function (flightNumber, price) {
    await this.attemptCreateSegment({ flightNumber, priceAmount: price });
  },
);

Then('lehnt die Anwendung das Flugsegment mit dem Hinweis {string} ab', function (message) {
  assert.ok(this.lastError instanceof ValidationError, `Unerwarteter Fehler: ${this.lastError}`);
  assert.equal(this.lastError.message, message);
});

Given(
  'ein Flugsegment fuer Qatar Airways {word} von Berlin nach Doha mit der Notiz {string} existiert',
  async function (flightNumber, note) {
    this.currentSegment = await this.segments.create(
      this.segmentDraft({ flightNumber, note }),
    );
  },
);

When(
  'der Urlaubsplaner den Preis des Flugsegments auf {int} EUR pro Person aendert',
  async function (price) {
    this.currentSegment = await this.segments.updatePrice(
      this.currentSegment.id,
      price,
      'EUR',
      'person',
    );
  },
);

Then(
  'zeigt das Flugsegment den Preis {int} EUR pro Person und die Notiz {string}',
  async function (price, note) {
    const segment = await this.segments.find(this.currentSegment.id);
    assert.equal(segment.priceAmount, price);
    assert.equal(segment.priceBasis, 'person');
    assert.equal(segment.note, note);
  },
);

Given(
  'ein Reiseplan mit freigegebenen Stopovers und Flugsegmenten existiert',
  async function () {
    await this.seedComparison();
  },
);

When('der Urlaubsplaner das Hinflugsegment Berlin nach Doha archiviert', async function () {
  const list = await this.segments.list();
  const segment = list.find(
    (entry) => entry.origin.iata === 'BER' && entry.destination.iata === 'DOH',
  );
  assert.ok(segment, 'Hinflugsegment Berlin nach Doha fehlt');
  await this.segments.archive(segment.id);
});

Then(
  'enthaelt der Routenvergleich keine Route ueber den Hinflug Berlin nach Doha',
  async function () {
    const result = await this.comparer.compare(this.comparisonPlan.id, 'price');
    assert.equal(
      result.routes.some((route) => route.outboundStopover === 'DOH'),
      false,
    );
  },
);
