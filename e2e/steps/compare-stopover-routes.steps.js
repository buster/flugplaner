import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';
import { seedComparison } from '../support/fixtures.js';

Given(
  'ein Reiseplan mit freigegebenen Stopovers und acht Flugsegmenten existiert',
  async function () {
    this.planUrl = await seedComparison(this.page);
  },
);

When(
  'der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert',
  async function () {
    if (this.page.url().includes('/compare')) {
      return;
    }
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+\/compare/),
      this.page.getByRole('link', { name: 'Routen vergleichen' }).click(),
    ]);
  },
);

When(
  'der Urlaubsplaner den Routenvergleich nach Gesamtbewertung sortiert',
  async function () {
    if (!this.page.url().includes('/compare')) {
      await Promise.all([
        this.page.waitForURL(/\/plans\/[0-9a-f-]+\/compare/),
        this.page.getByRole('link', { name: 'Routen vergleichen' }).click(),
      ]);
    }
    await Promise.all([
      this.page.waitForURL(/sort=score/),
      this.page.getByRole('link', { name: 'Nach Gesamtbewertung sortieren' }).click(),
    ]);
  },
);

Then(
  'steht die Route ueber Doha hin und Dubai zurueck an erster Stelle',
  async function () {
    const first = this.page.locator('main table tbody tr').first();
    await expect(first.getByRole('cell').nth(1)).toHaveText('DOH');
    await expect(first.getByRole('cell').nth(2)).toHaveText('DXB');
    await expect(first).toContainText('6000 EUR');
  },
);

Then(
  'steht die Route ueber Dubai hin und Doha zurueck an erster Stelle',
  async function () {
    const first = this.page.locator('main table tbody tr').first();
    await expect(first.getByRole('cell').nth(1)).toHaveText('DXB');
    await expect(first.getByRole('cell').nth(2)).toHaveText('DOH');
    await expect(first).toContainText('100 Prozent');
  },
);
