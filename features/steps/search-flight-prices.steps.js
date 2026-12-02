import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { ValidationError } from '../../dist/domain/errors.js';
import { currentMonth } from '../../dist/domain/flight-search.js';
import { SerpApiPriceProvider } from '../../dist/adapters/serpapi-price-provider.js';
import { IgnavPriceProvider } from '../../dist/adapters/ignav-price-provider.js';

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
    maxStopsPerLeg: 0,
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

When('die Preisanbieter Testantworten liefern', async function () {
  const serpPayload = {
    search_metadata: { status: 'Success' },
    search_parameters: { currency: 'EUR' },
    best_flights: [
      {
        price: 130,
        total_duration: 640,
        flights: [
          {
            departure_airport: { id: 'BER', time: '2027-02-01 12:20' },
            arrival_airport: { id: 'SAW', time: '2027-02-01 17:15' },
            duration: 175,
            airline: 'Pegasus',
            flight_number: 'PC 978',
          },
          {
            departure_airport: { id: 'SAW', time: '2027-02-01 21:00' },
            arrival_airport: { id: 'DOH', time: '2027-02-02 01:00' },
            duration: 240,
            airline: 'Pegasus',
            flight_number: 'PC 614',
          },
        ],
      },
    ],
  };
  const ignavPayload = {
    itineraries: [
      {
        price: { amount: 130, currency: 'EUR', status: 'verified' },
        outbound: {
          carrier: 'Pegasus',
          duration_minutes: 640,
          segments: [
            {
              marketing_carrier_code: 'PC',
              flight_number: '978',
              operating_carrier_name: 'Pegasus',
              departure_airport: 'BER',
              departure_time_local: '2027-02-01T12:20:00',
              arrival_airport: 'SAW',
              arrival_time_local: '2027-02-01T17:15:00',
              duration_minutes: 175,
            },
            {
              marketing_carrier_code: 'PC',
              flight_number: '614',
              operating_carrier_name: 'Pegasus',
              departure_airport: 'SAW',
              departure_time_local: '2027-02-01T21:00:00',
              arrival_airport: 'DOH',
              arrival_time_local: '2027-02-02T01:00:00',
              duration_minutes: 240,
            },
          ],
        },
        ignav_id: 'test-itinerary',
      },
    ],
  };
  const fakeFetch = async (url) => {
    const payload = String(url).includes('serpapi') ? serpPayload : ignavPayload;
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  const serp = new SerpApiPriceProvider('test', fakeFetch);
  const ignav = new IgnavPriceProvider('test', fakeFetch);
  const input = twoLegInput({
    legs: [{ originIata: 'BER', destinationIata: 'DOH', date: '2027-02-01' }],
  });
  this.adapterOffers = {
    serp: await serp.searchLeg(input.legs[0], input),
    ignav: await ignav.searchLeg(input.legs[0], input),
  };
});

Then('liest die Anwendung SerpApi- und Ignav-Angebote mit Preis und Segmenten', function () {
  assert.equal(this.adapterOffers.serp[0]?.priceAmount, 130);
  assert.equal(this.adapterOffers.serp[0]?.segments[0]?.flightNumber, 'PC 978');
  assert.equal(this.adapterOffers.ignav[0]?.priceAmount, 130);
  assert.equal(this.adapterOffers.ignav[0]?.segments.length, 2);
});

async function searchWithMaxStops(world, maxStopsPerLeg) {
  world.priceResult = await world.priceSearch.search(
    twoLegInput({
      legs: [{ originIata: 'BER', destinationIata: 'AMS', date: '2027-02-01' }],
      maxStopsPerLeg,
    }),
  );
}

When(
  'der Urlaubsplaner die Preise mit maximal {int} Verbindungen je Leg sucht',
  async function (maxStopsPerLeg) {
    await searchWithMaxStops(this, maxStopsPerLeg);
  },
);

When(
  'der Urlaubsplaner die Preise mit maximal {int} Verbindung je Leg sucht',
  async function (maxStopsPerLeg) {
    await searchWithMaxStops(this, maxStopsPerLeg);
  },
);

Then('haben alle Angebote {int} Verbindungen im Leg', function (stops) {
  for (const leg of this.priceResult.legs) {
    assert.ok(leg.offers.length > 0);
    assert.equal(leg.offers.every((offer) => offer.stops === stops), true);
  }
});

Then('gibt es ein Angebot mit {int} Verbindung im Leg', function (stops) {
  assert.ok(
    this.priceResult.legs.some((leg) => leg.offers.some((offer) => offer.stops === stops)),
  );
});
