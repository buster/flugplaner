import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';

Given(
  'kein Wochenflugplan fuer Qatar Airways von Berlin nach {word} existiert',
  async function (destination) {
    const destinationCode = destination === 'Berlin' ? 'BER' : 'DOH';
    const schedules = await this.weekly.list(true);
    assert.equal(
      schedules.some((schedule) => schedule.origin.iata === 'BER' && schedule.destination.iata === destinationCode),
      false,
    );
  },
);

When(
  'der Urlaubsplaner einen Wochenflugplan fuer Qatar Airways von Berlin nach Doha ohne Wochentag anlegen will',
  async function () {
    await this.attemptCreateWeekly({ weekdays: [] });
  },
);

When(
  'der Urlaubsplaner einen Wochenflugplan fuer Qatar Airways von Berlin nach Berlin anlegen will',
  async function () {
    await this.attemptCreateWeekly({ destinationIata: 'BER' });
  },
);

Then('lehnt die Anwendung den Wochenflugplan mit dem Hinweis {string} ab', function (message) {
  assert.ok(this.lastError instanceof ValidationError, `Unerwarteter Fehler: ${this.lastError}`);
  assert.equal(this.lastError.message, message);
});

Given(
  'ein Wochenflugplan fuer Qatar Airways von Berlin nach Doha existiert',
  async function () {
    this.currentScheduleId = (await this.weekly.create(this.weeklyDraft())).id;
  },
);

When('der Urlaubsplaner den Wochenflugplan archiviert', async function () {
  const schedule = await this.weekly.find(this.currentScheduleId);
  await this.weekly.update(
    schedule.id,
    this.weeklyDraft({
      airline: schedule.airline,
      originIata: schedule.origin.iata,
      destinationIata: schedule.destination.iata,
      weekdays: schedule.weekdays,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      arrivalDayOffset: schedule.arrivalDayOffset,
      durationMinutes: schedule.durationMinutes,
      nightFlight: schedule.nightFlight,
      note: schedule.note,
    }),
    true,
  );
});

Then(
  'enthaelt die aktive Wochenflugplan-Liste keinen Eintrag fuer Qatar Airways von Berlin nach Doha',
  async function () {
    const schedules = await this.weekly.list();
    assert.equal(schedules.length, 0);
  },
);
