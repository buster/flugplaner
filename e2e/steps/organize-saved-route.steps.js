import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';
import { saveFirstRoute, seedComparison } from '../support/fixtures.js';

Given(
  'ein Reiseplan mit acht Flugsegmenten fuer die Routenauswahl existiert',
  async function () {
    this.planUrl = await seedComparison(this.page);
  },
);

When('der Urlaubsplaner die erste Route aus dem Routenvergleich speichert', async function () {
  this.routeUrl = await saveFirstRoute(this.page);
});

Then(
  'zeigt die Anwendung die Flugroute ueber Doha hin und Dubai zurueck mit {int} EUR',
  async function (price) {
    await expect(this.page.getByRole('heading', { level: 1 })).toContainText('Flugroute');
    await expect(this.page.getByText(`${price} EUR`, { exact: false })).toBeVisible();
    await expect(this.page.getByText('Doha (DOH)', { exact: false }).first()).toBeVisible();
    await expect(this.page.getByText('Dubai (DXB)', { exact: false }).first()).toBeVisible();
  },
);
