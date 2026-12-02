import { expect } from '@playwright/test';
import { When, Then } from '@cucumber/cucumber';
import { airportText } from '../support/fixtures.js';

When(
  'der Urlaubsplaner ein Flugsegment fuer Qatar Airways QR82 von Berlin nach Doha am 06.04.2027 um 21:40 mit Ankunft am 07.04.2027 um 04:55 fuer 430 EUR pro Person anlegt',
  async function () {
    await this.page.goto('/segments');
    await this.page.getByLabel('Airline').fill('Qatar Airways');
    await this.page.getByLabel('Flugnummer').fill('QR82');
    await this.page.getByLabel('Startort').fill(airportText('BER'));
    await this.page.getByLabel('Zielflughafen').fill(airportText('DOH'));
    await this.page.getByLabel('Abflugdatum').fill('2027-04-06');
    await this.page.getByLabel('Abflugzeit').fill('21:40');
    await this.page.getByLabel('Ankunftsdatum').fill('2027-04-07');
    await this.page.getByLabel('Ankunftszeit').fill('04:55');
    await this.page.getByLabel('Preis', { exact: true }).fill('430');
    await this.page.getByLabel('Waehrung').fill('EUR');
    await Promise.all([
      this.page.waitForURL(/\/segments$/),
      this.page.getByRole('button', { name: 'Flugsegment speichern' }).click(),
    ]);
  },
);

Then(
  'zeigt die Anwendung das Flugsegment Qatar Airways QR82 von Berlin nach Doha mit einem Preis von 430 EUR pro Person',
  async function () {
    const row = this.page.getByRole('row', { name: /QR82/ });
    await expect(row).toContainText('Berlin (BER) nach Doha (DOH)');
    await expect(row).toContainText('430 EUR pro Person');
  },
);
