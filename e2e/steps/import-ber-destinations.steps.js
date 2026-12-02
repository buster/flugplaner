import { expect } from '@playwright/test';
import { When, Then } from '@cucumber/cucumber';

When('der Betreiber die BER-Zielliste importiert', async function () {
  await this.page.goto('/connections');
  await this.page.getByRole('button', { name: 'BER-Ziele importieren' }).click();
});

Then(
  'zeigt die Anwendung die Verbindungen Berlin nach Doha und Berlin nach Dubai mit Airline und Flugzeit',
  async function () {
    const doha = this.page.getByRole('row', { name: /Berlin \(BER\) nach Doha \(DOH\)/ });
    const dubai = this.page.getByRole('row', { name: /Berlin \(BER\) nach Dubai \(DXB\)/ });
    await expect(doha).toContainText('Qatar Airways');
    await expect(doha).toContainText('5:40 h');
    await expect(dubai).toContainText('Emirates');
    await expect(dubai).toContainText('7:10 h');
  },
);
