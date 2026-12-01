import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';
import { createPlan } from '../support/fixtures.js';

async function setQuota(page, max) {
  await page.goto('/settings/quota');
  await page.getByLabel('Monatliches Abfragekontingent').fill(String(max));
  await Promise.all([
    page.waitForURL(/\/settings\/quota$/),
    page.getByRole('button', { name: 'Kontingent speichern' }).click(),
  ]);
}

Given(
  'ein Reiseplan mit Zielkandidat Bangkok und ein Abfragekontingent von {int} Anfragen existiert',
  async function (max) {
    this.planUrl = await createPlan(this.page);
    await setQuota(this.page, max);
    await this.page.goto(this.planUrl);
  },
);

function isoFromGerman(value) {
  const [day, month, year] = value.split('.');
  return `${year}-${month}-${day}`;
}

When(
  'der Urlaubsplaner fuer Berlin nach Bangkok vom {word} bis {word} ohne Wochenfilter sucht',
  async function (from, to) {
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+\/search$/),
      this.page.getByRole('link', { name: 'Flugsegmente suchen' }).click(),
    ]);
    await this.page.getByLabel('Zielkandidat').selectOption('BKK');
    await this.page.getByLabel('Von').fill(isoFromGerman(from));
    await this.page.getByLabel('Bis').fill(isoFromGerman(to));
    await this.page.getByRole('button', { name: 'Segmente suchen' }).click();
  },
);

Then(
  'zeigt die Anwendung drei uebernommene Flugsegmente und drei verbrauchte Anfragen',
  async function () {
    await expect(this.page.getByText('3 neue Segmente, 0 aktualisiert. 3 von 50 Anfragen verbraucht.')).toBeVisible();
  },
);
