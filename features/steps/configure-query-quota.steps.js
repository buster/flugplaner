import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';

Given('ein Abfragekontingent von {int} Anfragen pro Monat existiert', async function (max) {
  await this.search.configure(max);
});

When('der Betreiber ein Abfragekontingent von {int} Anfragen setzen will', async function (max) {
  this.lastError = null;
  try {
    await this.search.configure(max);
  } catch (error) {
    this.lastError = error;
  }
});

Then('lehnt die Anwendung das Kontingent mit dem Hinweis {string} ab', function (message) {
  assert.ok(this.lastError instanceof ValidationError, `Unerwarteter Fehler: ${this.lastError}`);
  assert.equal(this.lastError.message, message);
});
