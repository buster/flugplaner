import { expect } from '@playwright/test';
import { When, Then } from '@cucumber/cucumber';

When(
  'der Betreiber das Abfragekontingent auf {int} Anfragen pro Monat setzt',
  async function (max) {
    await this.page.goto('/settings/quota');
    await this.page.getByLabel('Monatliches Abfragekontingent').fill(String(max));
    await Promise.all([
      this.page.waitForURL(/\/settings\/quota$/),
      this.page.getByRole('button', { name: 'Kontingent speichern' }).click(),
    ]);
  },
);

Then(
  'zeigt die Anwendung ein Abfragekontingent von {int} Anfragen pro Monat mit {int} verbrauchten Anfragen',
  async function (max, used) {
    await expect(this.page.getByText(`${used} von ${max} Anfragen im laufenden Monat`)).toBeVisible();
  },
);
