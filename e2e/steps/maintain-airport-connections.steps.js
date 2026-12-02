import { expect } from '@playwright/test';
import { When, Then } from '@cucumber/cucumber';

When(
  'der Urlaubsplaner die Verbindungen {string} und {string} speichert',
  async function (first, second) {
    await this.page.goto('/connections');
    await this.page.getByLabel('Verbindungen').fill(`${first}\n${second}`);
    await this.page.getByRole('button', { name: 'Verbindungen speichern' }).click();
  },
);

Then(
  'zeigt die Anwendung die Verbindungen Berlin nach Doha und Doha nach Bangkok',
  async function () {
    await expect(this.page.getByRole('row', { name: /Berlin \(BER\) nach Doha \(DOH\)/ })).toBeVisible();
    await expect(this.page.getByRole('row', { name: /Doha \(DOH\) nach Bangkok \(BKK\)/ })).toBeVisible();
  },
);
