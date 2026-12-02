import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

async function openSearch(page) {
  await page.goto('/connection-search');
  await page.getByLabel('Startort').fill('Berlin (BER)');
  await page.getByLabel('Ziel', { exact: true }).fill('Christchurch (CHC)');
  await page.getByLabel('Max. Stopps').selectOption('1');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Verbindungen suchen' }).click();
}

Given(
  'der Urlaubsplaner hat von Berlin nach Christchurch ohne Treffer gesucht',
  async function () {
    await openSearch(this.page);
    await expect(this.page.getByText('Keine Verbindung mit maximal einem Stopp')).toBeVisible();
    await expect(
      this.page.getByRole('button', { name: 'Netzwerk von Christchurch (CHC) laden' }),
    ).toBeVisible();
  },
);

When('der Urlaubsplaner das Netzwerk von Christchurch laedt', async function () {
  await this.page.getByRole('button', { name: 'Netzwerk von Christchurch (CHC) laden' }).click();
});

Then('zeigt die Anwendung Sydney als Direktziel ab Christchurch', async function () {
  await expect(this.page.getByText('Ziele ab Christchurch (CHC)')).toBeVisible();
  await expect(this.page.getByRole('row', { name: /Sydney \(SYD\)/ })).toBeVisible();
});

Given('der Urlaubsplaner hat das Netzwerk von Christchurch geladen', async function () {
  await this.page.goto('/network');
  await this.page.getByLabel('Flughafen').fill('Christchurch (CHC)');
  await this.page.getByLabel('Stichtag').fill('2027-02-15');
  await this.page.getByRole('button', { name: 'Strecken importieren' }).click();
  await expect(this.page.getByText('Ziele ab Christchurch (CHC)')).toBeVisible();
});

When('der Urlaubsplaner das Netzwerk von Sydney laedt', async function () {
  const row = this.page.getByRole('row', { name: /Sydney \(SYD\)/ });
  await row.getByRole('button', { name: 'Netzwerk laden' }).click();
});

Then('zeigt die Anwendung Melbourne als Direktziel ab Sydney', async function () {
  await expect(this.page.getByText('Ziele ab Sydney (SYD)')).toBeVisible();
  await expect(this.page.getByRole('row', { name: /Melbourne \(MEL\)/ })).toBeVisible();
});
