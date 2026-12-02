import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

Given(
  'ein Reiseplan {string} ab Berlin mit dem Zielkandidaten Auckland existiert',
  async function (name) {
    const plan = await this.createPlan({ name, candidateIatas: ['AKL'] });
    this.currentPlanId = plan.id;
  },
);

Given(
  'die Verbindungen Berlin nach New York und Auckland nach New York existieren',
  async function () {
    await this.connections.importList('BER-JFK; Delta Air Lines\nAKL-JFK; Qantas');
  },
);

When('der Urlaubsplaner die Stopover-Vorschlaege fuer Auckland prueft', async function () {
  this.stopoverView = await this.selection.view(this.currentPlanId, 'AKL');
});

Then(/^kennzeichnet die Anwendung New York als verbunden \(abgeleitet\)$/, function () {
  const proposal = this.stopoverView?.proposals.find((entry) => entry.hub.iata === 'JFK');
  assert.ok(proposal, 'New York fehlt in den Halbweg-Vorschlaegen');
  assert.equal(proposal.connection, 'derived');
  assert.equal(proposal.connected, true);
});

Then(
  'enthaelt die Auswahl Dubai als erreichbare Stopover-Stadt mit dem Kennzeichen {string}',
  function (statusLabel) {
    const reachable = this.stopoverView?.reachable.find((entry) => entry.hub.iata === 'DXB');
    assert.ok(reachable, 'Dubai fehlt in den erreichbaren Stopover-Staedten');
    assert.equal(reachable.connection, 'derived');
    assert.equal(statusLabel, 'verbunden (abgeleitet)');
  },
);

When(
  'der Urlaubsplaner Dubai als erreichbaren Stopover fuer Auckland freigibt',
  async function () {
    this.lastSelectionResult = await this.selection.save(this.currentPlanId, 'AKL', ['DXB']);
  },
);

Then('enthaelt der Reiseplan Dubai als freigegebenen Stopover fuer Auckland', function () {
  const approved = this.lastSelectionResult?.candidate.approvedStopovers ?? [];
  assert.equal(
    approved.some((stopover) => stopover.iata === 'DXB'),
    true,
  );
});
