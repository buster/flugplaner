import { expect } from '@playwright/test';
import { When, Then } from '@cucumber/cucumber';

When(
  'der Betreiber die Wochenmuster fuer Auckland ab dem {word} importiert',
  async function (date) {
    const [day, month, year] = date.split('.');
    await this.page.goto('/weekly-schedules');
    await this.page.getByLabel('Flughafen', { exact: true }).fill('Auckland (AKL)');
    await this.page.getByLabel('Wochenstart').fill(`${year}-${month}-${day}`);
    await this.page.waitForTimeout(400);
    await this.page.getByRole('button', { name: 'Wochenmuster importieren' }).click();
  },
);

Then(
  'zeigt die Anwendung das Muster Auckland nach Doha am Dienstag um 18:00',
  async function () {
    const row = this.page.getByRole('row', { name: /Auckland \(AKL\) nach Doha \(DOH\)/ });
    await expect(row).toContainText('Dienstag');
    await expect(row).toContainText('18:00');
  },
);
