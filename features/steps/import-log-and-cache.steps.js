import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

Given('ein AeroDataBox-Import fuer Berlin von heute existiert', async function () {
  await this.search.configure(10);
  await this.networkImporter.import('BER', '2027-07-15');
  this.quotaBefore = (await this.search.quota()).used;
});

When(
  'der Betreiber das Streckennetz fuer Berlin ohne Neuabruf importiert',
  async function () {
    this.lastNetwork = await this.networkImporter.import('BER', '2027-07-15', false);
  },
);

Then(
  'meldet die Anwendung {string} und verbraucht keine Anfrage',
  async function (message) {
    const result = this.lastNetwork ?? this.lastPatterns;
    assert.equal(result?.cached, true);
    assert.ok(result?.message?.includes(message));
    assert.equal((await this.search.quota()).used, this.quotaBefore);
  },
);

When(
  'der Betreiber das Streckennetz fuer Berlin mit Neuabruf importiert',
  async function () {
    this.lastNetwork = await this.networkImporter.import('BER', '2027-07-15', true);
  },
);

Then('fragt die Anwendung AeroDataBox erneut ab', async function () {
  assert.equal(this.lastNetwork?.cached, undefined);
  assert.equal((await this.search.quota()).used, this.quotaBefore + 1);
});
