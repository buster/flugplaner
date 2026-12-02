import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

Given('kein AeroDataBox-Key konfiguriert ist', function () {
  // noKeyImporter is constructed without key and without fixture
});

function isoFromGerman(value) {
  const [day, month, year] = value.split('.');
  return `${year}-${month}-${day}`;
}

When(
  'der Betreiber das Streckennetz fuer Berlin am {word} importiert',
  async function (date) {
    this.lastNetwork = await this.networkImporter.import('BER', isoFromGerman(date));
  },
);

Then(
  'zeigt die Anwendung die Ziele Doha und Bangkok mit Airline, taeglichen Fluegen und Saison Sommer',
  async function () {
    const connections = await this.connections.list();
    const doha = connections.find((c) => c.origin.iata === 'BER' && c.destination.iata === 'DOH');
    const bangkok = connections.find((c) => c.origin.iata === 'BER' && c.destination.iata === 'BKK');
    assert.equal(doha?.airline, 'Qatar Airways');
    assert.equal(doha?.dailyFlights, 1.4);
    assert.equal(doha?.season, 'summer');
    assert.equal(bangkok?.airline, 'Thai Airways');
    assert.equal(bangkok?.dailyFlights, 2);
    assert.equal(bangkok?.season, 'summer');
    assert.equal(doha?.source, 'aerodatabox');
  },
);

Then(
  'traegt die Verbindung Berlin nach Doha die Quelle aerodatabox und {float} taegliche Fluege',
  async function (dailyFlights) {
    const connection = (await this.connections.list()).find(
      (c) => c.origin.iata === 'BER' && c.destination.iata === 'DOH',
    );
    assert.equal(connection?.source, 'aerodatabox');
    assert.equal(connection?.dailyFlights, dailyFlights);
  },
);

When(
  'der Betreiber das Streckennetz ohne Key fuer Berlin importiert',
  async function () {
    this.lastNetwork = await this.noKeyImporter.import('BER', '2027-07-15');
  },
);

Then(
  'meldet die Anwendung {string} und ruft nichts ab',
  function (message) {
    const errors = this.lastNetwork?.errors ?? this.lastPatterns?.errors ?? [];
    assert.equal(errors.includes(message), true);
  },
);
