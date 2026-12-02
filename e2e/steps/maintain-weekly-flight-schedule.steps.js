import { expect } from '@playwright/test';
import { When, Then } from '@cucumber/cucumber';
import { airportText } from '../support/fixtures.js';

When(
  'der Urlaubsplaner einen Wochenflugplan fuer Qatar Airways von Berlin nach Doha am Dienstag, Donnerstag und Samstag um 21:40 mit Ankunft 04:55 am Folgetag anlegt',
  async function () {
    await this.page.goto('/weekly-schedules');
    await this.page.getByLabel('Airline').fill('Qatar Airways');
    await this.page.getByLabel('Startort').fill(airportText('BER'));
    await this.page.getByLabel('Zielflughafen').fill(airportText('DOH'));
    await this.page.getByLabel('Dienstag').check();
    await this.page.getByLabel('Donnerstag').check();
    await this.page.getByLabel('Samstag').check();
    await this.page.getByLabel('Abflugzeit').fill('21:40');
    await this.page.getByLabel('Ankunftszeit').fill('04:55');
    await this.page.getByLabel('Ankunft am Folgetag').fill('1');
    await this.page.getByLabel('Flugdauer in Minuten').fill('375');
    await this.page.getByLabel('Nachtflug').check();
    await Promise.all([
      this.page.waitForURL(/\/weekly-schedules$/),
      this.page.getByRole('button', { name: 'Wochenflugplan speichern' }).click(),
    ]);
  },
);

Then(
  'zeigt die Anwendung den Wochenflugplan Qatar Airways von Berlin nach Doha an Dienstag, Donnerstag und Samstag',
  async function () {
    const row = this.page.getByRole('row', { name: /Qatar Airways/ });
    await expect(row).toContainText('Berlin (BER) nach Doha (DOH)');
    await expect(row).toContainText('Dienstag, Donnerstag, Samstag');
  },
);
