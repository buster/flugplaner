import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

async function importWeek(page, airport, weekStart) {
  await page.getByLabel('Flughafen', { exact: true }).fill(airport);
  await page.getByLabel('Wochenstart').fill(weekStart);
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Wochenmuster importieren' }).click();
  await expect(page.locator('.notice').first()).toBeVisible();
}

Given(
  'Wochenmuster fuer Auckland nach Doha am Dienstag und Freitag und fuer Doha nach Berlin am Donnerstag existieren',
  async function () {
    await this.page.goto('/settings/quota');
    await this.page.getByLabel('Monatliches Abfragekontingent').fill('50');
    await Promise.all([
      this.page.waitForURL(/\/settings\/quota$/),
      this.page.getByRole('button', { name: 'Kontingent speichern' }).click(),
    ]);
    await this.page.goto('/weekly-schedules');
    await importWeek(this.page, 'Auckland (AKL)', '2027-02-15');
    await importWeek(this.page, 'Doha (DOH)', '2027-02-15');
  },
);

When(
  'der Urlaubsplaner Stopover-Daten von Auckland ueber Doha nach Berlin ab dem {word} fuer {int} bis {int} Tage berechnet',
  async function (date, minDays, maxDays) {
    const [day, month, year] = date.split('.');
    await this.page.goto('/stopover-patterns');
    await this.page.getByLabel('Startort').fill('Auckland (AKL)');
    await this.page.getByLabel('Drehkreuz').fill('Doha (DOH)');
    await this.page.getByLabel('Ziel', { exact: true }).fill('Berlin (BER)');
    await this.page.getByLabel('Startdatum').fill(`${year}-${month}-${day}`);
    await this.page.getByLabel('Min. Aufenthaltstage').fill(String(minDays));
    await this.page.getByLabel('Max. Aufenthaltstage').fill(String(maxDays));
    await this.page.waitForTimeout(400);
    await this.page.getByRole('button', { name: 'Stopover-Daten berechnen' }).click();
  },
);

Then(
  'zeigt die Anwendung einen Kandidaten mit Hinflug am {word} und Rueckflug am {word}',
  async function (outboundDate, returnDate) {
    const row = this.page.getByRole('row', {
      name: new RegExp(outboundDate.replaceAll('.', '\\.')),
    });
    await expect(row).toContainText(returnDate);
  },
);
