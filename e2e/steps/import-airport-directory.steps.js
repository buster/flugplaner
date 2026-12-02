import { expect } from '@playwright/test';
import { When, Then } from '@cucumber/cucumber';

When('der Betreiber den Flughafenimport startet', async function () {
  await this.page.goto('/settings/airports');
  await this.page.getByRole('button', { name: 'Flughaefen importieren' }).click();
});

Then('meldet die Anwendung drei importierte Flughaefen', async function () {
  await expect(this.page.getByText('3 neu, 0 aktualisiert')).toBeVisible();
});

Then(
  'findet die serverseitige Suche nach {string} den Flughafen Test City \\(TST\\)',
  async function (query) {
    await this.page.goto('/plans/new');
    await this.page.getByLabel('Startort').fill(query);
    const result = this.page.getByRole('button', { name: 'Test City (TST)' });
    await expect(result).toBeVisible();
    await result.click();
    await expect(this.page.getByLabel('Startort')).toHaveValue('Test City (TST)');
  },
);

Then(
  'zeigt die Flughafensuche Region {string} und den Link {string} fuer Test City',
  async function (region, link) {
    await this.page.goto('/settings/airports?q=Test%20City');
    const row = this.page.getByRole('row', { name: /Test City/ });
    await expect(row).toContainText(region);
    await expect(row.getByRole('link', { name: 'Homepage' })).toHaveAttribute('href', link);
  },
);
