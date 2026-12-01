import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';
import { saveFirstRoute, seedComparison } from '../support/fixtures.js';

Given(
  'eine gespeicherte Flugroute mit vier offenen Segmenten existiert',
  async function () {
    await seedComparison(this.page);
    this.routeUrl = await saveFirstRoute(this.page);
    await this.page.goto(this.routeUrl);
  },
);

When(
  'der Urlaubsplaner das erste Segment mit PNR QTR99A und {int} EUR als extern gebucht markiert',
  async function (amount) {
    const firstSegment = this.page.locator('main table tbody tr').first();
    await firstSegment.getByLabel('PNR').fill('QTR99A');
    await firstSegment.getByLabel('Plattform').fill('Qatar Airways');
    await firstSegment.getByLabel('Gezahlter Betrag').fill(String(amount));
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+\/routes\/[0-9a-f-]+$/),
      firstSegment.getByRole('button', { name: 'Als extern gebucht markieren' }).click(),
    ]);
  },
);

Then(
  'zeigt die Flugroute den Status teilweise gebucht \\({int} von {int}\\)',
  async function (booked, total) {
    await expect(this.page.getByText(`teilweise gebucht (${booked} von ${total})`)).toBeVisible();
  },
);
