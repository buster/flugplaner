import { expect } from '@playwright/test';
import { Given, Then, When } from '@cucumber/cucumber';
import { airportText } from '../support/fixtures.js';

async function createBangkokPlan(page, name) {
  await page.goto('/plans/new');
  await page.getByLabel('Name des Reiseplans').fill(name);
  await page.getByLabel('Startort').fill(airportText('BER'));
  await page.getByLabel('Frueheste Hinreise').fill('2027-03-20');
  await page.getByLabel('Spaeteste Rueckkehr').fill('2027-04-25');
  await page.getByLabel('Personenzahl').fill('4');
  await page.getByLabel('Zielkandidaten').fill(airportText('BKK'));
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+$/),
    page.getByRole('button', { name: 'Reiseplan speichern' }).click(),
  ]);
  return page.url().split('/').pop();
}

async function openBangkokStopovers(page) {
  const card = page.locator('.card', { hasText: 'Bangkok (BKK)' });
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+\/stopovers\/BKK$/),
    card.getByRole('link', { name: 'Stopovers waehlen' }).click(),
  ]);
}

Given(
  'der Urlaubsplaner hat den Reiseplan {string} ab Berlin mit dem Zielkandidaten Bangkok angelegt',
  async function (name) {
    this.currentPlanId = await createBangkokPlan(this.page, name);
  },
);

Given(
  'der Urlaubsplaner hat den Reiseplan {string} ab Berlin mit dem Zielkandidaten Bangkok und ohne freigegebene Stopovers angelegt',
  async function (name) {
    this.currentPlanId = await createBangkokPlan(this.page, name);
    await expect(this.page.getByText('Noch keine Stopover-Stadt freigegeben.')).toBeVisible();
  },
);

When(
  'der Urlaubsplaner die Stopover-Vorschlaege fuer Bangkok oeffnet',
  async function () {
    await openBangkokStopovers(this.page);
  },
);

Then(
  'zeigt die Anwendung Doha mit einem Streckenanteil von 45 Prozent und Dubai mit einem Streckenanteil von 48 Prozent an',
  async function () {
    const doha = this.page.getByRole('row', { name: /Doha \(DOH\)/ });
    const dubai = this.page.getByRole('row', { name: /Dubai \(DXB\)/ });
    await expect(doha).toContainText('45 Prozent');
    await expect(dubai).toContainText('48 Prozent');
  },
);

Then('zeigt die Anwendung Istanbul nicht als Halbweg-Vorschlag an', async function () {
  await expect(this.page.getByRole('row', { name: /Istanbul/ })).toHaveCount(0);
});

Then('zeigt die Anwendung fuer Doha keine Verbindung im Bestand an', async function () {
  const row = this.page.getByRole('row', { name: /Doha \(DOH\)/ });
  await expect(row).toContainText('keine Verbindung im Bestand');
});

When(
  'der Urlaubsplaner Doha und Dubai als Stopover fuer Bangkok freigibt',
  async function () {
    await openBangkokStopovers(this.page);
    await this.page.getByRole('checkbox', { name: 'Doha (DOH)' }).check();
    await this.page.getByRole('checkbox', { name: 'Dubai (DXB)' }).check();
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+(\?.*)?$/),
      this.page.getByRole('button', { name: 'Stopover speichern' }).click(),
    ]);
  },
);

Then(
  'zeigt die Anwendung Doha und Dubai als freigegebene Stopover fuer Bangkok an',
  async function () {
    const card = this.page.locator('.card', { hasText: 'Bangkok (BKK)' });
    await expect(card.locator('ul.plain').getByText('Doha (DOH)')).toBeVisible();
    await expect(card.locator('ul.plain').getByText('Dubai (DXB)')).toBeVisible();
  },
);
