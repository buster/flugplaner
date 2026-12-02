import { expect } from '@playwright/test';
import { Given, Then } from '@cucumber/cucumber';

Given(
  'die Verbindungen Berlin nach Doha, Doha nach Bangkok, Berlin nach Dubai und Dubai nach Bangkok existieren',
  async function () {
    await this.page.goto('/connections');
    await this.page
      .getByLabel('Verbindungen')
      .fill(
        'BER-DOH; Qatar Airways\nDOH-BKK; Qatar Airways\nBER-DXB; Emirates\nDXB-BKK; Emirates',
      );
    await this.page.getByRole('button', { name: 'Verbindungen speichern' }).click();
    await expect(
      this.page.getByRole('row', { name: /Berlin \(BER\) nach Doha \(DOH\)/ }),
    ).toBeVisible();
    await this.page.goto(`/plans/${this.currentPlanId}`);
  },
);

Then('zeigt die Anwendung Nairobi nicht als Halbweg-Vorschlag an', async function () {
  await expect(this.page.getByRole('row', { name: /Nairobi/ })).toHaveCount(0);
});

Then('kennzeichnet die Anwendung Doha als verbunden', async function () {
  const row = this.page.getByRole('row', { name: /Doha \(DOH\)/ });
  await expect(row).toContainText('verbunden');
  await expect(row).not.toContainText('keine Verbindung');
});

Then(
  'zeigt die Anwendung einen Hinweis auf nicht angebotene Halbweg-Drehkreuze',
  async function () {
    await expect(
      this.page.getByText(/ohne Verbindung im Bestand werden nicht angeboten/),
    ).toBeVisible();
  },
);
