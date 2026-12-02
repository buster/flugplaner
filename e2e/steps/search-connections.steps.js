import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

Given(
  'die Verbindungen Berlin nach Dubai und Auckland nach Dubai existieren',
  async function () {
    await this.page.goto('/connections');
    await this.page
      .getByLabel('Verbindungen')
      .fill('BER-DXB; Eurowings\nAKL-DXB; Emirates');
    await this.page.getByRole('button', { name: 'Verbindungen speichern' }).click();
    await expect(
      this.page.getByRole('row', { name: /Berlin \(BER\) nach Dubai \(DXB\)/ }),
    ).toBeVisible();
    await expect(
      this.page.getByRole('row', { name: /Auckland \(AKL\) nach Dubai \(DXB\)/ }),
    ).toBeVisible();
  },
);

When(
  'der Urlaubsplaner Verbindungen von Berlin nach Auckland mit maximal einem Stopp sucht',
  async function () {
    await this.page.goto('/connection-search');
    await this.page.getByLabel('Startort').fill('Berlin (BER)');
    await this.page.getByLabel('Ziel', { exact: true }).fill('Auckland (AKL)');
    await this.page.getByLabel('Max. Stopps').selectOption('1');
    await this.page.waitForTimeout(400);
    await this.page.getByRole('button', { name: 'Verbindungen suchen' }).click();
  },
);

Then(
  'zeigt die Anwendung {word} als Stopp und kennzeichnet den zweiten Flug als {string}',
  async function (hubCity, provenance) {
    const row = this.page.getByRole('row', { name: new RegExp(hubCity) });
    await expect(row).toBeVisible();
    await expect(row).toContainText(provenance);
  },
);
