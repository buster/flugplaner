import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';
import { airportText } from '../support/fixtures.js';

async function createAucklandPlan(page, name) {
  await page.goto('/plans/new');
  await page.getByLabel('Name des Reiseplans').fill(name);
  await page.getByLabel('Startort').fill(airportText('BER'));
  await page.getByLabel('Frueheste Hinreise').fill('2027-02-01');
  await page.getByLabel('Spaeteste Rueckkehr').fill('2027-03-14');
  await page.getByLabel('Personenzahl').fill('3');
  await page.getByLabel('Zielkandidaten').fill(airportText('AKL'));
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+$/),
    page.getByRole('button', { name: 'Reiseplan speichern' }).click(),
  ]);
  return page.url().split('/').pop();
}

Given(
  'der Urlaubsplaner hat den Reiseplan {string} ab Berlin mit dem Zielkandidaten Auckland angelegt',
  async function (name) {
    this.currentPlanId = await createAucklandPlan(this.page, name);
  },
);

When(
  'der Urlaubsplaner die erreichbare Stopover-Stadt Dubai fuer Auckland auswaehlt',
  async function () {
    await this.page.goto(`/plans/${this.currentPlanId}`);
    const card = this.page.locator('.card', { hasText: 'Auckland (AKL)' });
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+\/stopovers\/AKL$/),
      card.getByRole('link', { name: 'Stopovers waehlen' }).click(),
    ]);
    const row = this.page.getByRole('row', { name: /Dubai \(DXB\)/ });
    await expect(row).toContainText('verbunden (abgeleitet)');
    await this.page.getByRole('checkbox', { name: 'Dubai (DXB)' }).check();
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+(\?.*)?$/),
      this.page.getByRole('button', { name: 'Stopover speichern' }).click(),
    ]);
  },
);

Then(
  'zeigt die Anwendung Dubai als freigegebene Stopover fuer Auckland an',
  async function () {
    const card = this.page.locator('.card', { hasText: 'Auckland (AKL)' });
    await expect(card.getByText('Dubai (DXB)')).toBeVisible();
    await this.page.goto(`/plans/${this.currentPlanId}/stopovers/AKL`);
    const row = this.page.getByRole('row', { name: /Dubai \(DXB\)/ });
    await expect(row).toContainText('verbunden (abgeleitet)');
    await expect(this.page.getByRole('checkbox', { name: 'Dubai (DXB)' })).toBeChecked();
  },
);
