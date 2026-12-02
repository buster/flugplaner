import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

function hasConnection(connections, origin, destination) {
  return connections.some(
    (connection) => connection.origin.iata === origin && connection.destination.iata === destination,
  );
}

When(
  'der Urlaubsplaner die Verbindungen {string} und {string} speichert',
  async function (first, second) {
    this.lastReport = await this.connections.importList(`${first}\n${second}`);
  },
);

Then(
  'zeigt die Anwendung die Verbindungen Berlin nach Doha und Doha nach Bangkok',
  async function () {
    const connections = await this.connections.list();
    assert.equal(hasConnection(connections, 'BER', 'DOH'), true);
    assert.equal(hasConnection(connections, 'DOH', 'BKK'), true);
  },
);

Then('meldet die Anwendung fuer {string} einen unbekannten Flughafen', function (code) {
  assert.equal(
    this.lastReport?.errors.some((error) => error.includes(`Unbekannter Flughafen: ${code}`)),
    true,
  );
});

Then('zeigt die Anwendung die Verbindung Berlin nach Doha', async function () {
  const connections = await this.connections.list();
  assert.equal(hasConnection(connections, 'BER', 'DOH'), true);
});

Given('die Verbindung Berlin nach Doha existiert', async function () {
  await this.connections.importList('BER-DOH');
});

When('der Urlaubsplaner die Verbindung {string} erneut speichert', async function (line) {
  this.lastReport = await this.connections.importList(line);
});

Then('existiert genau eine Verbindung Berlin nach Doha', async function () {
  const connections = await this.connections.list();
  assert.equal(
    connections.filter(
      (connection) => connection.origin.iata === 'BER' && connection.destination.iata === 'DOH',
    ).length,
    1,
  );
});

Given('die Verbindung Berlin nach Doha existiert und ist archiviert', async function () {
  await this.connections.importList('BER-DOH');
  const connection = (await this.connections.list()).find(
    (entry) => entry.origin.iata === 'BER' && entry.destination.iata === 'DOH',
  );
  assert.ok(connection);
  await this.connections.archive([connection.id]);
});

Given(
  'die Verbindungen Berlin nach Doha und Doha nach Bangkok existieren',
  async function () {
    await this.connections.importList('BER-DOH\nDOH-BKK');
  },
);
