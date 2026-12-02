import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

Given(
  'die Verbindungen Berlin nach Amsterdam, Amsterdam nach Singapur und Singapur nach Christchurch existieren',
  async function () {
    await this.page.goto('/connections');
    await this.page
      .getByLabel('Verbindungen')
      .fill('BER-AMS; KLM\nAMS-SIN; Singapore Airlines\nSIN-CHC; Air New Zealand');
    await this.page.getByRole('button', { name: 'Verbindungen speichern' }).click();
    await expect(
      this.page.getByRole('row', { name: /Berlin \(BER\) nach Amsterdam \(AMS\)/ }),
    ).toBeVisible();
  },
);

When(
  'der Urlaubsplaner Preise fuer Berlin ueber Amsterdam und Singapur nach Christchurch sucht',
  async function () {
    await this.page.goto('/connection-search');
    await this.page.getByLabel('Startort').fill('Berlin (BER)');
    await this.page.getByLabel('Ziel', { exact: true }).fill('Christchurch (CHC)');
    await this.page.getByLabel('Max. Stopps').selectOption('2');
    await this.page.waitForTimeout(400);
    await this.page.getByRole('button', { name: 'Verbindungen suchen' }).click();
    const row = this.page.getByRole('row', { name: /Amsterdam \(AMS\).*Singapur \(SIN\)/ });
    await Promise.all([
      this.page.waitForURL(/\/price-search\?legs=/),
      row.getByRole('link', { name: 'Preise suchen' }).click(),
    ]);
    await this.page.getByLabel('Datum Leg 1').fill('2027-02-01');
    await this.page.getByLabel('Datum Leg 2').fill('2027-02-03');
    await this.page.getByLabel('Datum Leg 3').fill('2027-02-05');
    await this.page.getByLabel('Anbieter').selectOption('both');
    await this.page.getByRole('button', { name: 'Preise suchen' }).click();
  },
);

Then(
  'zeigt die Anwendung Preise fuer alle drei Legs und eine Gesamtsumme',
  async function () {
    await expect(this.page.getByRole('heading', { name: /Berlin \(BER\) nach Amsterdam \(AMS\)/ })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: /Amsterdam \(AMS\) nach Singapur \(SIN\)/ })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: /Singapur \(SIN\) nach Christchurch \(CHC\)/ })).toBeVisible();
    await expect(this.page.getByText(/Gesamtsumme: \d+\.\d{2} EUR/)).toBeVisible();
    await expect(this.page.getByText('getrennte Buchungen')).toBeVisible();
    await expect(this.page.getByRole('cell', { name: /SerpApi/ }).first()).toBeVisible();
    await expect(this.page.getByRole('cell', { name: /Ignav/ }).first()).toBeVisible();
  },
);
