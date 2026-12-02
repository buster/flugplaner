import type {
  Airport,
  AirportConnection,
  FlightSegment,
  FlightSegmentDraft,
  SavedRoute,
  TravelPlan,
  WeeklySchedule,
  WeeklyScheduleDraft,
} from '../domain/types.js';
import { bookingStatus, paidAndOpen } from '../domain/saved-routes.js';
import { airportDisplay, airportLabel } from './airports.js';
import type { StopoverProposal } from '../domain/stopover.js';
import type { StopoverPatternResult } from '../domain/stopover-patterns.js';
import type { ConnectionLeg, ConnectionSearchResult } from '../domain/connection-search.js';
import { planPriceOptions } from '../domain/plan-price-options.js';
import type {
  CabinClass,
  PriceLeg,
  PriceProviderId,
  PriceQuotaStatus,
  PriceSearchResult,
} from '../domain/price-search.js';
import type { StopoverProposalView, StopoverView } from '../app/stopover-selector.js';
import type { WeeklyPatternReport } from '../app/weekly-pattern-importer.js';
import { html, raw } from './html.js';

export interface PlanFormValues {
  name: string;
  originIata: string;
  earliestDeparture: string;
  latestReturn: string;
  minTripDays: string;
  maxTripDays: string;
  travelers: string;
  maxStopoversPerDirection: string;
  stopoverMinHours: string;
  stopoverMaxHours: string;
  distinctReturnStopover: boolean;
  corridorMinShare: string;
  corridorMaxShare: string;
  maxDetourPercent: string;
  nightFlightMinHours: string;
  candidateIatas: string[];
}

const STYLES = `
  :root{
    --color-bg:#f7f7f5;--color-surface:#fff;--color-text:#1c1c1a;--color-muted:#5f5f59;
    --color-border:#d6d6d0;--color-accent:#1f5f8b;--color-accent-strong:#154666;
    --color-warning-bg:#fff4d6;--color-warning-border:#8a6100;
    --color-error-bg:#fdecec;--color-error-border:#a11b1b;
    --space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-6:24px;--space-8:32px;--space-12:48px;
    --radius-sm:4px;--radius-md:12px;
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--color-bg);color:var(--color-text);
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
    font-size:16px;line-height:1.5}
  header,main,footer{max-width:960px;margin:0 auto;padding:0 var(--space-4)}
  header{padding-top:var(--space-6);padding-bottom:var(--space-4);border-bottom:1px solid var(--color-border);margin-bottom:var(--space-4)}
  nav{display:flex;flex-wrap:wrap;gap:var(--space-2)}
  nav a{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:var(--space-1) var(--space-3);
    border:1px solid var(--color-border);border-radius:999px;background:var(--color-surface);
    color:var(--color-accent);font-weight:600;text-decoration:none;line-height:1.2;white-space:nowrap}
  nav a:hover{background:var(--color-bg);border-color:#9a9a93}
  h1{font-size:28px;line-height:36px;margin:var(--space-4) 0 var(--space-2)}
  h2{font-size:20px;line-height:28px;margin:var(--space-8) 0 var(--space-3)}
  .lead{color:var(--color-muted);margin:0 0 var(--space-6)}
  form,.card{background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-md);
    padding:var(--space-6);box-shadow:0 1px 2px rgb(0 0 0 / .08)}
  fieldset{border:0;padding:0;margin:0 0 var(--space-8)}
  legend{font-size:20px;line-height:28px;font-weight:700;margin-bottom:var(--space-3)}
  .field{display:grid;gap:var(--space-1);margin-bottom:var(--space-4)}
  label{font-weight:600}
  .check{display:flex;gap:var(--space-2);align-items:center;font-weight:400}
  .help{color:var(--color-muted);font-size:14px;line-height:20px}
  input,select{min-height:40px;border:1px solid var(--color-border);border-radius:var(--radius-sm);
    background:var(--color-surface);color:var(--color-text);padding:var(--space-2) var(--space-3);
    font:inherit;width:100%}
  input[type="checkbox"]{width:auto;min-height:0}
  input:hover,select:hover{border-color:#9a9a93}
  input:focus-visible,select:focus-visible,button:focus-visible,a:focus-visible{
    outline:2px solid var(--color-accent);outline-offset:2px}
  .row{display:grid;gap:var(--space-4);grid-template-columns:repeat(2,minmax(0,1fr))}
  button{min-height:40px;border-radius:var(--radius-sm);font:inherit;font-weight:600;padding:var(--space-2) var(--space-4);
    cursor:pointer;transition:background-color 120ms ease,color 120ms ease,border-color 120ms ease}
  .primary{background:var(--color-accent);border:1px solid var(--color-accent);color:#fff}
  .primary:hover{background:var(--color-accent-strong);border-color:var(--color-accent-strong)}
  .actions{display:flex;gap:var(--space-3);flex-wrap:wrap;margin-top:var(--space-6)}
  .notice{border-left:4px solid var(--color-warning-border);background:var(--color-warning-bg);
    padding:var(--space-3) var(--space-4);border-radius:var(--radius-sm);margin:0 0 var(--space-6)}
  .notice.error{border-left-color:var(--color-error-border);background:var(--color-error-bg)}
  .notice ul{margin:var(--space-2) 0 0;padding-left:var(--space-6)}
  table{width:100%;border-collapse:collapse;background:var(--color-surface);margin:0 0 var(--space-6)}
  caption{text-align:left;font-weight:700;padding:var(--space-2) 0}
  th,td{text-align:left;padding:var(--space-2) var(--space-3);border-bottom:1px solid var(--color-border);vertical-align:top}
  th{font-weight:700}
  .muted{color:var(--color-muted)}
  .field{position:relative}
  .airport-results{position:absolute;top:100%;left:0;right:0;z-index:20;margin:0;padding:0;list-style:none;
    background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-sm);
    box-shadow:0 4px 12px rgb(0 0 0 / .12);max-height:240px;overflow:auto}
  .airport-results button{width:100%;text-align:left;background:none;border:0;padding:var(--space-2) var(--space-3);
    font:inherit;cursor:pointer;min-height:0}
  .airport-results button:hover,.airport-results button:focus-visible{background:var(--color-bg)}
  .tag{display:inline-block;background:var(--color-warning-bg);border:1px solid var(--color-warning-border);
    border-radius:var(--radius-sm);padding:0 var(--space-2);font-size:14px}
  .tag.direct{background:#e8f1f8;border-color:var(--color-accent);color:var(--color-accent-strong)}
  .tag.derived{background:var(--color-warning-bg);border-color:var(--color-warning-border);color:#5d4300}
  ul.plain{list-style:none;padding:0;margin:0}
  ul.plain li{margin-bottom:var(--space-3)}
  footer{padding:var(--space-12) var(--space-4);color:var(--color-muted);font-size:14px}
  @media (max-width:719px){
    nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
    nav a{min-height:40px;padding:var(--space-2);font-size:14px;white-space:normal;text-align:center}
    .row{grid-template-columns:1fr}
    form,.card{padding:var(--space-4)}
    table,thead,tbody,tr,th,td{display:block}
    thead{display:none}
    tr{border-bottom:1px solid var(--color-border);padding:var(--space-3) 0}
    th,td{border:0;padding:var(--space-1) 0}
    td[data-label]::before{content:attr(data-label) ": ";font-weight:700}
  }
  @media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

const AIRPORT_SEARCH_SCRIPT = `(function(){
  var inputs = document.querySelectorAll('[data-airport-input]');
  inputs.forEach(function(input){
    var list = null;
    var timer = null;
    function close(){ if(list){ list.remove(); list = null; } }
    input.addEventListener('input', function(){
      clearTimeout(timer);
      var q = input.value.trim();
      if(q.length < 2){ close(); return; }
      timer = setTimeout(function(){
        fetch('/airports/search?q=' + encodeURIComponent(q)).then(function(r){ return r.json(); }).then(function(data){
          close();
          if(!data.airports || data.airports.length === 0){ return; }
          list = document.createElement('ul');
          list.className = 'airport-results';
          data.airports.forEach(function(a){
            var li = document.createElement('li');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = a.label;
            btn.addEventListener('click', function(){
              if(input.dataset.multi === 'true'){
                var parts = input.value.split(',').map(function(s){ return s.trim(); }).filter(Boolean);
                if(parts.indexOf(a.label) === -1){ parts.push(a.label); }
                input.value = parts.join(', ');
              } else {
                input.value = a.label;
              }
              close();
              input.focus();
            });
            li.appendChild(btn);
            list.appendChild(li);
          });
          input.parentElement.appendChild(list);
        });
      }, 200);
    });
    input.addEventListener('blur', function(){ setTimeout(close, 150); });
  });
})();`;

function layout(title: string, body: string): string {
  return html`<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0c2d4d">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${title} - Flugplaner</title>
<style>${raw(STYLES)}</style>
</head>
<body>
<header><nav><a href="/">Flugplaner</a> <a href="/stopover-patterns">Stopover-Daten</a> <a href="/weekly-schedules">Wochenflugplaene</a> <a href="/segments">Flugsegmente</a> <a href="/connections">Verbindungen</a> <a href="/connection-search">Verbindungssuche</a> <a href="/network">Netzwerk</a> <a href="/settings/airports">Flughaefen</a> <a href="/imports">Importe</a> <a href="/settings/quota">Kontingent</a></nav></header>
<main>
${raw(body)}
</main>
<footer>Flugplaner - persoenliche Familien-Reiseplanung</footer>
<script>${raw(AIRPORT_SEARCH_SCRIPT)}</script>
</body>
</html>`;
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  if (!year || !month || !day) {
    return iso;
  }
  return `${day}.${month}.${year}`;
}

export function defaultFormValues(airports: Airport[]): PlanFormValues {
  const fallbackOrigin = airports.find((airport) => airport.iata === 'BER')?.iata ?? airports[0]?.iata ?? '';
  return {
    name: '',
    originIata: fallbackOrigin,
    earliestDeparture: '',
    latestReturn: '',
    minTripDays: '',
    maxTripDays: '',
    travelers: '2',
    maxStopoversPerDirection: '1',
    stopoverMinHours: '24',
    stopoverMaxHours: '72',
    distinctReturnStopover: true,
    corridorMinShare: '30',
    corridorMaxShare: '70',
    maxDetourPercent: '25',
    nightFlightMinHours: '6',
    candidateIatas: [],
  };
}

export function formValuesFromPlan(plan: TravelPlan): PlanFormValues {
  return {
    name: plan.name,
    originIata: plan.origin.iata,
    earliestDeparture: plan.earliestDeparture,
    latestReturn: plan.latestReturn,
    minTripDays: plan.minTripDays === null ? '' : String(plan.minTripDays),
    maxTripDays: plan.maxTripDays === null ? '' : String(plan.maxTripDays),
    travelers: String(plan.travelers),
    maxStopoversPerDirection: String(plan.maxStopoversPerDirection),
    stopoverMinHours: String(plan.stopoverMinHours),
    stopoverMaxHours: String(plan.stopoverMaxHours),
    distinctReturnStopover: plan.distinctReturnStopover,
    corridorMinShare: String(plan.corridorMinShare),
    corridorMaxShare: String(plan.corridorMaxShare),
    maxDetourPercent: String(plan.maxDetourPercent),
    nightFlightMinHours: String(plan.nightFlightMinHours),
    candidateIatas: plan.candidates.map((candidate) => candidate.iata),
  };
}


export function planListPage(plans: TravelPlan[]): string {
  const content =
    plans.length === 0
      ? html`<h1>Reiseplaene</h1>
  <p class="lead">Noch kein Reiseplan. Lege den ersten Familien-Reiseplan an.</p>
  <p><a href="/plans/new">Ersten Reiseplan anlegen</a></p>`
      : html`<h1>Reiseplaene</h1>
  <p class="lead">Alle Familien-Reiseplaene und ihre Zielkandidaten.</p>
  <table>
    <caption>Gespeicherte Reiseplaene</caption>
    <thead><tr><th scope="col">Name</th><th scope="col">Startort</th><th scope="col">Reisezeitraum</th><th scope="col">Personen</th><th scope="col">Ziele</th></tr></thead>
    <tbody>
      ${raw(plans.map(
        (plan) => html`<tr>
        <td data-label="Name"><a href="/plans/${plan.id}">${plan.name}</a></td>
        <td data-label="Startort">${plan.origin.city}</td>
        <td data-label="Reisezeitraum">${formatDate(plan.earliestDeparture)} bis ${formatDate(plan.latestReturn)}</td>
        <td data-label="Personen">${plan.travelers}</td>
        <td data-label="Ziele">${plan.candidates.map((candidate) => candidate.city).join(', ')}</td>
      </tr>`,
      ).join(''))}
    </tbody>
  </table>
  <p><a href="/plans/new">Weiteren Reiseplan anlegen</a></p>`;
  return layout('Reiseplaene', content);
}

export function planFormPage(params: {
  mode: 'create' | 'edit';
  planId?: string;
  airports: Airport[];
  values: PlanFormValues;
  error?: string;
}): string {
  const { mode, planId, airports, values, error } = params;
  const title = mode === 'create' ? 'Reiseplan anlegen' : 'Reiseplan bearbeiten';
  const action = mode === 'create' ? '/plans' : `/plans/${planId}`;
  const errorNotice = error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${error}</div>`
    : '';
  const content = html`<h1>${title}</h1>
  <p class="lead">Startort, Reisezeitraum und die Ziele der Familienreise. Stopover-Regeln gelten fuer Hin- und Rueckflug.</p>
  ${raw(errorNotice)}
  <form method="post" action="${action}">
    <fieldset>
      <legend>Reise</legend>
      <div class="field"><label for="name">Name des Reiseplans</label>
        <input id="name" name="name" value="${values.name}" required></div>
      <div class="field"><label for="origin">Startort</label>
        <input id="origin" name="origin" value="${airportDisplay(airports, values.originIata)}" data-airport-input autocomplete="off" required></div>
      <div class="row">
        <div class="field"><label for="earliestDeparture">Frueheste Hinreise</label>
          <input id="earliestDeparture" name="earliestDeparture" type="date" value="${values.earliestDeparture}" required></div>
        <div class="field"><label for="latestReturn">Spaeteste Rueckkehr</label>
          <input id="latestReturn" name="latestReturn" type="date" value="${values.latestReturn}" required></div>
      </div>
      <div class="row">
        <div class="field"><label for="minTripDays">Mindest-Reisedauer in Tagen</label>
          <input id="minTripDays" name="minTripDays" type="number" min="0" value="${values.minTripDays}"></div>
        <div class="field"><label for="maxTripDays">Hoechst-Reisedauer in Tagen</label>
          <input id="maxTripDays" name="maxTripDays" type="number" min="0" value="${values.maxTripDays}"></div>
      </div>
      <div class="field"><label for="travelers">Personenzahl</label>
        <input id="travelers" name="travelers" type="number" min="1" value="${values.travelers}" required>
        <span class="help">Der Gesamtpreis wird spaeter fuer diese Personenzahl berechnet.</span></div>
    </fieldset>
    <fieldset>
      <legend>Zielkandidaten</legend>
      <div class="field"><label for="candidates">Zielkandidaten</label>
        <input id="candidates" name="candidates" value="${values.candidateIatas.map((code) => airportDisplay(airports, code)).join(', ')}" data-airport-input data-multi="true" autocomplete="off" required>
        <span class="help">Kommagetrennt. Mindestens ein Ziel. Der Startort kann nicht Ziel sein.</span></div>
    </fieldset>
    <fieldset>
      <legend>Stopover-Regeln</legend>
      <div class="row">
        <div class="field"><label for="maxStopoversPerDirection">Stopover je Richtung</label>
          <input id="maxStopoversPerDirection" name="maxStopoversPerDirection" type="number" min="0" value="${values.maxStopoversPerDirection}"></div>
        <div class="field"><label for="distinctReturnStopover">Abweichender Rueckflug-Stopover</label>
          <span class="check"><input id="distinctReturnStopover" name="distinctReturnStopover" type="checkbox" ${values.distinctReturnStopover ? raw('checked') : raw('')}> erforderlich</span></div>
      </div>
      <div class="row">
        <div class="field"><label for="stopoverMinHours">Minimaler Aufenthalt in Stunden</label>
          <input id="stopoverMinHours" name="stopoverMinHours" type="number" min="0" value="${values.stopoverMinHours}"></div>
        <div class="field"><label for="stopoverMaxHours">Maximaler Aufenthalt in Stunden</label>
          <input id="stopoverMaxHours" name="stopoverMaxHours" type="number" min="0" value="${values.stopoverMaxHours}"></div>
      </div>
      <div class="row">
        <div class="field"><label for="corridorMinShare">Korridor ab Prozent der Direktdistanz</label>
          <input id="corridorMinShare" name="corridorMinShare" type="number" min="0" max="100" value="${values.corridorMinShare}"></div>
        <div class="field"><label for="corridorMaxShare">Korridor bis Prozent der Direktdistanz</label>
          <input id="corridorMaxShare" name="corridorMaxShare" type="number" min="0" max="100" value="${values.corridorMaxShare}"></div>
      </div>
      <div class="row">
        <div class="field"><label for="maxDetourPercent">Hoechster Umweg in Prozent</label>
          <input id="maxDetourPercent" name="maxDetourPercent" type="number" min="0" max="100" value="${values.maxDetourPercent}"></div>
        <div class="field"><label for="nightFlightMinHours">Nachtflug ab Stunden Flugdauer</label>
          <input id="nightFlightMinHours" name="nightFlightMinHours" type="number" min="0" value="${values.nightFlightMinHours}"></div>
      </div>
    </fieldset>
    <div class="actions">
      <button class="primary" type="submit">Reiseplan speichern</button>
      <a href="${mode === 'create' ? '/' : `/plans/${planId}`}">Abbrechen</a>
    </div>
  </form>`;
  return layout(title, content);
}


function planPriceSearchLinks(
  plan: TravelPlan,
  candidate: TravelPlan['candidates'][number],
  priceSummaries: Record<string, PriceSearchResult> = {},
): string {
  const options = planPriceOptions(plan, candidate);
  if (options.length === 0) {
    return plan.maxStopoversPerDirection < 1
      ? ''
      : html`<p class="help">Fuer Hin- und Rueckrichtung sind mindestens zwei verschiedene Stopover-Staedte erforderlich.</p>`;
  }
  const complete = options
    .filter((option) => priceSummaries[option.key]?.total != null)
    .sort(
      (a, b) =>
        (priceSummaries[a.key]?.total ?? Number.POSITIVE_INFINITY) -
        (priceSummaries[b.key]?.total ?? Number.POSITIVE_INFINITY),
    );
  const bestKey = complete[0]?.key;
  const rows = options.map((option) => {
    const summary = priceSummaries[option.key];
    const missing =
      summary?.legs
        .filter((leg) => leg.offers.length === 0)
        .map((leg) => `${leg.leg.originIata}-${leg.leg.destinationIata}`) ?? [];
    const total = summary?.total;
    return html`<tr>
      <td data-label="Hin">${option.outbound.city} (${option.outbound.iata})</td>
      <td data-label="Zurueck">${option.returning.city} (${option.returning.iata})</td>
      <td data-label="Summe">${raw(total != null ? html`<strong>${priceFormat(total, summary?.currency ?? 'EUR')}</strong>${bestKey === option.key ? raw(html` <span class="tag direct">bestes bekanntes Angebot</span>`) : raw('')}` : html`<span class="muted">keine vollstaendige Summe</span>`)}</td>
      <td data-label="Preisstand">${summary?.observedAt ? formatDate(summary.observedAt.slice(0, 10)) : '-'}</td>
      <td data-label="Details">${raw(missing.length > 0 ? html`<span class="help">Fehlt: ${missing.join(', ')}</span>` : summary ? html`<span class="help">Alle Legs aus dem Cache</span>` : html`<span class="help">Noch nicht gesucht</span>`)}</td>
      <td data-label="Aktion"><a href="${option.href}">Preise suchen</a></td>
    </tr>`;
  });
  const hasCached = options.some((option) => priceSummaries[option.key]?.observedAt);
  return html`<h3>Preise fuer Stopover-Routen</h3>
  <p class="help">Hin- und Rueckrichtung als getrennte One-Way-Legs, ${plan.travelers} Personen, nonstop Teilstrecken und 2 Tage Stopover. ${hasCached ? 'Die Summen stammen aus dem 12-Stunden-Cache; das beste bekannte Angebot ist markiert.' : 'Noch keine Preise geladen.'}</p>
  <table>
    <thead><tr><th scope="col">Hin</th><th scope="col">Zurueck</th><th scope="col">Summe</th><th scope="col">Preisstand</th><th scope="col">Details</th><th scope="col">Aktion</th></tr></thead>
    <tbody>${raw(rows.join(''))}</tbody>
  </table>`;
}

export function planDetailPage(
  plan: TravelPlan,
  warning?: string,
  routes: SavedRoute[] = [],
  priceSummaries: Record<string, PriceSearchResult> = {},
): string {
  const warningNotice = warning
    ? html`<div class="notice" role="status"><strong>Hinweis:</strong> ${warning}</div>`
    : '';
  const candidates = plan.candidates
    .map((candidate) => {
      const approvals =
        candidate.approvedStopovers.length === 0
          ? html`<p class="muted">Noch keine Stopover-Stadt freigegeben.</p>`
          : html`<ul class="plain">${raw(candidate.approvedStopovers.map(
              (stopover) => html`<li>${stopover.city} (${stopover.iata})${stopover.outsideCorridor ? raw(' <span class="tag">ausserhalb des Streckenmitte-Korridors</span>') : raw('')}</li>`,
            ).join(''))}</ul>`;
      return html`<div class="card">
        <h2>${candidate.city} (${candidate.iata})</h2>
        ${raw(approvals)}
        ${raw(planPriceSearchLinks(plan, candidate, priceSummaries))}
        <p><a href="/plans/${plan.id}/stopovers/${candidate.iata}">Stopovers waehlen</a></p>
      </div>`;
    })
    .join('');
  const content = html`<h1>${plan.name}</h1>
  ${raw(warningNotice)}
  <table>
    <caption>Reisekriterien</caption>
    <tbody>
      <tr><th scope="row">Startort</th><td>${plan.origin.city} (${plan.origin.iata})</td></tr>
      <tr><th scope="row">Reisezeitraum</th><td>${formatDate(plan.earliestDeparture)} bis ${formatDate(plan.latestReturn)}</td></tr>
      <tr><th scope="row">Personenzahl</th><td>${plan.travelers} Personen</td></tr>
      <tr><th scope="row">Stopover je Richtung</th><td>${plan.maxStopoversPerDirection}</td></tr>
      <tr><th scope="row">Stopover-Aufenthalt</th><td>${plan.stopoverMinHours} bis ${plan.stopoverMaxHours} Stunden</td></tr>
      <tr><th scope="row">Abweichender Rueckflug-Stopover</th><td>${plan.distinctReturnStopover ? 'erforderlich' : 'nicht erforderlich'}</td></tr>
      <tr><th scope="row">Streckenmitte-Korridor</th><td>${plan.corridorMinShare} bis ${plan.corridorMaxShare} Prozent, Umweg hoechstens ${plan.maxDetourPercent} Prozent</td></tr>
      <tr><th scope="row">Nachtflug ab</th><td>${plan.nightFlightMinHours} Stunden Flugdauer</td></tr>
      <tr><th scope="row">Zielkandidaten</th><td>${plan.candidates.map((candidate) => `${candidate.city} (${candidate.iata})`).join(', ')}</td></tr>
    </tbody>
  </table>
  <p><a href="/plans/${plan.id}/edit">Bearbeiten</a> | <a href="/plans/${plan.id}/compare">Routen vergleichen</a> | <a href="/plans/${plan.id}/search">Flugsegmente suchen</a></p>
  <h2>Stopover-Staedte</h2>
  ${raw(candidates)}
  ${raw(savedRoutesSection(plan, routes))}`;
  return layout(plan.name, content);
}

function connectionStatusLabel(status: StopoverProposalView['connection']): string {
  if (status === 'direct') {
    return 'verbunden';
  }
  if (status === 'derived') {
    return 'verbunden (abgeleitet)';
  }
  return 'keine Verbindung im Bestand';
}

function proposalRows(proposals: StopoverProposalView[]): string {
  return proposals
    .map(
      (proposal) => html`<tr>
      <td data-label="Drehkreuz">${proposal.hub.city} (${proposal.hub.iata})</td>
      <td data-label="Streckenanteil">${proposal.sharePercent} Prozent</td>
      <td data-label="Umweg">${proposal.detourPercent} Prozent</td>
      <td data-label="Teilstrecken">${proposal.firstLegKm.toFixed(0)} km / ${proposal.secondLegKm.toFixed(0)} km</td>
      <td data-label="Verbindung">${connectionStatusLabel(proposal.connection)}</td>
    </tr>`,
    )
    .join('');
}

export function stopoverPage(params: {
  view: StopoverView;
  airports: Airport[];
  selected: string[];
  manualIata: string;
  error?: string;
}): string {
  const { view, airports, selected, manualIata, error } = params;
  const { plan, candidate } = view;
  const searchHref = (fromIata: string, toIata: string): string =>
    `/connection-search?origin=${encodeURIComponent(airportLabel(airports, fromIata))}&destination=${encodeURIComponent(airportLabel(airports, toIata))}&maxStops=1`;
  const errorNotice = error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${error}</div>`
    : '';
  const messageNotice = view.message
    ? html`<div class="notice" role="status"><strong>Hinweis:</strong> ${view.message}</div>`
    : '';
  const approvalByCode = new Map(candidate.approvedStopovers.map((stopover) => [stopover.iata, stopover]));
  const connectedProposals = view.proposals.filter((proposal) => proposal.connection !== 'none');
  const hiddenProposalCount = view.proposals.length - connectedProposals.length;
  const proposalCodes = new Set(connectedProposals.map((proposal) => proposal.hub.iata));
  const reachableCodes = new Set(view.reachable.map((entry) => entry.hub.iata));
  const outsideApprovals = candidate.approvedStopovers.filter(
    (stopover) => !proposalCodes.has(stopover.iata) && !reachableCodes.has(stopover.iata),
  );
  const proposalSection =
    connectedProposals.length > 0
      ? html`<table>
    <caption>Halbweg-Vorschlaege fuer ${candidate.city}</caption>
    <thead><tr><th scope="col">Auswahl</th><th scope="col">Drehkreuz</th><th scope="col">Streckenanteil</th><th scope="col">Umweg</th><th scope="col">Teilstrecken</th><th scope="col">Verbindung</th></tr></thead>
    <tbody>
      ${raw(connectedProposals.map(
        (proposal) => html`<tr>
        <td><label><input type="checkbox" name="approved" value="${proposal.hub.iata}" ${selected.includes(proposal.hub.iata) ? raw('checked') : raw('')}> ${proposal.hub.city} (${proposal.hub.iata})</label></td>
        <td data-label="Drehkreuz">${proposal.hub.iata}</td>
        <td data-label="Streckenanteil">${proposal.sharePercent} Prozent</td>
        <td data-label="Umweg">${proposal.detourPercent} Prozent</td>
        <td data-label="Teilstrecken">${proposal.firstLegKm.toFixed(0)} km / ${proposal.secondLegKm.toFixed(0)} km</td>
        <td data-label="Verbindung">${connectionStatusLabel(proposal.connection)}</td>
      </tr>`,
      ).join(''))}
    </tbody>
  </table>`
      : hiddenProposalCount > 0
        ? html`<div class="notice" role="status"><strong>Hinweis:</strong> Kein Halbweg-Vorschlag hat eine Verbindung im Bestand. ${hiddenProposalCount} Halbweg-Drehkreuze ohne Verbindung werden nicht angeboten.</div>`
        : '';
  const hiddenProposalNotice =
    connectedProposals.length > 0 && hiddenProposalCount > 0
      ? html`<p class="help">${hiddenProposalCount} weitere Halbweg-Drehkreuze ohne Verbindung im Bestand werden nicht angeboten.</p>`
      : '';
  const reachableSection =
    view.reachable.length > 0
      ? html`<h2>Erreichbare Stopover-Staedte</h2>
    <p class="help">Staedte mit einer Verbindung ab ${plan.origin.city} und weiter nach ${candidate.city}. <strong>abgeleitet</strong> bedeutet: Die Teilstrecke ist nur in der Gegenrichtung gespeichert.</p>
    <table>
      <thead><tr><th scope="col">Auswahl</th><th scope="col">Stadt</th><th scope="col">1. Leg</th><th scope="col">2. Leg</th><th scope="col">Verbindung</th></tr></thead>
      <tbody>${raw(view.reachable.map(
        (entry) => html`<tr>
        <td><label><input type="checkbox" name="approved" value="${entry.hub.iata}" ${selected.includes(entry.hub.iata) ? raw('checked') : raw('')}> ${entry.hub.city} (${entry.hub.iata})</label></td>
        <td data-label="Stadt">${entry.hub.city} (${entry.hub.iata})</td>
        <td data-label="1. Leg">${raw(connectionLegDetails(entry.first))}</td>
        <td data-label="2. Leg">${raw(connectionLegDetails(entry.second))}</td>
        <td data-label="Verbindung">${connectionStatusLabel(entry.connection)}</td>
      </tr>`,
      ).join(''))}</tbody>
    </table>`
      : '';
  const fallbackSection =
    view.fallback.length > 0
      ? html`<table>
    <caption>Naechstgelegene Drehkreuze ausserhalb des Korridors</caption>
    <thead><tr><th scope="col">Drehkreuz</th><th scope="col">Streckenanteil</th><th scope="col">Umweg</th><th scope="col">Teilstrecken</th><th scope="col">Verbindung</th></tr></thead>
    <tbody>${raw(proposalRows(view.fallback))}</tbody>
  </table>`
      : '';
  const outsideSection =
    outsideApprovals.length > 0
      ? html`<table>
    <caption>Bereits freigegebene Staedte ausserhalb des Korridors</caption>
    <thead><tr><th scope="col">Auswahl</th><th scope="col">Stadt</th><th scope="col">Kennzeichnung</th></tr></thead>
    <tbody>
      ${raw(outsideApprovals.map(
        (stopover) => html`<tr>
        <td><label><input type="checkbox" name="approved" value="${stopover.iata}" ${selected.includes(stopover.iata) ? raw('checked') : raw('')}> ${stopover.city} (${stopover.iata})</label></td>
        <td data-label="Stadt">${stopover.city} (${stopover.iata})</td>
        <td data-label="Kennzeichnung"><span class="tag">ausserhalb des Streckenmitte-Korridors</span></td>
      </tr>`,
      ).join(''))}
    </tbody>
  </table>`
      : '';
  const content = html`<h1>Stopovers fuer ${candidate.city}</h1>
  <p class="lead">Reiseplan ${plan.name}, Startort ${plan.origin.city}. Streckenmitte-Korridor ${plan.corridorMinShare} bis ${plan.corridorMaxShare} Prozent, Umweg hoechstens ${plan.maxDetourPercent} Prozent. Angeboten werden nur Halbweg-Vorschlaege und erreichbare Staedte mit einer Verbindung im Bestand.</p>
  <p class="help">Weitere Verbindungen suchen: <a href="${searchHref(plan.origin.iata, candidate.iata)}">Start -> Ziel suchen</a> oder <a href="${searchHref(candidate.iata, plan.origin.iata)}">Ziel -> Start suchen</a>.</p>
  ${raw(errorNotice)}
  ${raw(messageNotice)}
  <form method="post" action="/plans/${plan.id}/stopovers/${candidate.iata}">
    ${raw(reachableSection)}
    ${raw(proposalSection)}
    ${raw(hiddenProposalNotice)}
    ${raw(fallbackSection)}
    ${raw(outsideSection)}
    <h2>Eigene Stadt ergaenzen</h2>
    <div class="field"><label for="manual">Weitere Stopover-Stadt</label>
      <input id="manual" name="manual" value="${manualIata ? airportLabel(airports, manualIata) : ''}" data-airport-input autocomplete="off">
      <span class="help">Leer lassen oder Stadt suchen. Staedte ausserhalb des Korridors werden als manuelle Ergaenzung gekennzeichnet.</span></div>
    <div class="actions">
      <button class="primary" type="submit">Stopover speichern</button>
      <a href="/plans/${plan.id}">Zurueck zum Reiseplan</a>
    </div>
  </form>`;
  return layout(`Stopovers fuer ${candidate.city}`, content);
}

export function errorPage(title: string, message: string, backHref: string, backLabel: string): string {
  return layout(
    title,
    html`<h1>${title}</h1>
  <div class="notice error" role="alert"><strong>Fehler:</strong> ${message}</div>
  <p><a href="${backHref}">${backLabel}</a></p>`,
  );
}

const WEEKDAY_LABELS: Record<string, string> = {
  MO: 'Montag',
  DI: 'Dienstag',
  MI: 'Mittwoch',
  DO: 'Donnerstag',
  FR: 'Freitag',
  SA: 'Samstag',
  SO: 'Sonntag',
};

const WEEKDAY_ORDER = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO'];

export interface WeeklyFormValues {
  airline: string;
  originIata: string;
  destinationIata: string;
  weekdays: string[];
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: string;
  durationMinutes: string;
  nightFlight: boolean;
  note: string;
  archived: boolean;
}

export function defaultWeeklyValues(airports: Airport[]): WeeklyFormValues {
  return {
    airline: '',
    originIata: airports.find((airport) => airport.iata === 'BER')?.iata ?? airports[0]?.iata ?? '',
    destinationIata: '',
    weekdays: [],
    departureTime: '',
    arrivalTime: '',
    arrivalDayOffset: '0',
    durationMinutes: '',
    nightFlight: false,
    note: '',
    archived: false,
  };
}

export function weeklyValuesFromSchedule(schedule: WeeklySchedule): WeeklyFormValues {
  return {
    airline: schedule.airline,
    originIata: schedule.origin.iata,
    destinationIata: schedule.destination.iata,
    weekdays: schedule.weekdays,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    arrivalDayOffset: String(schedule.arrivalDayOffset),
    durationMinutes: String(schedule.durationMinutes),
    nightFlight: schedule.nightFlight,
    note: schedule.note,
    archived: schedule.archived,
  };
}

function weeklyForm(values: WeeklyFormValues, airports: Airport[], action: string, mode: 'create' | 'edit', error?: string): string {
  const errorNotice = error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${error}</div>`
    : '';
  const weekdayBoxes = WEEKDAY_ORDER.map(
    (day) => html`<label class="check"><input type="checkbox" name="weekdays" value="${day}" ${values.weekdays.includes(day) ? raw('checked') : raw('')}> ${WEEKDAY_LABELS[day]}</label>`,
  ).join('');
  return html`${raw(errorNotice)}
  <form method="post" action="${action}">
    <fieldset>
      <legend>Airline und Strecke</legend>
      <div class="field"><label for="airline">Airline</label>
        <input id="airline" name="airline" value="${values.airline}" required></div>
      <div class="row">
        <div class="field"><label for="origin">Startort</label>
          <input id="origin" name="origin" value="${airportDisplay(airports, values.originIata)}" data-airport-input autocomplete="off" required></div>
        <div class="field"><label for="destination">Zielflughafen</label>
          <input id="destination" name="destination" value="${airportDisplay(airports, values.destinationIata)}" data-airport-input autocomplete="off" required></div>
      </div>
      <div class="field"><span>Wochentage</span><div class="row">${raw(weekdayBoxes)}</div></div>
    </fieldset>
    <fieldset>
      <legend>Zeiten</legend>
      <div class="row">
        <div class="field"><label for="departureTime">Abflugzeit</label>
          <input id="departureTime" name="departureTime" type="time" value="${values.departureTime}" required></div>
        <div class="field"><label for="arrivalTime">Ankunftszeit</label>
          <input id="arrivalTime" name="arrivalTime" type="time" value="${values.arrivalTime}" required></div>
      </div>
      <div class="row">
        <div class="field"><label for="arrivalDayOffset">Ankunft am Folgetag</label>
          <input id="arrivalDayOffset" name="arrivalDayOffset" type="number" min="0" max="2" value="${values.arrivalDayOffset}"></div>
        <div class="field"><label for="durationMinutes">Flugdauer in Minuten</label>
          <input id="durationMinutes" name="durationMinutes" type="number" min="1" value="${values.durationMinutes}" required></div>
      </div>
      <div class="field"><span class="check"><input id="nightFlight" name="nightFlight" type="checkbox" ${values.nightFlight ? raw('checked') : raw('')}> <label for="nightFlight">Nachtflug</label></span></div>
      <div class="field"><label for="note">Notiz</label>
        <input id="note" name="note" value="${values.note}"></div>
      ${mode === 'edit' ? html`<div class="field"><span class="check"><input id="archived" name="archived" type="checkbox" ${values.archived ? raw('checked') : raw('')}> <label for="archived">Archiviert</label></span></div>` : raw('')}
    </fieldset>
    <div class="actions">
      <button class="primary" type="submit">Wochenflugplan speichern</button>
      <a href="/weekly-schedules">Abbrechen</a>
    </div>
  </form>`;
}

export function weeklySchedulesPage(params: {
  schedules: WeeklySchedule[];
  airports: Airport[];
  values: WeeklyFormValues;
  airportText?: string;
  weekStart?: string;
  force?: boolean;
  importReport?: WeeklyPatternReport;
  importError?: string;
  error?: string;
}): string {
  const rows = params.schedules
    .map(
      (schedule) => html`<tr>
      <td data-label="Airline">${schedule.airline}${schedule.source === 'aerodatabox' ? ' (AeroDataBox)' : ''}</td>
      <td data-label="Strecke">${schedule.origin.city} (${schedule.origin.iata}) nach ${schedule.destination.city} (${schedule.destination.iata})</td>
      <td data-label="Wochentage">${schedule.weekdays.map((day) => WEEKDAY_LABELS[day] ?? day).join(', ')}</td>
      <td data-label="Zeiten">${schedule.departureTime} bis ${schedule.arrivalTime}${schedule.arrivalDayOffset > 0 ? ` (+${schedule.arrivalDayOffset})` : ''}</td>
      <td data-label="Dauer">${schedule.durationMinutes} Minuten</td>
      <td data-label="Nachtflug">${schedule.nightFlight ? 'ja' : 'nein'}</td>
      <td data-label="Zuletzt gesehen">${schedule.lastSeen ? schedule.lastSeen.slice(0, 10) : '-'}</td>
      <td data-label="Bearbeiten"><a href="/weekly-schedules/${schedule.id}/edit">Bearbeiten</a></td>
    </tr>`,
    )
    .join('');
  const list =
    params.schedules.length === 0
      ? html`<p class="muted">Noch kein aktiver Wochenflugplan.</p>`
      : html`<table>
    <caption>Aktive Wochenflugplaene</caption>
    <thead><tr><th scope="col">Airline</th><th scope="col">Strecke</th><th scope="col">Wochentage</th><th scope="col">Zeiten</th><th scope="col">Dauer</th><th scope="col">Nachtflug</th><th scope="col">Zuletzt gesehen</th><th scope="col"></th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`;
  const importNotice = params.importReport
    ? params.importReport.cached
      ? html`<div class="notice" role="status"><strong>Wochenmuster ${params.importReport.airport} ${params.importReport.weekStart}:</strong> ${params.importReport.message ?? 'Daten sind aktuell; nichts abgerufen.'}</div>`
      : html`<div class="notice" role="status"><strong>Wochenmuster ${params.importReport.airport} ${params.importReport.weekStart}:</strong> ${params.importReport.created} neu, ${params.importReport.updated} aktualisiert, ${params.importReport.flights} Fluege, ${params.importReport.calls} Fenster.${params.importReport.errors.length > 0 ? html` Fehler: ${params.importReport.errors.join('; ')}` : raw('')}</div>`
    : '';
  const importErrorNotice = params.importError
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${params.importError}</div>`
    : '';
  return layout(
    'Wochenflugplaene',
    html`<h1>Wochenflugplaene</h1>
  <p class="lead">Wiederkehrende Flugtage als Merk- und Suchhilfe. Beispielwoche aus AeroDataBox importieren: 14 Fenster, 7 Tage je 00:00-11:59 und 12:00-23:59.</p>
  ${raw(importErrorNotice)}
  ${raw(importNotice)}
  <form method="post" action="/weekly-schedules/import">
    <div class="row">
      <div class="field"><label for="patternAirport">Flughafen</label>
        <input id="patternAirport" name="airport" value="${params.airportText ?? ''}" data-airport-input autocomplete="off" required></div>
      <div class="field"><label for="weekStart">Wochenstart</label>
        <input id="weekStart" name="weekStart" type="date" value="${params.weekStart ?? ''}" required></div>
    </div>
    <div class="field"><span class="check"><input id="patternForce" name="force" type="checkbox" ${params.force ? raw('checked') : raw('')}> <label for="patternForce">Neu abrufen (Cache ignorieren)</label></span></div>
    <div class="actions"><button class="primary" type="submit">Wochenmuster importieren</button></div>
  </form>
  ${raw(list)}
  <h2>Wochenflugplan anlegen</h2>
  ${raw(weeklyForm(params.values, params.airports, '/weekly-schedules', 'create', params.error))}`,
  );
}

export interface StopoverPatternFormValues {
  originText: string;
  hubText: string;
  destinationText: string;
  startDate: string;
  weeks: string;
  minDays: string;
  maxDays: string;
}

export function defaultStopoverPatternValues(startDate: string): StopoverPatternFormValues {
  return {
    originText: '',
    hubText: '',
    destinationText: '',
    startDate,
    weeks: '8',
    minDays: '1',
    maxDays: '2',
  };
}

export function stopoverPatternsPage(params: {
  values: StopoverPatternFormValues;
  result?: StopoverPatternResult;
  error?: string;
}): string {
  const rows = (params.result?.datePairs ?? [])
    .map(
      (candidate) => html`<tr>
      <td data-label="Hinflug">${formatDate(candidate.outboundDate)}</td>
      <td data-label="Ankunft Drehkreuz">${formatDate(candidate.hubArrivalDate)}</td>
      <td data-label="Weiterflug">${formatDate(candidate.onwardDate)}</td>
      <td data-label="Aufenthaltstage">${candidate.stayDays}</td>
      <td data-label="Muster">${candidate.outbound.airline} ${candidate.outbound.departureTime} bis ${candidate.outbound.arrivalTime}; ${candidate.onward.airline} ${candidate.onward.departureTime} bis ${candidate.onward.arrivalTime}</td>
    </tr>`,
    )
    .join('');
  const result =
    params.result?.datePairs && params.result.datePairs.length > 0
      ? html`<table>
    <caption>Stopover-Datumspaare</caption>
    <thead><tr><th scope="col">Hinflug</th><th scope="col">Ankunft Drehkreuz</th><th scope="col">Weiterflug</th><th scope="col">Aufenthaltstage</th><th scope="col">Muster</th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`
      : params.result
        ? html`<div class="notice" role="status">${params.result.message ?? 'Keine Datumspaare im Aufenthaltsfenster'}</div>`
        : '';
  const errorNotice = params.error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${params.error}</div>`
    : '';
  return layout(
    'Stopover-Daten',
    html`<h1>Stopover-Daten</h1>
  <p class="lead">Aus zwei Wochenmustern konkrete Datumspaare fuer einen Stopover berechnen. Die Berechnung ist rein lesend.</p>
  ${raw(errorNotice)}
  <form method="post" action="/stopover-patterns">
    <div class="row">
      <div class="field"><label for="stopoverOrigin">Startort</label>
        <input id="stopoverOrigin" name="origin" value="${params.values.originText}" data-airport-input autocomplete="off" required></div>
      <div class="field"><label for="stopoverHub">Drehkreuz</label>
        <input id="stopoverHub" name="hub" value="${params.values.hubText}" data-airport-input autocomplete="off" required></div>
      <div class="field"><label for="stopoverDestination">Ziel</label>
        <input id="stopoverDestination" name="destination" value="${params.values.destinationText}" data-airport-input autocomplete="off" required></div>
    </div>
    <div class="row">
      <div class="field"><label for="stopoverStartDate">Startdatum</label>
        <input id="stopoverStartDate" name="startDate" type="date" value="${params.values.startDate}" required></div>
      <div class="field"><label for="stopoverWeeks">Wochen</label>
        <input id="stopoverWeeks" name="weeks" type="number" min="1" max="52" value="${params.values.weeks}" required></div>
      <div class="field"><label for="stopoverMinDays">Min. Aufenthaltstage</label>
        <input id="stopoverMinDays" name="minDays" type="number" min="0" max="30" value="${params.values.minDays}" required></div>
      <div class="field"><label for="stopoverMaxDays">Max. Aufenthaltstage</label>
        <input id="stopoverMaxDays" name="maxDays" type="number" min="0" max="30" value="${params.values.maxDays}" required></div>
    </div>
    <div class="actions"><button class="primary" type="submit">Stopover-Daten berechnen</button></div>
  </form>
  ${raw(result)}`,
  );
}

export function weeklyScheduleEditPage(params: {
  schedule: WeeklySchedule;
  airports: Airport[];
  values: WeeklyFormValues;
  error?: string;
}): string {
  return layout(
    'Wochenflugplan bearbeiten',
    html`<h1>Wochenflugplan bearbeiten</h1>
  ${raw(weeklyForm(params.values, params.airports, `/weekly-schedules/${params.schedule.id}`, 'edit', params.error))}`,
  );
}

export interface SegmentFormValues {
  airline: string;
  flightNumber: string;
  originIata: string;
  destinationIata: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  priceAmount: string;
  currency: string;
  priceBasis: string;
  note: string;
  archived: boolean;
}

export function defaultSegmentValues(airports: Airport[]): SegmentFormValues {
  return {
    airline: '',
    flightNumber: '',
    originIata: airports.find((airport) => airport.iata === 'BER')?.iata ?? airports[0]?.iata ?? '',
    destinationIata: '',
    departureDate: '',
    departureTime: '',
    arrivalDate: '',
    arrivalTime: '',
    priceAmount: '',
    currency: 'EUR',
    priceBasis: 'person',
    note: '',
    archived: false,
  };
}

export function segmentValuesFromSegment(segment: FlightSegment): SegmentFormValues {
  return {
    airline: segment.airline,
    flightNumber: segment.flightNumber,
    originIata: segment.origin.iata,
    destinationIata: segment.destination.iata,
    departureDate: segment.departureDate,
    departureTime: segment.departureTime,
    arrivalDate: segment.arrivalDate,
    arrivalTime: segment.arrivalTime,
    priceAmount: String(segment.priceAmount),
    currency: segment.currency,
    priceBasis: segment.priceBasis,
    note: segment.note,
    archived: segment.archived,
  };
}

function segmentForm(values: SegmentFormValues, airports: Airport[], action: string, mode: 'create' | 'edit', error?: string): string {
  const errorNotice = error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${error}</div>`
    : '';
  return html`${raw(errorNotice)}
  <form method="post" action="${action}">
    <fieldset>
      <legend>Flug</legend>
      <div class="row">
        <div class="field"><label for="airline">Airline</label>
          <input id="airline" name="airline" value="${values.airline}" required></div>
        <div class="field"><label for="flightNumber">Flugnummer</label>
          <input id="flightNumber" name="flightNumber" value="${values.flightNumber}"></div>
      </div>
      <div class="row">
        <div class="field"><label for="origin">Startort</label>
          <input id="origin" name="origin" value="${airportDisplay(airports, values.originIata)}" data-airport-input autocomplete="off" required></div>
        <div class="field"><label for="destination">Zielflughafen</label>
          <input id="destination" name="destination" value="${airportDisplay(airports, values.destinationIata)}" data-airport-input autocomplete="off" required></div>
      </div>
      <div class="row">
        <div class="field"><label for="departureDate">Abflugdatum</label>
          <input id="departureDate" name="departureDate" type="date" value="${values.departureDate}" required></div>
        <div class="field"><label for="departureTime">Abflugzeit</label>
          <input id="departureTime" name="departureTime" type="time" value="${values.departureTime}" required></div>
      </div>
      <div class="row">
        <div class="field"><label for="arrivalDate">Ankunftsdatum</label>
          <input id="arrivalDate" name="arrivalDate" type="date" value="${values.arrivalDate}" required></div>
        <div class="field"><label for="arrivalTime">Ankunftszeit</label>
          <input id="arrivalTime" name="arrivalTime" type="time" value="${values.arrivalTime}" required></div>
      </div>
    </fieldset>
    <fieldset>
      <legend>Preis-Snapshot</legend>
      <div class="row">
        <div class="field"><label for="priceAmount">Preis</label>
          <input id="priceAmount" name="priceAmount" type="number" min="0" step="0.01" value="${values.priceAmount}" required></div>
        <div class="field"><label for="currency">Waehrung</label>
          <input id="currency" name="currency" value="${values.currency}" required></div>
      </div>
      <div class="field"><label for="priceBasis">Bezugsbasis</label>
        <select id="priceBasis" name="priceBasis">
          <option value="person" ${values.priceBasis === 'person' ? raw('selected') : raw('')}>pro Person</option>
          <option value="family" ${values.priceBasis === 'family' ? raw('selected') : raw('')}>fuer Familie</option>
        </select></div>
      <div class="field"><label for="note">Notiz</label>
        <input id="note" name="note" value="${values.note}"></div>
      ${mode === 'edit' ? html`<div class="field"><span class="check"><input id="archived" name="archived" type="checkbox" ${values.archived ? raw('checked') : raw('')}> <label for="archived">Archiviert</label></span></div>` : raw('')}
    </fieldset>
    <div class="actions">
      <button class="primary" type="submit">Flugsegment speichern</button>
      <a href="/segments">Abbrechen</a>
    </div>
  </form>`;
}

export function segmentsPage(params: {
  segments: FlightSegment[];
  airports: Airport[];
  values: SegmentFormValues;
  error?: string;
}): string {
  const rows = params.segments
    .map(
      (segment) => html`<tr>
      <td data-label="Airline">${segment.airline} ${segment.flightNumber}</td>
      <td data-label="Strecke">${segment.origin.city} (${segment.origin.iata}) nach ${segment.destination.city} (${segment.destination.iata})</td>
      <td data-label="Abflug">${formatDate(segment.departureDate)} ${segment.departureTime}</td>
      <td data-label="Ankunft">${formatDate(segment.arrivalDate)} ${segment.arrivalTime}</td>
      <td data-label="Preis">${segment.priceAmount} ${segment.currency} ${segment.priceBasis === 'person' ? 'pro Person' : 'fuer Familie'}</td>
      <td data-label="Snapshot">${segment.priceCapturedAt.slice(0, 10)}</td>
      <td data-label="Nachtflug">${segment.nightFlight ? 'ja' : 'nein'}</td>
      <td data-label="Bearbeiten"><a href="/segments/${segment.id}/edit">Bearbeiten</a></td>
    </tr>`,
    )
    .join('');
  const list =
    params.segments.length === 0
      ? html`<p class="muted">Noch kein aktives Flugsegment.</p>`
      : html`<table>
    <caption>Aktive Flugsegmente</caption>
    <thead><tr><th scope="col">Airline</th><th scope="col">Strecke</th><th scope="col">Abflug</th><th scope="col">Ankunft</th><th scope="col">Preis</th><th scope="col">Snapshot</th><th scope="col">Nachtflug</th><th scope="col"></th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`;
  return layout(
    'Flugsegmente',
    html`<h1>Flugsegmente</h1>
  <p class="lead">Datierte Direktfluege mit Preis-Snapshot.</p>
  ${raw(list)}
  <h2>Flugsegment anlegen</h2>
  ${raw(segmentForm(params.values, params.airports, '/segments', 'create', params.error))}`,
  );
}

export function segmentEditPage(params: {
  segment: FlightSegment;
  airports: Airport[];
  values: SegmentFormValues;
  error?: string;
}): string {
  return layout(
    'Flugsegment bearbeiten',
    html`<h1>Flugsegment bearbeiten</h1>
  ${raw(segmentForm(params.values, params.airports, `/segments/${params.segment.id}`, 'edit', params.error))}`,
  );
}

export function comparePage(
  plan: TravelPlan,
  result: { routes: import('../domain/route-comparison.js').RouteCombination[]; message?: string },
  sort: 'price' | 'score',
): string {
  const message = result.message
    ? html`<div class="notice" role="status"><strong>Hinweis:</strong> ${result.message}</div>`
    : '';
  const rows = result.routes
    .map((route) => {
      const oldest = [...route.outboundSegments, ...route.returnSegments]
        .map((segment) => segment.priceCapturedAt)
        .sort()[0];
      return html`<tr>
        <td data-label="Ziel">${route.candidateCity} (${route.candidateIata})</td>
        <td data-label="Hin-Stopover">${route.outboundStopover ?? 'direkt'}</td>
        <td data-label="Rueck-Stopover">${route.returnStopover ?? 'direkt'}</td>
        <td data-label="Abreise">${formatDate(route.departureDate)}</td>
        <td data-label="Rueckkehr">${formatDate(route.returnDate)}</td>
        <td data-label="Tage">${route.tripDays}</td>
        <td data-label="Familienpreis">${route.totalPrice} ${route.currency}</td>
        <td data-label="Nachtflug-Anteil">${route.nightSharePercent} Prozent</td>
        <td data-label="Korridor-Abweichungen">${route.outsideCorridorCount}</td>
        <td data-label="Aeltester Preis-Snapshot">${oldest ? oldest.slice(0, 10) : 'unbekannt'}</td>
        <td data-label="Speichern">
          <form method="post" action="/plans/${plan.id}/routes">
            <input type="hidden" name="candidate" value="${route.candidateIata}">
            <input type="hidden" name="outboundStopover" value="${route.outboundStopover ?? ''}">
            <input type="hidden" name="returnStopover" value="${route.returnStopover ?? ''}">
            <input type="hidden" name="outboundIds" value="${route.outboundSegments.map((segment) => segment.id).join(',')}">
            <input type="hidden" name="returnIds" value="${route.returnSegments.map((segment) => segment.id).join(',')}">
            <button class="primary" type="submit">Route speichern</button>
          </form>
        </td>
      </tr>`;
    })
    .join('');
  const table =
    result.routes.length === 0
      ? html`<p class="muted">Keine Route fuer diesen Reiseplan.</p>`
      : html`<table>
    <caption>Gueltige Routen</caption>
    <thead><tr><th scope="col">Ziel</th><th scope="col">Hin-Stopover</th><th scope="col">Rueck-Stopover</th><th scope="col">Abreise</th><th scope="col">Rueckkehr</th><th scope="col">Tage</th><th scope="col">Familienpreis</th><th scope="col">Nachtflug-Anteil</th><th scope="col">Korridor-Abweichungen</th><th scope="col">Aeltester Preis-Snapshot</th><th scope="col">Speichern</th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`;
  return layout(
    `Routenvergleich ${plan.name}`,
    html`<h1>Routenvergleich: ${plan.name}</h1>
  <p class="lead">Startort ${plan.origin.city}, ${plan.travelers} Personen. ${sort === 'price' ? 'Sortierung nach Familienpreis.' : 'Sortierung nach Gesamtbewertung.'}</p>
  <p><a href="/plans/${plan.id}/compare?sort=price">Nach Familienpreis sortieren</a> | <a href="/plans/${plan.id}/compare?sort=score">Nach Gesamtbewertung sortieren</a></p>
  ${raw(message)}
  ${raw(table)}`,
  );
}

function savedRoutesSection(plan: TravelPlan, routes: SavedRoute[]): string {
  if (routes.length === 0) {
    return html`<h2>Gespeicherte Flugrouten</h2><p class="muted">Noch keine Flugroute gespeichert.</p>`;
  }
  const rows = routes
    .map((route) => {
      const status = bookingStatus(route);
      return html`<tr>
        <td data-label="Ziel">${route.candidateCity}</td>
        <td data-label="Hin-Stopover">${route.outboundStopover ?? 'direkt'}</td>
        <td data-label="Rueck-Stopover">${route.returnStopover ?? 'direkt'}</td>
        <td data-label="Familienpreis">${route.totalPrice} ${route.currency}</td>
        <td data-label="Status">${status.label} (${status.booked} von ${status.total})</td>
        <td data-label="Favorit">${route.favorite ? 'ja' : 'nein'}</td>
        <td data-label="Oeffnen"><a href="/plans/${plan.id}/routes/${route.id}">Oeffnen</a></td>
      </tr>`;
    })
    .join('');
  return html`<h2>Gespeicherte Flugrouten</h2>
  <table>
    <caption>Favoriten und Buchungsstand</caption>
    <thead><tr><th scope="col">Ziel</th><th scope="col">Hin-Stopover</th><th scope="col">Rueck-Stopover</th><th scope="col">Familienpreis</th><th scope="col">Status</th><th scope="col">Favorit</th><th scope="col"></th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`;
}

export function savedRoutePage(route: SavedRoute, error?: string): string {
  const status = bookingStatus(route);
  const sums = paidAndOpen(route);
  const errorNotice = error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${error}</div>`
    : '';
  const segmentRows = route.segments
    .map((segment, index) => {
      const booking = segment.booking;
      const bookingCell =
        booking.status === 'booked'
          ? html`<div><strong>Extern gebucht</strong><br>PNR ${booking.pnr ?? '-'}<br>Plattform ${booking.platform ?? '-'}<br>Gezahlt ${booking.paidAmount ?? 0} ${segment.currency}</div>
            <form method="post" action="/plans/${route.planId}/routes/${route.id}/segments/${index}">
              <input type="hidden" name="action" value="reset">
              <button class="secondary" type="submit">Buchung zuruecksetzen</button>
            </form>`
          : html`<form method="post" action="/plans/${route.planId}/routes/${route.id}/segments/${index}">
              <input type="hidden" name="action" value="book">
              <div class="field"><label for="pnr-${index}">PNR</label><input id="pnr-${index}" name="pnr"></div>
              <div class="field"><label for="platform-${index}">Plattform</label><input id="platform-${index}" name="platform"></div>
              <div class="field"><label for="paid-${index}">Gezahlter Betrag</label><input id="paid-${index}" name="paidAmount" type="number" min="0" step="0.01"></div>
              <button class="primary" type="submit">Als extern gebucht markieren</button>
            </form>`;
      return html`<tr>
        <td data-label="Segment">${segment.airline} ${segment.flightNumber}<br>${segment.origin.city} (${segment.origin.iata}) nach ${segment.destination.city} (${segment.destination.iata})</td>
        <td data-label="Abflug">${formatDate(segment.departureDate)} ${segment.departureTime}</td>
        <td data-label="Ankunft">${formatDate(segment.arrivalDate)} ${segment.arrivalTime}</td>
        <td data-label="Preis-Snapshot">${segment.priceAmount} ${segment.currency} ${segment.priceBasis === 'person' ? 'pro Person' : 'fuer Familie'}<br><span class="muted">${segment.priceCapturedAt.slice(0, 10)}</span></td>
        <td data-label="Buchung">${raw(bookingCell)}</td>
      </tr>`;
    })
    .join('');
  return layout(
    `Flugroute ${route.candidateCity}`,
    html`<h1>Flugroute ${route.candidateCity} (${route.candidateIata})</h1>
  <p class="lead">Reiseplan ${route.planName}. Status: ${status.label} (${status.booked} von ${status.total}). Familienpreis ${route.totalPrice} ${route.currency}, gezahlt ${sums.paid} ${route.currency}, offen ${sums.open} ${route.currency}.</p>
  ${raw(errorNotice)}
  <p><a href="/plans/${route.planId}">Zurueck zum Reiseplan</a></p>
  <table>
    <caption>Segmente und Buchungsstand</caption>
    <thead><tr><th scope="col">Segment</th><th scope="col">Abflug</th><th scope="col">Ankunft</th><th scope="col">Preis-Snapshot</th><th scope="col">Buchung</th></tr></thead>
    <tbody>${raw(segmentRows)}</tbody>
  </table>
  <h2>Route organisieren</h2>
  <form method="post" action="/plans/${route.planId}/routes/${route.id}">
    <div class="field"><span class="check"><input id="favorite" name="favorite" type="checkbox" ${route.favorite ? raw('checked') : raw('')}> <label for="favorite">Favorit</label></span></div>
    <div class="field"><label for="note">Notiz</label><input id="note" name="note" value="${route.note}"></div>
    <div class="field"><span class="check"><input id="discarded" name="discarded" type="checkbox" ${route.discarded ? raw('checked') : raw('')}> <label for="discarded">Route verwerfen</label></span></div>
    <div class="field"><span class="check"><input id="confirm" name="confirm" type="checkbox"> <label for="confirm">Verwerfen bestaetigen</label></span></div>
    <div class="actions"><button class="primary" type="submit">Flugroute speichern</button></div>
  </form>`,
  );
}

export function quotaPage(
  status: { maxPerPeriod: number; used: number; remaining: number; periodStart: string },
  error?: string,
): string {
  const errorNotice = error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${error}</div>`
    : '';
  return layout(
    'Abfragekontingent',
    html`<h1>Abfragekontingent</h1>
  <p class="lead">${status.used} von ${status.maxPerPeriod} Anfragen im laufenden Monat, ${status.remaining} verfuegbar. Reset am ${status.periodStart}.</p>
  ${raw(errorNotice)}
  <form method="post" action="/settings/quota">
    <div class="field"><label for="maxPerPeriod">Monatliches Abfragekontingent</label>
      <input id="maxPerPeriod" name="maxPerPeriod" type="number" min="0" value="${status.maxPerPeriod}" required>
      <span class="help">0 pausiert alle neuen Suchen.</span></div>
    <div class="actions"><button class="primary" type="submit">Kontingent speichern</button></div>
  </form>`,
  );
}

export interface SearchFormValues {
  candidateIata: string;
  from: string;
  to: string;
  weeklyFilter: boolean;
}

export function searchPage(
  plan: TravelPlan,
  values: SearchFormValues,
  result?: {
    status: 'completed' | 'blocked' | 'failed';
    requested: number;
    created: number;
    updated: number;
    used: number;
    max: number;
    message?: string;
  },
  error?: string,
): string {
  const errorNotice = error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${error}</div>`
    : '';
  const resultNotice = result
    ? result.status === 'completed'
      ? html`<div class="notice" role="status"><strong>Suchlauf abgeschlossen:</strong> ${result.created} neue Segmente, ${result.updated} aktualisiert. ${result.used} von ${result.max} Anfragen verbraucht.</div>`
      : html`<div class="notice" role="status"><strong>${result.message ?? 'Suchlauf nicht abgeschlossen'}:</strong> ${result.requested} Anfragen angefragt, ${result.used} von ${result.max} verbraucht.</div>`
    : '';
  const options = plan.candidates
    .map(
      (candidate) =>
        html`<option value="${candidate.iata}" ${values.candidateIata === candidate.iata ? raw('selected') : raw('')}>${candidate.city} (${candidate.iata})</option>`,
    )
    .join('');
  return layout(
    `Flugsegmente suchen ${plan.name}`,
    html`<h1>Flugsegmente suchen: ${plan.name}</h1>
  <p class="lead">Startort ${plan.origin.city}. Direktfluege werden als externe Segmente mit Preis-Snapshot uebernommen.</p>
  ${raw(errorNotice)}
  ${raw(resultNotice)}
  <form method="post" action="/plans/${plan.id}/search">
    <div class="field"><label for="destination">Zielkandidat</label><select id="destination" name="destination">${raw(options)}</select></div>
    <div class="row">
      <div class="field"><label for="from">Von</label><input id="from" name="from" type="date" value="${values.from}" required></div>
      <div class="field"><label for="to">Bis</label><input id="to" name="to" type="date" value="${values.to}" required></div>
    </div>
    <div class="field"><span class="check"><input id="weeklyFilter" name="weeklyFilter" type="checkbox" ${values.weeklyFilter ? raw('checked') : raw('')}> <label for="weeklyFilter">Nur Wochenflugplan-Tage</label></span></div>
    <div class="actions"><button class="primary" type="submit">Segmente suchen</button></div>
  </form>
  <p><a href="/segments">Zum Segmentbestand</a></p>`,
  );
}

export function connectionsPage(params: {
  connections: AirportConnection[];
  text: string;
  report?: { created: number; reactivated: number; skipped: number; errors: string[] };
  berReport?: { created: number; updated: number; skipped: number; errors: string[] };
  error?: string;
}): string {
  const errorNotice = params.error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${params.error}</div>`
    : '';
  const reportNotice = params.report
    ? html`<div class="notice" role="status"><strong>Bericht:</strong> ${params.report.created} neu, ${params.report.reactivated} reaktiviert, ${params.report.skipped} uebersprungen.${params.report.errors.length > 0 ? html` Fehler: ${params.report.errors.join('; ')}` : raw('')}</div>`
    : '';
  const berNotice = params.berReport
    ? html`<div class="notice" role="status"><strong>BER-Import:</strong> ${params.berReport.created} neu, ${params.berReport.updated} aktualisiert, ${params.berReport.skipped} uebersprungen.${params.berReport.errors.length > 0 ? html` Fehler: ${params.berReport.errors.join('; ')}` : raw('')}</div>`
    : '';
  const rows = params.connections
    .map(
      (connection) => html`<tr>
      <td data-label="Strecke">${connection.origin.city} (${connection.origin.iata}) nach ${connection.destination.city} (${connection.destination.iata})</td>
      <td data-label="Airline">${connection.airline || '-'}</td>
      <td data-label="Flugzeit">${connection.durationMinutes ? `${Math.floor(connection.durationMinutes / 60)}:${String(connection.durationMinutes % 60).padStart(2, '0')} h` : '-'}</td>
      <td data-label="Archivieren"><label><input type="checkbox" name="archive" value="${connection.id}"> archivieren</label></td>
    </tr>`,
    )
    .join('');
  const list =
    params.connections.length === 0
      ? html`<p class="muted">Noch keine Flugverbindung erfasst.</p>`
      : html`<form method="post" action="/connections/archive">
    <table>
      <caption>Erfasste Flugverbindungen</caption>
      <thead><tr><th scope="col">Strecke</th><th scope="col">Airline</th><th scope="col">Flugzeit</th><th scope="col"></th></tr></thead>
      <tbody>${raw(rows)}</tbody>
    </table>
    <div class="actions"><button class="secondary" type="submit">Auswahl archivieren</button></div>
  </form>`;
  return layout(
    'Flugverbindungen',
    html`<h1>Flugverbindungen</h1>
  <p class="lead">Direkte Strecken zwischen zwei Flughaefen, ohne Datum, Wochentag oder Preis. Eine Verbindung pro Zeile, z. B. <code>BER-DOH; Qatar Airways</code>.</p>
  ${raw(errorNotice)}
  ${raw(reportNotice)}
  ${raw(berNotice)}
  ${raw(list)}
  <form method="post" action="/connections/import-ber">
    <div class="actions"><button class="secondary" type="submit">BER-Ziele importieren</button></div>
  </form>
  <h2>Verbindungen eingeben</h2>
  <form method="post" action="/connections">
    <div class="field"><label for="connections">Verbindungen</label>
      <textarea id="connections" name="connections" rows="6">${params.text}</textarea>
      <span class="help">Formate: <code>BER-DOH</code>, <code>BER -&gt; DOH</code>, <code>BER-DOH; Qatar Airways</code>. Eine Zeile pro Verbindung.</span></div>
    <div class="actions"><button class="primary" type="submit">Verbindungen speichern</button></div>
  </form>`,
  );
}

export interface ConnectionSearchFormValues {
  originText: string;
  destinationText: string;
  maxStops: string;
}

export function defaultConnectionSearchValues(): ConnectionSearchFormValues {
  return { originText: '', destinationText: '', maxStops: '1' };
}

function seasonLabel(season: AirportConnection['season']): string {
  if (season === 'summer') {
    return 'Sommer';
  }
  if (season === 'winter') {
    return 'Winter';
  }
  return '-';
}

function durationLabel(minutes?: number): string {
  if (!minutes) {
    return '-';
  }
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')} h`;
}

function dailyFlightsLabel(value?: number): string {
  return value === undefined ? '-' : value.toFixed(1);
}

function provenanceTag(provenance: ConnectionLeg['provenance']): string {
  return provenance === 'direct'
    ? html`<span class="tag direct">direkt</span>`
    : html`<span class="tag derived">abgeleitet</span>`;
}

function connectionLegLabel(leg: ConnectionLeg): string {
  return `${leg.from.city} (${leg.from.iata}) nach ${leg.to.city} (${leg.to.iata})`;
}

function connectionMeta(connection: AirportConnection): string {
  const parts: string[] = [];
  if (connection.airline) {
    parts.push(connection.airline);
  }
  if (connection.dailyFlights !== undefined) {
    parts.push(`${dailyFlightsLabel(connection.dailyFlights)} Fluege/Tag`);
  }
  if (connection.season) {
    parts.push(seasonLabel(connection.season));
  }
  if (connection.durationMinutes) {
    parts.push(durationLabel(connection.durationMinutes));
  }
  return parts.length > 0 ? parts.join(' · ') : '-';
}

function connectionLegDetails(leg: ConnectionLeg): string {
  return html`<div><strong>${connectionLegLabel(leg)}</strong></div>
    <div class="muted">${connectionMeta(leg.connection)}</div>
    <div>${raw(provenanceTag(leg.provenance))}</div>`;
}

export function connectionSearchPage(params: {
  values: ConnectionSearchFormValues;
  result?: ConnectionSearchResult;
  originIata?: string;
  destinationIata?: string;
  originLabel?: string;
  destinationLabel?: string;
  error?: string;
}): string {
  const errorNotice = params.error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${params.error}</div>`
    : '';
  const direct = params.result?.direct ?? [];
  const oneStop = params.result?.oneStop ?? [];
  const twoStop = params.result?.twoStop ?? [];
  const directRows = direct
    .map(
      (entry) => html`<tr>
      <td data-label="Strecke">${connectionLegLabel(entry.leg)}</td>
      <td data-label="Airline">${entry.leg.connection.airline || '-'}</td>
      <td data-label="Taegliche Fluege">${dailyFlightsLabel(entry.leg.connection.dailyFlights)}</td>
      <td data-label="Saison">${seasonLabel(entry.leg.connection.season)}</td>
      <td data-label="Dauer">${durationLabel(entry.leg.connection.durationMinutes)}</td>
      <td data-label="Richtung">${raw(provenanceTag(entry.leg.provenance))}</td>
      <td data-label="Preise"><a href="${priceSearchHref(`${entry.leg.from.iata}-${entry.leg.to.iata}`)}">Preise suchen</a></td>
    </tr>`,
    )
    .join('');
  const oneStopRows = oneStop
    .map(
      (entry) => html`<tr>
      <td data-label="Stopp"><strong>${entry.hub.city} (${entry.hub.iata})</strong></td>
      <td data-label="1. Leg">${raw(connectionLegDetails(entry.first))}</td>
      <td data-label="2. Leg">${raw(connectionLegDetails(entry.second))}</td>
      <td data-label="Preise"><a href="${priceSearchHref(`${entry.first.from.iata}-${entry.first.to.iata},${entry.second.from.iata}-${entry.second.to.iata}`)}">Preise suchen</a></td>
    </tr>`,
    )
    .join('');
  const twoStopRows = twoStop
    .map(
      (entry) => html`<tr>
      <td data-label="1. Stopp"><strong>${entry.firstHub.city} (${entry.firstHub.iata})</strong></td>
      <td data-label="2. Stopp"><strong>${entry.secondHub.city} (${entry.secondHub.iata})</strong></td>
      <td data-label="1. Leg">${raw(connectionLegDetails(entry.first))}</td>
      <td data-label="2. Leg">${raw(connectionLegDetails(entry.second))}</td>
      <td data-label="3. Leg">${raw(connectionLegDetails(entry.third))}</td>
      <td data-label="Verbindung">${connectionStatusLabel(entry.connection)}</td>
      <td data-label="Preise"><a href="${priceSearchHref(`${entry.first.from.iata}-${entry.first.to.iata},${entry.second.from.iata}-${entry.second.to.iata},${entry.third.from.iata}-${entry.third.to.iata}`)}">Preise suchen</a></td>
    </tr>`,
    )
    .join('');
  const hasEntries = direct.length > 0 || oneStop.length > 0 || twoStop.length > 0;
  const summary =
    params.result && hasEntries
      ? html`<p class="muted">${direct.length} Direktverbindung${direct.length === 1 ? '' : 'en'}, ${oneStop.length} Verbindung${oneStop.length === 1 ? '' : 'en'} mit einem Stopp, ${twoStop.length} Verbindung${twoStop.length === 1 ? '' : 'en'} mit zwei Stopps.</p>`
      : '';
  const directList = params.result
    ? direct.length > 0
      ? html`<h2>Direktverbindungen</h2>
    <table>
      <thead><tr><th scope="col">Strecke</th><th scope="col">Airline</th><th scope="col">Taegliche Fluege</th><th scope="col">Saison</th><th scope="col">Dauer</th><th scope="col">Richtung</th><th scope="col">Preise</th></tr></thead>
      <tbody>${raw(directRows)}</tbody>
    </table>`
      : html`<h2>Direktverbindungen</h2><p class="muted">Keine Direktverbindung.</p>`
    : '';
  const oneStopList =
    params.result && Number(params.values.maxStops) >= 1
      ? oneStop.length > 0
        ? html`<h2>Mit einem Stopp</h2>
    <table>
      <thead><tr><th scope="col">Stopp</th><th scope="col">1. Leg</th><th scope="col">2. Leg</th><th scope="col">Preise</th></tr></thead>
      <tbody>${raw(oneStopRows)}</tbody>
    </table>`
        : html`<h2>Mit einem Stopp</h2><p class="muted">Keine Verbindung mit einem Stopp.</p>`
      : '';
  const twoStopList =
    params.result && Number(params.values.maxStops) >= 2
      ? twoStop.length > 0
        ? html`<h2>Mit zwei Stopps</h2>
    <table>
      <thead><tr><th scope="col">1. Stopp</th><th scope="col">2. Stopp</th><th scope="col">1. Leg</th><th scope="col">2. Leg</th><th scope="col">3. Leg</th><th scope="col">Verbindung</th><th scope="col">Preise</th></tr></thead>
      <tbody>${raw(twoStopRows)}</tbody>
    </table>`
        : html`<h2>Mit zwei Stopps</h2><p class="muted">Keine Verbindung mit zwei Stopps.</p>`
      : '';
  const resultNotice = params.result?.message
    ? html`<div class="notice" role="status"><strong>${params.result.message}</strong>
      <p class="help">Die Suche nutzt nur gespeicherte Direktstrecken. Weitere Netze unter <a href="/network">Netzwerk</a> importieren oder Strecken unter <a href="/connections">Verbindungen</a> ergaenzen.</p></div>`
    : '';
  const searchUrlParams = new URLSearchParams({
    origin: params.values.originText,
    destination: params.values.destinationText,
    maxStops: params.values.maxStops,
  });
  const returnTo = `/connection-search?${searchUrlParams.toString()}`;
  const today = new Date().toISOString().slice(0, 10);
  const expandSection =
    params.result?.message &&
    params.originIata &&
    params.destinationIata &&
    params.originLabel &&
    params.destinationLabel
      ? html`<div class="card">
    <h2>Netzwerk erweitern</h2>
    <p class="help">Die Suche nutzt nur gespeicherte Direktstrecken. Lade das Netzwerk eines Flughafens, um dessen Direktziele zu sehen. Jeder Import kostet eine Anfrage, sofern keine frischen Daten im Cache liegen.</p>
    <div class="actions">
      <form method="post" action="/network/import">
        <input type="hidden" name="airport" value="${params.originLabel}">
        <input type="hidden" name="date" value="${today}">
        <input type="hidden" name="returnTo" value="${returnTo}">
        <button class="secondary" type="submit">Netzwerk von ${params.originLabel} laden</button>
      </form>
      <form method="post" action="/network/import">
        <input type="hidden" name="airport" value="${params.destinationLabel}">
        <input type="hidden" name="date" value="${today}">
        <input type="hidden" name="returnTo" value="${returnTo}">
        <button class="secondary" type="submit">Netzwerk von ${params.destinationLabel} laden</button>
      </form>
    </div>
  </div>`
      : '';
  return layout(
    'Verbindungssuche',
    html`<h1>Verbindungssuche</h1>
  <p class="lead">Direkte und Ein-Stopp-Verbindungen aus dem gespeicherten Streckennetz. Keine Preise, keine Buchung.</p>
  ${raw(errorNotice)}
  <form method="get" action="/connection-search">
    <div class="row">
      <div class="field"><label for="connectionOrigin">Startort</label>
        <input id="connectionOrigin" name="origin" value="${params.values.originText}" data-airport-input autocomplete="off" required></div>
      <div class="field"><label for="connectionDestination">Ziel</label>
        <input id="connectionDestination" name="destination" value="${params.values.destinationText}" data-airport-input autocomplete="off" required></div>
      <div class="field"><label for="connectionMaxStops">Max. Stopps</label>
        <select id="connectionMaxStops" name="maxStops">
          <option value="0" ${params.values.maxStops === '0' ? raw('selected') : raw('')}>0</option>
          <option value="1" ${params.values.maxStops === '1' ? raw('selected') : raw('')}>1</option>
          <option value="2" ${params.values.maxStops === '2' ? raw('selected') : raw('')}>2</option>
        </select></div>
    </div>
    <div class="actions"><button class="primary" type="submit">Verbindungen suchen</button></div>
  </form>
  ${raw(resultNotice)}
  ${raw(summary)}
  ${raw(expandSection)}
  <p class="help"><strong>abgeleitet</strong> bedeutet: Die Strecke ist nur in der Gegenrichtung gespeichert. Die Anwendung nimmt an, dass sie in beide Richtungen fliegt. Direkte Strecken pflegst du unter <a href="/connections">Verbindungen</a>, Netzdaten importierst du unter <a href="/network">Netzwerk</a>.</p>
  ${raw(directList)}
  ${raw(oneStopList)}
  ${raw(twoStopList)}`,
  );
}

export interface PriceSearchFormValues {
  legs: string;
  dates: string[];
  adults: string;
  children: string;
  carryOnBags: string;
  checkedBags: string;
  cabinClass: string;
  maxStopsPerLeg: string;
  providers: string;
  force: boolean;
}

export function defaultPriceSearchValues(legs: PriceLeg[], dates: string[]): PriceSearchFormValues {
  return {
    legs: legs.map((leg) => `${leg.originIata}-${leg.destinationIata}`).join(','),
    dates: legs.map((_, index) => dates[index] ?? ''),
    adults: '1',
    children: '0',
    carryOnBags: '0',
    checkedBags: '0',
    cabinClass: 'economy',
    maxStopsPerLeg: '0',
    providers: 'serpapi',
    force: false,
  };
}

const PRICE_PROVIDER_LABELS: Record<PriceProviderId, string> = {
  serpapi: 'SerpApi',
  ignav: 'Ignav',
};

function priceProviderLabel(provider: PriceProviderId): string {
  return PRICE_PROVIDER_LABELS[provider] ?? provider;
}

function priceFormat(amount: number, currency: string): string {
  return `${amount.toFixed(2)} ${currency}`;
}

function localDateTime(value: string): string {
  if (!value) {
    return '-';
  }
  const normalized = value.replace(' ', 'T');
  const [date, time] = normalized.split('T');
  return `${formatDate(date ?? '')} ${time ?? ''}`.trim();
}

function priceOfferAirlines(offer: PriceSearchResult['legs'][number]['offers'][number]): string {
  const airlines = [...new Set(offer.segments.map((segment) => segment.airline).filter(Boolean))];
  return airlines.length > 0 ? airlines.join(', ') : '-';
}

function priceOfferFlights(offer: PriceSearchResult['legs'][number]['offers'][number]): string {
  const flights = offer.segments.map((segment) => segment.flightNumber).filter(Boolean);
  return flights.length > 0 ? flights.join(', ') : '-';
}

function priceSearchHref(legs: string): string {
  return `/price-search?legs=${encodeURIComponent(legs)}`;
}

function priceLegResultSection(
  legResult: PriceSearchResult['legs'][number],
  airports: Airport[],
): string {
  const rows = legResult.offers
    .map(
      (offer, index) => html`<tr>
      <td data-label="Anbieter">${priceProviderLabel(offer.provider)}${index === 0 ? raw(html` <span class="tag direct">guenstigste</span>`) : raw('')}</td>
      <td data-label="Preis"><strong>${priceFormat(offer.priceAmount, offer.currency)}</strong></td>
      <td data-label="Airline">${priceOfferAirlines(offer)}</td>
      <td data-label="Abflug">${offer.segments[0] ? localDateTime(offer.segments[0].departureLocal) : '-'}</td>
      <td data-label="Ankunft">${offer.segments.length > 0 ? localDateTime(offer.segments[offer.segments.length - 1]?.arrivalLocal ?? '') : '-'}</td>
      <td data-label="Dauer">${durationLabel(offer.durationMinutes)}</td>
      <td data-label="Verbindungen im Leg">${offer.stops}</td>
      <td data-label="Segmente">${priceOfferFlights(offer)}</td>
    </tr>`,
    )
    .join('');
  const errorNotice = legResult.errors.length > 0
    ? html`<div class="notice error" role="alert">${legResult.errors.join('; ')}</div>`
    : '';
  const table = legResult.offers.length > 0
    ? html`<table>
    <thead><tr><th scope="col">Anbieter</th><th scope="col">Preis</th><th scope="col">Airline</th><th scope="col">Abflug</th><th scope="col">Ankunft</th><th scope="col">Dauer</th><th scope="col">Verbindungen im Leg</th><th scope="col">Segmente</th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`
    : html`<p class="muted">Keine Angebote fuer dieses Leg.</p>`;
  return html`<section>
  <h2>${airportLabel(airports, legResult.leg.originIata)} nach ${airportLabel(airports, legResult.leg.destinationIata)} am ${formatDate(legResult.leg.date)}</h2>
  ${legResult.cached ? raw(html`<p class="help">Dieses Leg kommt aus dem Cache.</p>`) : raw('')}
  ${raw(errorNotice)}
  ${raw(table)}
</section>`;
}

export function priceSearchPage(params: {
  values: PriceSearchFormValues;
  legs: PriceLeg[];
  airports: Airport[];
  quota?: Record<PriceProviderId, PriceQuotaStatus>;
  result?: PriceSearchResult;
  error?: string;
}): string {
  const errorNotice = params.error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${params.error}</div>`
    : '';
  const route = params.legs
    .map(
      (leg, index) =>
        html`<li>Leg ${index + 1}: ${airportLabel(params.airports, leg.originIata)} nach ${airportLabel(params.airports, leg.destinationIata)}</li>`,
    )
    .join('');
  const dateFields = params.legs
    .map(
      (leg, index) => html`<div class="field"><label for="priceDate${index}">Datum Leg ${index + 1}</label>
        <input id="priceDate${index}" name="date" type="date" value="${params.values.dates[index] ?? leg.date}" required>
        <span class="help">${airportLabel(params.airports, leg.originIata)} nach ${airportLabel(params.airports, leg.destinationIata)}</span></div>`,
    )
    .join('');
  const quotaLine = params.quota
    ? html`<p class="help">Kontingent: SerpApi ${params.quota.serpapi.used}/${params.quota.serpapi.max}, Ignav ${params.quota.ignav.used}/${params.quota.ignav.max}. Standard ist SerpApi; "Beide" kostet zwei Anfragen je Leg.</p>`
    : '';
  const summary = params.result
    ? html`<p class="muted">${params.result.requestedCount} neue Anbieter-Abfragen, ${params.result.cachedCount} Legs aus dem Cache.</p>`
    : '';
  const totalNotice = params.result
    ? params.result.total !== null
      ? html`<div class="notice" role="status"><strong>Gesamtsumme: ${priceFormat(params.result.total, params.result.currency)}</strong> <span class="tag direct">getrennte Buchungen</span><p class="help">${params.values.adults} Erwachsene, ${params.values.children} Kinder, ${params.values.carryOnBags} Handgepaeck, ${params.values.checkedBags} Aufgabegepaeck, ${params.result.legs.length} Legs je one-way, max. ${params.values.maxStopsPerLeg} Verbindungen je Leg. Der Stopover in der Stadt zaehlt nicht als Verbindung. Summe der guenstigsten Leg-Angebote; keine durchgehende Buchung und keine Anschlussgarantie.</p></div>`
      : html`<div class="notice error" role="alert"><strong>Keine vollstaendige Preissumme:</strong> Fuer mindestens ein Leg fehlt ein Angebot.</div>`
    : '';
  const resultSections = params.result
    ? html`${raw(summary)}${raw(totalNotice)}${raw(params.result.legs.map((legResult) => priceLegResultSection(legResult, params.airports)).join(''))}`
    : '';
  return layout(
    'Preissuche',
    html`<h1>Preissuche</h1>
  <p class="lead">Getrennte One-Way-Preise je Leg fuer die eingegebenen Reisenden und Gepaeckmengen, auch fuer Hin- und Rueckrichtung zusammen. Max. Verbindungen je Leg filtert Umstiege innerhalb einer Teilstrecke; der Stopover in der Stadt zaehlt nicht. Die Gesamtsumme ist keine durchgehende Buchung.</p>
  ${raw(errorNotice)}
  <form method="post" action="/price-search">
    <input type="hidden" name="legs" value="${params.values.legs}">
    <ul class="plain">${raw(route)}</ul>
    <div class="row">${raw(dateFields)}</div>
    <div class="row">
      <div class="field"><label for="priceAdults">Erwachsene</label><input id="priceAdults" name="adults" type="number" min="1" max="9" value="${params.values.adults}" required></div>
      <div class="field"><label for="priceChildren">Kinder</label><input id="priceChildren" name="children" type="number" min="0" max="8" value="${params.values.children}" required></div>
      <div class="field"><label for="priceCarryOn">Handgepaeck</label><input id="priceCarryOn" name="carryOnBags" type="number" min="0" max="9" value="${params.values.carryOnBags}" required></div>
      <div class="field"><label for="priceChecked">Aufgabegepaeck</label><input id="priceChecked" name="checkedBags" type="number" min="0" max="9" value="${params.values.checkedBags}" required></div>
    </div>
    <div class="row">
      <div class="field"><label for="priceMaxStops">Max. Verbindungen je Leg</label><select id="priceMaxStops" name="maxStopsPerLeg">
        <option value="0" ${params.values.maxStopsPerLeg === '0' ? raw('selected') : raw('')}>0 (nonstop)</option>
        <option value="1" ${params.values.maxStopsPerLeg === '1' ? raw('selected') : raw('')}>1</option>
        <option value="2" ${params.values.maxStopsPerLeg === '2' ? raw('selected') : raw('')}>2</option>
      </select></div>
      <div class="field"><label for="priceCabin">Kabinenklasse</label><select id="priceCabin" name="cabinClass">
        <option value="economy" ${params.values.cabinClass === 'economy' ? raw('selected') : raw('')}>Economy</option>
        <option value="premium_economy" ${params.values.cabinClass === 'premium_economy' ? raw('selected') : raw('')}>Premium Economy</option>
        <option value="business" ${params.values.cabinClass === 'business' ? raw('selected') : raw('')}>Business</option>
        <option value="first" ${params.values.cabinClass === 'first' ? raw('selected') : raw('')}>First</option>
      </select></div>
      <div class="field"><label for="priceProvider">Anbieter</label><select id="priceProvider" name="providers">
        <option value="serpapi" ${params.values.providers === 'serpapi' ? raw('selected') : raw('')}>SerpApi</option>
        <option value="ignav" ${params.values.providers === 'ignav' ? raw('selected') : raw('')}>Ignav</option>
        <option value="both" ${params.values.providers === 'both' ? raw('selected') : raw('')}>Beide</option>
      </select></div>
    </div>
    <div class="field"><span class="check"><input id="priceForce" name="force" type="checkbox" ${params.values.force ? raw('checked') : raw('')}> <label for="priceForce">Neu abrufen (Cache ignorieren)</label></span></div>
    <div class="actions"><button class="primary" type="submit">Preise suchen</button></div>
  </form>
  ${raw(quotaLine)}
  ${raw(resultSections)}`,
  );
}

function safeLink(url: string | undefined, label: string): string {
  if (!url) {
    return '';
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
  } catch {
    return '';
  }
  return html`<a href="${url}" rel="noreferrer">${label}</a>`;
}

function airportResults(results: Airport[], query: string): string {
  if (query.trim().length === 0) {
    return '';
  }
  if (results.length === 0) {
    return html`<p class="muted">Keine Treffer fuer ${query}.</p>`;
  }
  const rows = results
    .map(
      (airport) => html`<tr>
      <td data-label="IATA">${airport.iata}</td>
      <td data-label="Name">${airport.name ?? airport.city}</td>
      <td data-label="Stadt">${airport.city}</td>
      <td data-label="Region">${airport.region ?? '-'}</td>
      <td data-label="Land">${airport.country}</td>
      <td data-label="Hoehe">${airport.elevationFt === undefined ? '-' : `${airport.elevationFt} ft`}</td>
      <td data-label="Links">${raw(safeLink(airport.homeLink, 'Homepage'))}${airport.homeLink && airport.wikipediaLink ? raw(' | ') : raw('')}${raw(safeLink(airport.wikipediaLink, 'Wikipedia'))}</td>
    </tr>`,
    )
    .join('');
  return html`<table>
    <caption>Treffer</caption>
    <thead><tr><th scope="col">IATA</th><th scope="col">Name</th><th scope="col">Stadt</th><th scope="col">Region</th><th scope="col">Land</th><th scope="col">Hoehe</th><th scope="col">Links</th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`;
}

export function airportDirectoryPage(params: {
  total: number;
  hubs: number;
  query?: string;
  results?: Airport[];
  report?: { created: number; updated: number; total: number; hubs: number; error?: string };
}): string {
  const report = params.report
    ? params.report.error
      ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${params.report.error}</div>`
      : html`<div class="notice" role="status"><strong>Import abgeschlossen:</strong> ${params.report.created} neu, ${params.report.updated} aktualisiert, ${params.report.total} gesamt, ${params.report.hubs} Hubs.</div>`
    : '';
  return layout(
    'Flughaefen',
    html`<h1>Flughaefen</h1>
  <p class="lead">${params.total} Flughaefen im Verzeichnis, davon ${params.hubs} Stopover-Hubs. Quelle: OurAirports, grosse planmaessige Flughaefen mit IATA-Code.</p>
  ${raw(report)}
  <form method="post" action="/settings/airports">
    <div class="actions"><button class="primary" type="submit">Flughaefen importieren</button></div>
  </form>
  <p class="help">Der Import laedt die CSV, behaelt bestehende Hubs und ergaenzt neue Flughaefen ohne Hub-Kennzeichen.</p>
  <h2>Flughafen suchen</h2>
  <form method="get" action="/settings/airports">
    <div class="field"><label for="q">Suche</label>
      <input id="q" name="q" value="${params.query ?? ''}">
      <span class="help">IATA-Code, Stadt oder Land.</span></div>
    <div class="actions"><button class="secondary" type="submit">Suchen</button></div>
  </form>
  ${raw(airportResults(params.results ?? [], params.query ?? ''))}`,
  );
}

export function networkPage(params: {
  airportText: string;
  date: string;
  force?: boolean;
  connections: AirportConnection[];
  report?: {
    airport: string;
    date: string;
    created: number;
    updated: number;
    skipped: number;
    errors: string[];
    cached?: boolean;
    lastSeen?: string;
    message?: string;
  };
  returnTo?: string;
  error?: string;
}): string {
  const errorNotice = params.error
    ? html`<div class="notice error" role="alert"><strong>Fehler:</strong> ${params.error}</div>`
    : '';
  const reportNotice = params.report
    ? params.report.cached
      ? html`<div class="notice" role="status"><strong>Netzwerkimport ${params.report.airport} ${params.report.date}:</strong> ${params.report.message ?? 'Daten sind aktuell; nichts abgerufen.'}</div>`
      : html`<div class="notice" role="status"><strong>Netzwerkimport ${params.report.airport} ${params.report.date}:</strong> ${params.report.created} neu, ${params.report.updated} aktualisiert, ${params.report.skipped} uebersprungen.${params.report.errors.length > 0 ? html` Fehler: ${params.report.errors.join('; ')}` : raw('')}</div>`
    : '';
  const rows = params.connections
    .map(
      (connection) => html`<tr>
      <td data-label="Ziel">${connection.destination.city} (${connection.destination.iata})</td>
      <td data-label="Airline">${connection.airline || '-'}</td>
      <td data-label="Taegliche Fluege">${connection.dailyFlights === undefined ? '-' : connection.dailyFlights.toFixed(1)}</td>
      <td data-label="Saison">${connection.season === 'summer' ? 'Sommer' : connection.season === 'winter' ? 'Winter' : '-'}</td>
      <td data-label="Quelle">${connection.source ?? '-'}</td>
      <td data-label="Zuletzt gesehen">${connection.lastSeen ? connection.lastSeen.slice(0, 10) : '-'}</td>
      <td data-label="Aktionen"><form method="post" action="/network/import">
        <input type="hidden" name="airport" value="${connection.destination.city} (${connection.destination.iata})">
        <input type="hidden" name="date" value="${params.date}">
        <input type="hidden" name="returnTo" value="${params.returnTo ?? ''}">
        <button class="secondary" type="submit">Netzwerk laden</button>
      </form></td>
    </tr>`,
    )
    .join('');
  const list = params.connections.length === 0
    ? html`<p class="muted">Noch keine Verbindungen fuer diesen Flughafen.</p>`
    : html`<table>
    <caption>Ziele ab ${params.airportText}</caption>
    <thead><tr><th scope="col">Ziel</th><th scope="col">Airline</th><th scope="col">Taegliche Fluege</th><th scope="col">Saison</th><th scope="col">Quelle</th><th scope="col">Zuletzt gesehen</th><th scope="col">Aktionen</th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`;
  return layout(
    'Streckennetz',
    html`<h1>Streckennetz</h1>
  <p class="lead">Direktziele eines Flughafens aus AeroDataBox. Ein Import verbraucht eine Anfrage aus dem Abfragekontingent.</p>
  ${raw(errorNotice)}
  ${raw(reportNotice)}
  ${params.returnTo ? raw(html`<p class="help"><a href="${params.returnTo}">Zurueck zur Verbindungssuche</a></p>`) : raw('')}
  <form method="post" action="/network/import">
    <div class="row">
      <div class="field"><label for="airport">Flughafen</label>
        <input id="airport" name="airport" value="${params.airportText}" data-airport-input autocomplete="off" required></div>
      <div class="field"><label for="date">Stichtag</label>
        <input id="date" name="date" type="date" value="${params.date}" required></div>
    </div>
    <div class="field"><span class="check"><input id="force" name="force" type="checkbox" ${params.force ? raw('checked') : raw('')}> <label for="force">Neu abrufen (Cache ignorieren)</label></span></div>
    <div class="actions"><button class="primary" type="submit">Strecken importieren</button></div>
  </form>
  <p class="help">Stichtag bestimmt die Saison: April bis Oktober Sommer, sonst Winter.</p>
  ${raw(list)}`,
  );
}

export function importsPage(entries: import('../domain/types.js').ImportLogEntry[]): string {
  const rows = entries
    .map(
      (entry) => html`<tr>
      <td data-label="Zeitpunkt">${entry.at.slice(0, 19).replace('T', ' ')}</td>
      <td data-label="Typ">${entry.type === 'airports' ? 'Flughaefen' : entry.type === 'ber' ? 'BER-Ziele' : 'Streckennetz'}</td>
      <td data-label="Subjekt">${entry.subject}</td>
      <td data-label="Neu">${entry.created}</td>
      <td data-label="Aktualisiert">${entry.updated}</td>
      <td data-label="Uebersprungen">${entry.skipped}</td>
      <td data-label="Cache">${entry.cached ? 'ja' : 'nein'}</td>
      <td data-label="Fehler">${entry.errors.length > 0 ? entry.errors.join('; ') : '-'}</td>
    </tr>`,
    )
    .join('');
  const content =
    entries.length === 0
      ? html`<p class="muted">Noch kein Import protokolliert.</p>`
      : html`<table>
    <caption>Letzte Importe</caption>
    <thead><tr><th scope="col">Zeitpunkt</th><th scope="col">Typ</th><th scope="col">Subjekt</th><th scope="col">Neu</th><th scope="col">Aktualisiert</th><th scope="col">Uebersprungen</th><th scope="col">Cache</th><th scope="col">Fehler</th></tr></thead>
    <tbody>${raw(rows)}</tbody>
  </table>`;
  return layout(
    'Importe',
    html`<h1>Importe</h1>
  <p class="lead">Letzte Importlaeufe, neueste zuerst. Maximal 50 Eintraege.</p>
  ${raw(content)}`,
  );
}
