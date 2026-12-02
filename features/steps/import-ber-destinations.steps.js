import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { When, Then } from '@cucumber/cucumber';

function html(rows) {
  return `<html><body><table><tr><th>Town</th><th>Airport</th><th>Airline</th><th>Flight time</th></tr>${rows.join('')}</table></body></html>`;
}

When(
  'der Betreiber eine BER-Zeile mit den Codes IST und SAW importiert',
  async function () {
    const file = path.join(this.dataDir, 'ber-multi.html');
    await writeFile(
      file,
      html(['<tr><td>Istanbul</td><td>IST, SAW</td><td>Turkish Airlines</td><td>3:00 h</td></tr>']),
      'utf8',
    );
    this.berReport = await this.berImporter.import(file);
  },
);

Then(
  'existieren die Verbindungen Berlin nach Istanbul und Berlin nach Sabiha',
  async function () {
    const connections = await this.connections.list();
    assert.ok(
      connections.some((c) => c.origin.iata === 'BER' && c.destination.iata === 'IST'),
    );
    assert.ok(
      connections.some((c) => c.origin.iata === 'BER' && c.destination.iata === 'SAW'),
    );
  },
);

When(
  'der Betreiber eine BER-Zeile mit einem unbekannten Ziel importiert',
  async function () {
    const file = path.join(this.dataDir, 'ber-unknown.html');
    await writeFile(
      file,
      html([
        '<tr><td>Doha</td><td>DOH</td><td>Qatar Airways</td><td>5:40 h</td></tr>',
        '<tr><td>Jerez</td><td>XXX</td><td>Test Air</td><td>3:00 h</td></tr>',
      ]),
      'utf8',
    );
    this.berReport = await this.berImporter.import(file);
  },
);

Then(
  'meldet die Anwendung das unbekannte Ziel und speichert die bekannten Ziele',
  async function () {
    assert.equal(
      this.berReport?.errors.some((error) => error.includes('Unbekannter Flughafen: XXX')),
      true,
    );
    const connections = await this.connections.list();
    assert.ok(
      connections.some((c) => c.origin.iata === 'BER' && c.destination.iata === 'DOH'),
    );
  },
);
