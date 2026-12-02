import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { planStopoverPatterns } from '../../dist/domain/stopover-patterns.js';
import { createApp } from '../../dist/web/app.js';
import { toIsoDate } from '../support/world.js';

function point(iata, city) {
  return { iata, city, lat: 0, lon: 0 };
}

function pattern(id, airline, origin, destination, weekdays, departureTime, arrivalTime) {
  return {
    id,
    airline,
    origin: point(origin[0], origin[1]),
    destination: point(destination[0], destination[1]),
    weekdays,
    departureTime,
    arrivalTime,
    arrivalDayOffset: 0,
    durationMinutes: 0,
    nightFlight: departureTime >= '22:00' || departureTime <= '05:59',
    note: '',
    archived: false,
  };
}

Given(
  'die Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren',
  function () {
    this.stopoverSchedules = [
      pattern('outbound', 'Qatar Airways', ['AKL', 'Auckland'], ['DOH', 'Doha'], ['DI'], '18:00', '23:55'),
      pattern('inbound', 'Qatar Airways', ['DOH', 'Doha'], ['BER', 'Berlin'], ['DO'], '02:00', '06:30'),
    ];
  },
);

Given(
  'keine Wochenmuster fuer Auckland nach Doha und Doha nach Berlin existieren',
  function () {
    this.stopoverSchedules = [];
  },
);

Given(
  'zwei Muster Auckland nach Doha am Dienstag und Doha nach Berlin am Donnerstag existieren',
  function () {
    this.stopoverSchedules = [
      pattern('outbound-a', 'Qatar Airways', ['AKL', 'Auckland'], ['DOH', 'Doha'], ['DI'], '18:00', '23:55'),
      pattern('outbound-b', 'Emirates', ['AKL', 'Auckland'], ['DOH', 'Doha'], ['DI'], '18:00', '23:55'),
      pattern('inbound', 'Qatar Airways', ['DOH', 'Doha'], ['BER', 'Berlin'], ['DO'], '02:00', '06:30'),
    ];
  },
);

When(
  'der Urlaubsplaner die Kandidaten ab dem {word} fuer {int} bis {int} Tage berechnet',
  function (date, minDays, maxDays) {
    this.stopoverResult = planStopoverPatterns({
      schedules: this.stopoverSchedules,
      origin: 'AKL',
      hub: 'DOH',
      destination: 'BER',
      startDate: toIsoDate(date),
      weeks: 8,
      minDays,
      maxDays,
    });
  },
);

Then(
  'enthaelt der Kandidat den Hinflug am {word} und den Rueckflug am {word} mit {int} Aufenthaltstagen',
  function (outboundDate, returnDate, stayDays) {
    const candidate = this.stopoverResult?.candidates.find(
      (entry) =>
        entry.outboundDate === toIsoDate(outboundDate) && entry.returnDate === toIsoDate(returnDate),
    );
    assert.ok(candidate, `Kein Kandidat ${outboundDate} bis ${returnDate}`);
    assert.equal(candidate.stayDays, stayDays);
  },
);

Then('meldet die Anwendung fuer den Stopover {string}', function (message) {
  assert.equal(this.stopoverResult?.candidates.length, 0);
  assert.equal(this.stopoverResult?.message, message);
});

Then('enthaelt die Anwendung fuer den {word} genau einen Kandidaten', function (date) {
  const iso = toIsoDate(date);
  const count = this.stopoverResult?.candidates.filter((entry) => entry.outboundDate === iso).length;
  assert.equal(count, 1);
});

When(
  'der Urlaubsplaner Stopover-Daten mit ungueltigen Eingaben berechnet',
  async function () {
    const app = createApp({
      editing: this.editing,
      selection: this.selection,
      weekly: this.weekly,
      segments: this.segments,
      comparer: this.comparer,
      savedRoutes: this.savedRoutes,
      search: this.search,
      connections: this.connections,
      importer: this.importer,
      berImporter: this.berImporter,
      networkImporter: this.networkImporter,
      importLog: this.importLog,
      weeklyPatterns: this.weeklyPatterns,
      directory: this.directory,
    });
    const server = await new Promise((resolve) => {
      const started = app.listen(0, '127.0.0.1', () => resolve(started));
    });
    const port = server.address().port;
    const cases = [
      { values: { startDate: 'ungueltig', weeks: '8', minDays: '1', maxDays: '2' }, message: 'Bitte ein gueltiges Startdatum angeben' },
      { values: { startDate: '2027-02-15', weeks: '0', minDays: '1', maxDays: '2' }, message: 'Wochen muessen zwischen 1 und 52 liegen' },
      { values: { startDate: '2027-02-15', weeks: '8', minDays: '-1', maxDays: '2' }, message: 'Aufenthaltstage muessen zwischen 0 und 30 liegen' },
      { values: { startDate: '2027-02-15', weeks: '8', minDays: '3', maxDays: '2' }, message: 'Min. Aufenthaltstage duerfen nicht groesser als Max. Aufenthaltstage sein' },
    ];
    const results = [];
    try {
      for (const entry of cases) {
        const response = await fetch(`http://127.0.0.1:${port}/stopover-patterns`, {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            origin: 'AKL',
            hub: 'DOH',
            destination: 'BER',
            ...entry.values,
          }),
        });
        results.push({ status: response.status, text: await response.text(), message: entry.message });
      }
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
    this.stopoverValidationResponses = results;
  },
);

Then('lehnt die Anwendung jede Stopover-Berechnung mit einem Hinweis ab', function () {
  assert.ok(this.stopoverValidationResponses.length > 0);
  for (const entry of this.stopoverValidationResponses) {
    assert.equal(entry.status, 422);
    assert.ok(entry.text.includes(entry.message), `Hinweis fehlt: ${entry.message}`);
  }
});
