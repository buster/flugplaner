import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

Given('ein Netzwerkimport fuer Berlin durchgefuehrt wurde', async function () {
  await this.page.goto('/settings/quota');
  await this.page.getByLabel('Monatliches Abfragekontingent').fill('50');
  await this.page.getByRole('button', { name: 'Kontingent speichern' }).click();
  await expect(this.page.getByText('0 von 50 Anfragen im laufenden Monat')).toBeVisible();
  await this.page.goto('/network');
  await this.page.getByLabel('Flughafen').fill('Berlin (BER)');
  await this.page.getByLabel('Stichtag').fill('2027-07-15');
  await this.page.waitForTimeout(400);
  await this.page.getByRole('button', { name: 'Strecken importieren' }).click();
  await expect(this.page.getByText('Netzwerkimport BER 2027-07-15')).toBeVisible();
});

When('der Betreiber das Importprotokoll oeffnet', async function () {
  await this.page.goto('/imports');
});

Then(
  'zeigt die Anwendung den Netzwerkimport fuer Berlin mit Anzahl und Zeitpunkt',
  async function () {
    const row = this.page.getByRole('row', { name: /Streckennetz/ });
    await expect(row.getByRole('cell').nth(1)).toHaveText('Streckennetz');
    await expect(row.getByRole('cell').nth(2)).toHaveText('BER 2027-07-15');
    await expect(row.getByRole('cell').nth(3)).toHaveText('2');
  },
);
