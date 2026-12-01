import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

Given(
  'ein Reiseplan mit freigegebenen Stopovers und acht Flugsegmenten existiert',
  async function () {
    await this.seedComparison();
  },
);

Given(
  'ein Reiseplan mit hoechstens 30 Stunden Stopover und acht Flugsegmenten existiert',
  async function () {
    await this.seedComparison({ maxStopoverHours: 30 });
  },
);

Given(
  'ein Reiseplan mit freigegebenen Stopovers und nur Rueckflugsegmenten ueber Doha existiert',
  async function () {
    await this.seedComparison({ returnOnlyDoha: true });
  },
);

Given(
  'ein Reiseplan mit freigegebenen Stopovers und nur Hinflugsegmenten existiert',
  async function () {
    await this.seedComparison({ onlyOutbound: true });
  },
);

Given(
  'ein Reiseplan mit freigegebenen Stopovers und gemischten Waehrungen existiert',
  async function () {
    await this.seedComparison({ mixedCurrency: true });
  },
);

Given(
  'ein Reiseplan mit freigegebenen Stopovers und direkten Fluegen existiert',
  async function () {
    await this.seedDirectFlights();
  },
);

Given(
  'das Anschlusssegment Doha nach Bangkok startet vor der Ankunft in Doha',
  async function () {
    const segment = this.segmentsByKey.s2;
    await this.segments.update(
      segment.id,
      this.segmentDraft({
        flightNumber: segment.flightNumber,
        originIata: 'DOH',
        destinationIata: 'BKK',
        departureDate: '2027-04-07',
        departureTime: '04:00',
        arrivalDate: '2027-04-09',
        arrivalTime: '20:40',
        priceAmount: 390,
      }),
      false,
    );
  },
);

When(
  'der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert',
  async function () {
    this.lastComparison = await this.comparer.compare(this.comparisonPlan.id, 'price');
  },
);

When(
  'der Urlaubsplaner den Routenvergleich nach Gesamtbewertung sortiert',
  async function () {
    this.lastComparison = await this.comparer.compare(this.comparisonPlan.id, 'score');
  },
);

Then(
  'zeigt die Anwendung eine Route ueber Doha hin und Dubai zurueck fuer {int} EUR',
  function (price) {
    const route = this.lastComparison?.routes.find(
      (entry) => entry.outboundStopover === 'DOH' && entry.returnStopover === 'DXB',
    );
    assert.ok(route, 'Route ueber Doha hin und Dubai zurueck fehlt');
    assert.equal(route.totalPrice, price);
  },
);

Then('zeigt der Routenvergleich keine Route mit Doha auf Hin- und Rueckflug', function () {
  assert.equal(
    this.lastComparison?.routes.some(
      (route) => route.outboundStopover === 'DOH' && route.returnStopover === 'DOH',
    ),
    false,
  );
});

Then('zeigt der Routenvergleich keine Route ueber Doha auf dem Hinflug', function () {
  assert.equal(
    this.lastComparison?.routes.some((route) => route.outboundStopover === 'DOH'),
    false,
  );
});

Then('zeigt die Anwendung eine direkte Route ohne Stopover', function () {
  assert.equal(
    this.lastComparison?.routes.some(
      (route) => route.outboundStopover === null && route.returnStopover === null,
    ),
    true,
  );
});

Then('meldet der Routenvergleich {string}', function (message) {
  assert.equal(this.lastComparison?.message, message);
});

Then('zeigt die erste Route einen Nachtflug-Anteil von {int} Prozent', function (share) {
  assert.equal(this.lastComparison?.routes[0]?.nightSharePercent, share);
});
