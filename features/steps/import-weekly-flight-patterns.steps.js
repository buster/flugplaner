import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

function isoFromGerman(value) {
  const [day, month, year] = value.split('.');
  return `${year}-${month}-${day}`;
}

Given('ein Wochenmuster-Import fuer Auckland von heute existiert', async function () {
  await this.search.configure(50);
  await this.weeklyPatterns.import('AKL', '2027-02-15');
  this.quotaBefore = (await this.search.quota()).used;
});

When(
  'der Betreiber die Wochenmuster fuer Auckland ab dem {word} importiert',
  async function (date) {
    this.lastPatterns = await this.weeklyPatterns.import('AKL', isoFromGerman(date));
  },
);

When('der Betreiber die Wochenmuster fuer Auckland importiert', async function () {
  this.lastPatterns = await this.weeklyPatterns.import('AKL', '2027-02-15');
});

Then(
  'zeigt die Anwendung das Muster Auckland nach Doha am Dienstag um 18:00',
  async function () {
    const schedules = await this.weekly.list(true);
    const pattern = schedules.find(
      (schedule) =>
        schedule.origin.iata === 'AKL' &&
        schedule.destination.iata === 'DOH' &&
        schedule.departureTime === '18:00',
    );
    assert.ok(pattern);
    assert.equal(pattern.weekdays.includes('DI'), true);
  },
);

Then('wurden 14 FIDS-Fenster abgefragt', function () {
  assert.equal(this.lastPatterns?.calls, 14);
  assert.equal(this.fidsProvider.callCount(), 14);
});

When(
  'der Betreiber die Wochenmuster fuer Auckland ohne Neuabruf importiert',
  async function () {
    this.lastPatterns = await this.weeklyPatterns.import('AKL', '2027-02-15', false);
  },
);


