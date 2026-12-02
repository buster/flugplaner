import { expect } from '@playwright/test';
import { Given, Then, When } from '@cucumber/cucumber';
import { airportText } from '../support/fixtures.js';

function isoFromGerman(germanDate) {
  const [day, month, year] = germanDate.split('.');
  return `${year}-${month}-${day}`;
}

async function fillPlanForm(page, options) {
  await page.goto('/plans/new');
  await page.getByLabel('Name des Reiseplans').fill(options.name);
  await page.getByLabel('Startort').fill(airportText('BER'));
  await page.getByLabel('Frueheste Hinreise').fill(isoFromGerman(options.departure ?? '20.03.2027'));
  await page.getByLabel('Spaeteste Rueckkehr').fill(isoFromGerman(options.returnDate ?? '25.04.2027'));
  await page.getByLabel('Personenzahl').fill(String(options.travelers ?? 4));
  await page.getByLabel('Zielkandidaten').fill(options.candidates.map(airportText).join(', '));
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+$/),
    page.getByRole('button', { name: 'Reiseplan speichern' }).click(),
  ]);
}

When(
  'der Urlaubsplaner einen neuen Reiseplan {string} ab Berlin fuer {int} Personen vom {word} bis {word} mit den Zielkandidaten Miami, Bangkok und Auckland anlegt',
  async function (name, travelers, departure, returnDate) {
    await fillPlanForm(this.page, {
      name,
      travelers,
      departure,
      returnDate,
      candidates: ['MIA', 'BKK', 'AKL'],
    });
  },
);

Given(
  'der Urlaubsplaner hat den Reiseplan {string} mit Rueckkehr bis {word} angelegt',
  async function (name, returnDate) {
    await fillPlanForm(this.page, {
      name,
      returnDate,
      candidates: ['MIA'],
    });
  },
);

When(
  'der Urlaubsplaner das Rueckkehrdatum des Reiseplans auf {word} aendert',
  async function (returnDate) {
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+\/edit$/),
      this.page.getByRole('link', { name: 'Bearbeiten' }).click(),
    ]);
    await this.page.getByLabel('Spaeteste Rueckkehr').fill(isoFromGerman(returnDate));
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+$/),
      this.page.getByRole('button', { name: 'Reiseplan speichern' }).click(),
    ]);
  },
);

Then(
  'zeigt die Anwendung den Reiseplan {string} mit Startort Berlin, {int} Personen und den Zielkandidaten Miami, Bangkok und Auckland',
  async function (name, travelers) {
    await expect(this.page.getByRole('heading', { name, level: 1 })).toBeVisible();
    await expect(this.page.getByRole('cell', { name: 'Berlin (BER)' })).toBeVisible();
    await expect(this.page.getByRole('cell', { name: `${travelers} Personen` })).toBeVisible();
    for (const city of ['Miami (MIA)', 'Bangkok (BKK)', 'Auckland (AKL)']) {
      await expect(this.page.getByRole('heading', { name: city })).toBeVisible();
    }
  },
);

Then(
  'zeigt die Anwendung den Reiseplan {string} mit Rueckkehr bis {word}',
  async function (name, returnDate) {
    await expect(this.page.getByRole('heading', { name, level: 1 })).toBeVisible();
    await expect(this.page.getByRole('cell', { name: `20.03.2027 bis ${returnDate}` })).toBeVisible();
  },
);
