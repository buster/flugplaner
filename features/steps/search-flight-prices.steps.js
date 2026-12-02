import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';
import { currentMonth } from '../../dist/domain/flight-search.js';

function twoLegInput(overrides = {}) {
  return {
    legs: [
      { originIata: 'BER', destinationIata: 'AMS', date: '2027-02-01' },
      { originIata: 'AMS', destinationIata: 'SIN', date: '2027-02-03' },
    ],
    adults: 1,
    children: 0,
    carryOnBags: 0,
    checkedBags: 0,
    cabinClass: 'economy',
    currency: 'EUR',
    providers: ['serpapi', 'ignav'],
    force: false,
    ...overrides,
  };
}

Given('eine Route mit zwei Legs existiert', function () {
  this.priceInput = twoLegInput();
});

Given('eine Route mit einem Leg existiert', function () {
  this.priceInput = twoLegInput({
    legs: [{ originIata: 'BER', destinationIata: 'AMS', date: '2027-02-01' }],
  });
});

Given('das SerpApi-Kontingent ist aufgebraucht', async function () {
  const state = await this.priceStateStore.load();
  state.providers.serpapi = { used: 250, periodStart: `${currentMonth()}-01` };
  await this.priceStateStore.save(state);
});

When('der Urlaubsplaner die Preise mit beiden Anbietern sucht', async function () {
  this.priceResult = await this.priceSearch.search(this.priceInput);
});

Then('enthaelt jedes Leg Angebote von SerpApi und Ignav', function () {
  for (const leg of this.priceResult.legs) {
    const providers = new Set(leg.offers.map((offer) => offer.provider));
    assert.equal(providers.has('serpapi'), true);
    assert.equal(providers.has('ignav'), true);
  }
});

Then('ist die Gesamtsumme die Summe der guenstigsten Leg-Angebote', function () {
  const expected = this.priceResult.legs.reduce(
    (sum, leg) => sum + (leg.offers[0]?.priceAmount ?? 0),
    0,
  );
  assert.equal(this.priceResult.total, expected);
});

When('der Urlaubsplaner dieselbe Preissuche zweimal startet', async function () {
  this.priceResultOne = await this.priceSearch.search(this.priceInput);
  this.priceResultTwo = await this.priceSearch.search(this.priceInput);
});

Then('wird der Anbieter nur einmal abgefragt', function () {
  assert.equal(this.priceResultOne.requestedCount, 2);
  assert.equal(this.priceResultTwo.requestedCount, 0);
  assert.equal(this.priceResultTwo.cachedCount, 1);
  assert.equal(this.priceResultTwo.total, this.priceResultOne.total);
});

Then('erscheinen nur Ignav-Angebote mit einem Hinweis auf SerpApi', function () {
  const leg = this.priceResult.legs[0];
  assert.ok(leg);
  assert.equal(leg.offers.every((offer) => offer.provider === 'ignav'), true);
  assert.ok(leg.errors.some((error) => error.includes('SerpApi-Kontingent erschoepft')));
});

When('der Urlaubsplaner eine ungueltige Preissuche startet', async function () {
  this.lastPriceError = null;
  try {
    await this.priceSearch.search(
      twoLegInput({ legs: [{ originIata: 'BER', destinationIata: 'BER', date: '' }] }),
    );
  } catch (error) {
    this.lastPriceError = error;
  }
});

Then('lehnt die Anwendung die Preissuche mit einem Hinweis ab', function () {
  assert.ok(this.lastPriceError instanceof ValidationError);
  assert.ok(this.lastPriceError.message.length > 0);
});
