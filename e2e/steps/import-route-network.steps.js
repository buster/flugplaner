import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

Given('ein Abfragekontingent von {int} Anfragen existiert', async function (max) {
  await this.page.goto('/settings/quota');
  await this.page.getByLabel('Monatliches Abfragekontingent').fill(String(max));
  await this.page.getByRole('button', { name: 'Kontingent speichern' }).click();
  await expect(this.page.getByText(`0 von ${max} Anfragen im laufenden Monat`)).toBeVisible();
});

function isoFromGerman(value) {
  const [day, month, year] = value.split('.');
  return `${year}-${month}-${day}`;
}

When(
  'der Betreiber das Streckennetz fuer Berlin am {word} importiert',
  async function (date) {
    await this.page.goto('/network');
    await this.page.getByLabel('Flughafen').fill('Berlin (BER)');
    await this.page.getByLabel('Stichtag').fill(isoFromGerman(date));
    await this.page.waitForTimeout(400);
    await this.page.getByRole('button', { name: 'Strecken importieren' }).click();
  },
);

Then(
  'zeigt die Anwendung die Ziele Doha und Bangkok mit Airline, taeglichen Fluegen und Saison Sommer',
  async function () {
    const doha = this.page.getByRole('row', { name: /Doha \(DOH\)/ });
    const bangkok = this.page.getByRole('row', { name: /Bangkok \(BKK\)/ });
    await expect(doha).toContainText('Qatar Airways');
    await expect(doha).toContainText('1.4');
    await expect(doha).toContainText('Sommer');
    await expect(bangkok).toContainText('Thai Airways');
    await expect(bangkok).toContainText('2.0');
    await expect(bangkok).toContainText('Sommer');
  },
);
