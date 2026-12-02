import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { planStopoverPatterns } from '../../dist/domain/stopover-patterns.js';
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
