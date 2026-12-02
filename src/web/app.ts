import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { NotFoundError, ValidationError } from '../domain/errors.js';
import type { Airport, HubDirectory, ImportLogStore, PriceBasis, TravelPlanDraft } from '../domain/types.js';
import type { TravelPlanEditing } from '../app/travel-planner.js';
import type { FlightSegmentEditing, WeeklyScheduleEditing } from '../app/flight-inventory-services.js';
import type { RouteComparison, RouteSort } from '../domain/route-comparison.js';
import type { BookingTracking, SavedRouteEditing } from '../app/saved-route-organizer.js';
import type { FlightSegmentSearch, QueryQuotaEditing } from '../app/flight-search-service.js';
import type { AirportConnectionEditing } from '../app/airport-connection-service.js';
import type { AirportDirectoryImporter } from '../app/airport-directory-importer.js';
import type { BerDestinationsImporter } from '../app/ber-destinations-importer.js';
import type { RouteNetworkImporter } from '../app/route-network-importer.js';
import type { WeeklyPatternImporter } from '../app/weekly-pattern-importer.js';
import type { PriceSearchService } from '../app/price-search-service.js';
import { planStopoverPatterns } from '../domain/stopover-patterns.js';
import { searchConnections } from '../domain/connection-search.js';
import { parseLegsParam, type PriceLeg, type PriceProviderId, type PriceSearchInput, type PriceSearchResult } from '../domain/price-search.js';
import { planPriceOptions } from '../domain/plan-price-options.js';
import { airportLabel, resolveAirportList, resolveAirportText } from './airports.js';
import { FAVICON_SVG } from './favicon.js';
import { ONE_CITY_WARNING, type StopoverSelection } from '../app/stopover-selector.js';
import {
  defaultFormValues,
  errorPage,
  formValuesFromPlan,
  planDetailPage,
  planFormPage,
  planListPage,
  stopoverPage,
  stopoverPatternsPage,
  defaultStopoverPatternValues,
  weeklySchedulesPage,
  weeklyScheduleEditPage,
  defaultWeeklyValues,
  weeklyValuesFromSchedule,
  segmentsPage,
  segmentEditPage,
  defaultSegmentValues,
  segmentValuesFromSegment,
  comparePage,
  savedRoutePage,
  quotaPage,
  searchPage,
  connectionsPage,
  connectionSearchPage,
  defaultConnectionSearchValues,
  priceSearchPage,
  defaultPriceSearchValues,
  airportDirectoryPage,
  type PriceSearchFormValues,
  networkPage,
  importsPage,
  type PlanFormValues,
} from './pages.js';

export interface AppDependencies {
  editing: TravelPlanEditing;
  selection: StopoverSelection;
  weekly: WeeklyScheduleEditing;
  segments: FlightSegmentEditing;
  comparer: RouteComparison;
  savedRoutes: SavedRouteEditing & BookingTracking;
  search: QueryQuotaEditing & FlightSegmentSearch;
  connections: AirportConnectionEditing;
  importer: AirportDirectoryImporter;
  berImporter: BerDestinationsImporter;
  networkImporter: RouteNetworkImporter;
  importLog: ImportLogStore;
  weeklyPatterns: WeeklyPatternImporter;
  priceSearch: PriceSearchService;
  directory: HubDirectory;
}

interface FormBody {
  [key: string]: unknown;
}

function pathParam(request: Request, name: string): string {
  const value = request.params[name];
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}

function queryText(request: Request, name: string): string {
  const value = request.query[name];
  return typeof value === 'string' ? value : '';
}

function single(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function many(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((entry): entry is string => typeof entry === 'string');
  }
  return typeof value === 'string' && value.length > 0 ? [value] : [];
}

function numberOrNaN(value: unknown): number {
  const text = single(value).trim();
  return text.length === 0 ? Number.NaN : Number(text);
}

function optionalInteger(value: unknown): number | null {
  const text = single(value).trim();
  if (text.length === 0) {
    return null;
  }
  return Number(text);
}

function parseDraft(body: FormBody, directory: HubDirectory): TravelPlanDraft {
  return {
    name: single(body.name),
    originIata: resolveAirportText(directory, single(body.origin), 'Startort'),
    earliestDeparture: single(body.earliestDeparture),
    latestReturn: single(body.latestReturn),
    minTripDays: optionalInteger(body.minTripDays),
    maxTripDays: optionalInteger(body.maxTripDays),
    travelers: numberOrNaN(body.travelers),
    maxStopoversPerDirection: numberOrNaN(body.maxStopoversPerDirection),
    stopoverMinHours: numberOrNaN(body.stopoverMinHours),
    stopoverMaxHours: numberOrNaN(body.stopoverMaxHours),
    distinctReturnStopover: body.distinctReturnStopover === 'on',
    corridorMinShare: numberOrNaN(body.corridorMinShare),
    corridorMaxShare: numberOrNaN(body.corridorMaxShare),
    maxDetourPercent: numberOrNaN(body.maxDetourPercent),
    nightFlightMinHours: numberOrNaN(body.nightFlightMinHours),
    candidateIatas: resolveAirportList(directory, single(body.candidates)),
  };
}

function formValuesFromBody(body: FormBody, airports: Airport[]): PlanFormValues {
  const defaults = defaultFormValues(airports);
  return {
    name: single(body.name),
    originIata: single(body.origin) || defaults.originIata,
    earliestDeparture: single(body.earliestDeparture),
    latestReturn: single(body.latestReturn),
    minTripDays: single(body.minTripDays),
    maxTripDays: single(body.maxTripDays),
    travelers: single(body.travelers) || defaults.travelers,
    maxStopoversPerDirection: single(body.maxStopoversPerDirection) || defaults.maxStopoversPerDirection,
    stopoverMinHours: single(body.stopoverMinHours) || defaults.stopoverMinHours,
    stopoverMaxHours: single(body.stopoverMaxHours) || defaults.stopoverMaxHours,
    distinctReturnStopover: body.distinctReturnStopover === 'on',
    corridorMinShare: single(body.corridorMinShare) || defaults.corridorMinShare,
    corridorMaxShare: single(body.corridorMaxShare) || defaults.corridorMaxShare,
    maxDetourPercent: single(body.maxDetourPercent) || defaults.maxDetourPercent,
    nightFlightMinHours: single(body.nightFlightMinHours) || defaults.nightFlightMinHours,
    candidateIatas: single(body.candidates)
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0),
  };
}

type AsyncHandler = (request: Request, response: Response) => Promise<void>;

function handle(handler: AsyncHandler) {
  return (request: Request, response: Response, next: NextFunction): void => {
    handler(request, response).catch(next);
  };
}



function datePlusDays(iso: string, days: number): string {
  const time = Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

function priceValuesFromBody(body: FormBody): PriceSearchFormValues {
  return {
    legs: single(body.legs),
    dates: many(body.date),
    adults: single(body.adults) || '1',
    children: single(body.children) || '0',
    carryOnBags: single(body.carryOnBags) || '0',
    checkedBags: single(body.checkedBags) || '0',
    cabinClass: single(body.cabinClass) || 'economy',
    maxStopsPerLeg: single(body.maxStopsPerLeg) || '0',
    providers: single(body.providers) || 'serpapi',
    force: body.force === 'on',
  };
}

function priceInputFromValues(values: PriceSearchFormValues): PriceSearchInput {
  const baseLegs = parseLegsParam(values.legs);
  const legs: PriceLeg[] = baseLegs.map((leg, index) => ({
    ...leg,
    date: values.dates[index] ?? '',
  }));
  const providers: PriceProviderId[] =
    values.providers === 'both'
      ? ['serpapi', 'ignav']
      : [values.providers as PriceProviderId];
  return {
    legs,
    adults: Number(values.adults),
    children: Number(values.children),
    carryOnBags: Number(values.carryOnBags),
    checkedBags: Number(values.checkedBags),
    cabinClass: values.cabinClass as PriceSearchInput['cabinClass'],
    maxStopsPerLeg: Number(values.maxStopsPerLeg),
    currency: 'EUR',
    providers,
    force: values.force,
  };
}

function parseWeeklyDraft(body: FormBody, directory: HubDirectory): import('../domain/types.js').WeeklyScheduleDraft {
  return {
    airline: single(body.airline),
    originIata: resolveAirportText(directory, single(body.origin), 'Startort'),
    destinationIata: resolveAirportText(directory, single(body.destination), 'Zielflughafen'),
    weekdays: many(body.weekdays),
    departureTime: single(body.departureTime),
    arrivalTime: single(body.arrivalTime),
    arrivalDayOffset: numberOrNaN(body.arrivalDayOffset),
    durationMinutes: numberOrNaN(body.durationMinutes),
    nightFlight: body.nightFlight === 'on',
    note: single(body.note),
  };
}

function stopoverPatternValuesFromBody(body: FormBody, fallbackStartDate: string) {
  return {
    originText: single(body.origin),
    hubText: single(body.hub),
    destinationText: single(body.destination),
    startDate: single(body.startDate) || fallbackStartDate,
    weeks: single(body.weeks) || '8',
    minDays: single(body.minDays) || '1',
    maxDays: single(body.maxDays) || '2',
  };
}

function weeklyValuesFromBody(body: FormBody, airports: Airport[]) {
  const defaults = defaultWeeklyValues(airports);
  return {
    airline: single(body.airline),
    originIata: single(body.origin) || defaults.originIata,
    destinationIata: single(body.destination),
    weekdays: many(body.weekdays),
    departureTime: single(body.departureTime),
    arrivalTime: single(body.arrivalTime),
    arrivalDayOffset: single(body.arrivalDayOffset) || '0',
    durationMinutes: single(body.durationMinutes),
    nightFlight: body.nightFlight === 'on',
    note: single(body.note),
    archived: body.archived === 'on',
  };
}

function parseSegmentDraft(body: FormBody, directory: HubDirectory): import('../domain/types.js').FlightSegmentDraft {
  return {
    airline: single(body.airline),
    flightNumber: single(body.flightNumber),
    originIata: resolveAirportText(directory, single(body.origin), 'Startort'),
    destinationIata: resolveAirportText(directory, single(body.destination), 'Zielflughafen'),
    departureDate: single(body.departureDate),
    departureTime: single(body.departureTime),
    arrivalDate: single(body.arrivalDate),
    arrivalTime: single(body.arrivalTime),
    priceAmount: numberOrNaN(body.priceAmount),
    currency: single(body.currency),
    priceBasis: (single(body.priceBasis) === 'family' ? 'family' : 'person') as PriceBasis,
    note: single(body.note),
  };
}

function segmentValuesFromBody(body: FormBody, airports: Airport[]) {
  const defaults = defaultSegmentValues(airports);
  return {
    airline: single(body.airline),
    flightNumber: single(body.flightNumber),
    originIata: single(body.origin) || defaults.originIata,
    destinationIata: single(body.destination),
    departureDate: single(body.departureDate),
    departureTime: single(body.departureTime),
    arrivalDate: single(body.arrivalDate),
    arrivalTime: single(body.arrivalTime),
    priceAmount: single(body.priceAmount),
    currency: single(body.currency) || defaults.currency,
    priceBasis: single(body.priceBasis) === 'family' ? 'family' : 'person',
    note: single(body.note),
    archived: body.archived === 'on',
  };
}

export function createApp(dependencies: AppDependencies): Express {
  const { editing, selection, weekly, segments, comparer, savedRoutes, search, connections, importer, berImporter, networkImporter, importLog, weeklyPatterns, priceSearch, directory } = dependencies;
  const airports = directory.all();
  const app = express();
  app.use(express.urlencoded({ extended: true }));

  app.get('/healthz', (_request, response) => {
    response.type('text/plain').send('ok');
  });

  app.get('/favicon.svg', (_request, response) => {
    response.type('image/svg+xml').set('Cache-Control', 'public, max-age=604800').send(FAVICON_SVG);
  });

  app.get('/favicon.ico', (_request, response) => {
    response.redirect(308, '/favicon.svg');
  });

  app.get(
    '/',
    handle(async (_request, response) => {
      const plans = await editing.list();
      response.type('html').send(planListPage(plans));
    }),
  );

  app.get('/plans/new', (_request, response) => {
    response.type('html').send(
      planFormPage({
        mode: 'create',
        airports,
        values: defaultFormValues(airports),
      }),
    );
  });

  app.post(
    '/plans',
    handle(async (request, response) => {
      const draft = parseDraft(request.body as FormBody, directory);
      try {
        const plan = await editing.create(draft);
        response.redirect(303, `/plans/${plan.id}`);
      } catch (error) {
        if (error instanceof ValidationError) {
          response.status(422).type('html').send(
            planFormPage({
              mode: 'create',
              airports,
              values: formValuesFromBody(request.body as FormBody, airports),
              error: error.message,
            }),
          );
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/plans/:id',
    handle(async (request, response) => {
      try {
        const plan = await editing.get(pathParam(request, 'id'));
        const warning = queryText(request, 'hinweis') === 'one-city' ? ONE_CITY_WARNING : undefined;
        const priceSummaries: Record<string, PriceSearchResult> = {};
        for (const candidate of plan.candidates) {
          for (const option of planPriceOptions(plan, candidate)) {
            priceSummaries[option.key] = await priceSearch.cachedSearch(option.input);
          }
        }
        response.type('html').send(planDetailPage(plan, warning, [], priceSummaries));
      } catch (error) {
        if (error instanceof NotFoundError) {
          response
            .status(404)
            .type('html')
            .send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/plans/:id/edit',
    handle(async (request, response) => {
      try {
        const plan = await editing.get(pathParam(request, 'id'));
        response.type('html').send(
          planFormPage({
            mode: 'edit',
            planId: plan.id,
            airports,
            values: formValuesFromPlan(plan),
          }),
        );
      } catch (error) {
        if (error instanceof NotFoundError) {
          response
            .status(404)
            .type('html')
            .send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/plans/:id',
    handle(async (request, response) => {
      const planId = pathParam(request, 'id');
      const draft = parseDraft(request.body as FormBody, directory);
      try {
        const plan = await editing.update(planId, draft);
        response.redirect(303, `/plans/${plan.id}`);
      } catch (error) {
        if (error instanceof ValidationError) {
          response.status(422).type('html').send(
            planFormPage({
              mode: 'edit',
              planId,
              airports,
              values: formValuesFromBody(request.body as FormBody, airports),
              error: error.message,
            }),
          );
          return;
        }
        if (error instanceof NotFoundError) {
          response
            .status(404)
            .type('html')
            .send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/plans/:id/stopovers/:candidate',
    handle(async (request, response) => {
      try {
        const view = await selection.view(pathParam(request, 'id'), pathParam(request, 'candidate'));
        response.type('html').send(
          stopoverPage({
            view,
            airports,
            selected: view.candidate.approvedStopovers.map((stopover) => stopover.iata),
            manualIata: '',
          }),
        );
      } catch (error) {
        if (error instanceof NotFoundError) {
          response
            .status(404)
            .type('html')
            .send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/plans/:id/stopovers/:candidate',
    handle(async (request, response) => {
      const planId = pathParam(request, 'id');
      const candidate = pathParam(request, 'candidate');
      const body = request.body as FormBody;
      const approved = many(body.approved);
      const manualText = single(body.manual);
      const manual = manualText.trim().length > 0 ? resolveAirportText(directory, manualText, 'Stopover-Stadt') : '';
      try {
        const result = await selection.save(planId, candidate, approved, manual);
        const suffix = result.warning ? '?hinweis=one-city' : '';
        response.redirect(303, `/plans/${planId}${suffix}`);
      } catch (error) {
        if (error instanceof ValidationError) {
          const view = await selection.view(planId, candidate);
          response.status(422).type('html').send(
            stopoverPage({
              view,
              airports,
              selected: approved,
              manualIata: manual,
              error: error.message,
            }),
          );
          return;
        }
        if (error instanceof NotFoundError) {
          response
            .status(404)
            .type('html')
            .send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );


  app.get(
    '/weekly-schedules',
    handle(async (request, response) => {
      const airportText = queryText(request, 'airport');
      const weekStart = queryText(request, 'weekStart');
      let schedules = await weekly.list();
      let importError: string | undefined;
      if (airportText.trim().length > 0) {
        try {
          const code = resolveAirportText(directory, airportText, 'Flughafen');
          schedules = schedules.filter((schedule) => schedule.origin.iata === code);
        } catch (error) {
          importError = error instanceof Error ? error.message : String(error);
          schedules = [];
        }
      }
      response.type('html').send(
        weeklySchedulesPage({
          schedules,
          airports,
          values: defaultWeeklyValues(airports),
          airportText,
          weekStart,
          ...(importError ? { importError } : {}),
        }),
      );
    }),
  );

  app.post(
    '/weekly-schedules/import',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const airportText = single(body.airport);
      const weekStart = single(body.weekStart);
      const force = body.force === 'on';
      try {
        const code = resolveAirportText(directory, airportText, 'Flughafen');
        const report = await weeklyPatterns.import(code, weekStart, force);
        await importLog.append({
          type: 'weekly',
          subject: `${code} ${weekStart}`,
          created: report.created,
          updated: report.updated,
          skipped: 0,
          errors: report.errors,
          ...(report.cached ? { cached: true } : {}),
        });
        const schedules = (await weekly.list()).filter((schedule) => schedule.origin.iata === code);
        response.type('html').send(
          weeklySchedulesPage({
            schedules,
            airports,
            values: defaultWeeklyValues(airports),
            airportText,
            weekStart,
            force,
            importReport: report,
          }),
        );
      } catch (error) {
        if (error instanceof ValidationError) {
          response.status(422).type('html').send(
            weeklySchedulesPage({
              schedules: [],
              airports,
              values: defaultWeeklyValues(airports),
              airportText,
              weekStart,
              force,
              importError: error.message,
            }),
          );
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/weekly-schedules',
    handle(async (request, response) => {
      const draft = parseWeeklyDraft(request.body as FormBody, directory);
      try {
        await weekly.create(draft);
        response.redirect(303, '/weekly-schedules');
      } catch (error) {
        if (error instanceof ValidationError) {
          const schedules = await weekly.list();
          response.status(422).type('html').send(
            weeklySchedulesPage({
              schedules,
              airports,
              values: weeklyValuesFromBody(request.body as FormBody, airports),
              error: error.message,
            }),
          );
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/weekly-schedules/:id/edit',
    handle(async (request, response) => {
      try {
        const schedule = await weekly.find(pathParam(request, 'id'));
        response.type('html').send(
          weeklyScheduleEditPage({
            schedule,
            airports,
            values: weeklyValuesFromSchedule(schedule),
          }),
        );
      } catch (error) {
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Wochenflugplan nicht gefunden', error.message, '/weekly-schedules', 'Zur Liste'));
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/weekly-schedules/:id',
    handle(async (request, response) => {
      const id = pathParam(request, 'id');
      const draft = parseWeeklyDraft(request.body as FormBody, directory);
      try {
        await weekly.update(id, draft, (request.body as FormBody).archived === 'on');
        response.redirect(303, '/weekly-schedules');
      } catch (error) {
        if (error instanceof ValidationError) {
          const schedule = await weekly.find(id);
          response.status(422).type('html').send(
            weeklyScheduleEditPage({
              schedule,
              airports,
              values: weeklyValuesFromBody(request.body as FormBody, airports),
              error: error.message,
            }),
          );
          return;
        }
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Wochenflugplan nicht gefunden', error.message, '/weekly-schedules', 'Zur Liste'));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/stopover-patterns',
    handle(async (_request, response) => {
      response.type('html').send(
        stopoverPatternsPage({
          values: defaultStopoverPatternValues(new Date().toISOString().slice(0, 10)),
        }),
      );
    }),
  );

  app.post(
    '/stopover-patterns',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const values = stopoverPatternValuesFromBody(body, new Date().toISOString().slice(0, 10));
      try {
        const origin = resolveAirportText(directory, values.originText, 'Startort');
        const hub = resolveAirportText(directory, values.hubText, 'Drehkreuz');
        const destination = resolveAirportText(directory, values.destinationText, 'Ziel');
        const schedules = await weekly.list();
        const result = planStopoverPatterns({
          schedules,
          origin,
          hub,
          destination,
          startDate: values.startDate,
          weeks: Number(values.weeks),
          minDays: Number(values.minDays),
          maxDays: Number(values.maxDays),
        });
        response.type('html').send(stopoverPatternsPage({ values, result }));
      } catch (error) {
        if (error instanceof ValidationError) {
          response.status(422).type('html').send(stopoverPatternsPage({ values, error: error.message }));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/segments',
    handle(async (_request, response) => {
      const list = await segments.list();
      response.type('html').send(
        segmentsPage({ segments: list, airports, values: defaultSegmentValues(airports) }),
      );
    }),
  );

  app.post(
    '/segments',
    handle(async (request, response) => {
      const draft = parseSegmentDraft(request.body as FormBody, directory);
      try {
        await segments.create(draft);
        response.redirect(303, '/segments');
      } catch (error) {
        if (error instanceof ValidationError) {
          const list = await segments.list();
          response.status(422).type('html').send(
            segmentsPage({
              segments: list,
              airports,
              values: segmentValuesFromBody(request.body as FormBody, airports),
              error: error.message,
            }),
          );
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/segments/:id/edit',
    handle(async (request, response) => {
      try {
        const segment = await segments.find(pathParam(request, 'id'));
        response.type('html').send(
          segmentEditPage({ segment, airports, values: segmentValuesFromSegment(segment) }),
        );
      } catch (error) {
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Flugsegment nicht gefunden', error.message, '/segments', 'Zur Liste'));
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/segments/:id',
    handle(async (request, response) => {
      const id = pathParam(request, 'id');
      const draft = parseSegmentDraft(request.body as FormBody, directory);
      try {
        await segments.update(id, draft, (request.body as FormBody).archived === 'on');
        response.redirect(303, '/segments');
      } catch (error) {
        if (error instanceof ValidationError) {
          const segment = await segments.find(id);
          response.status(422).type('html').send(
            segmentEditPage({
              segment,
              airports,
              values: segmentValuesFromBody(request.body as FormBody, airports),
              error: error.message,
            }),
          );
          return;
        }
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Flugsegment nicht gefunden', error.message, '/segments', 'Zur Liste'));
          return;
        }
        throw error;
      }
    }),
  );


  app.post(
    '/plans/:id/routes',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const planId = pathParam(request, 'id');
      const draft = {
        candidateIata: single(body.candidate),
        outboundStopover: single(body.outboundStopover) || null,
        returnStopover: single(body.returnStopover) || null,
        outboundSegmentIds: single(body.outboundIds).split(',').filter(Boolean),
        returnSegmentIds: single(body.returnIds).split(',').filter(Boolean),
      };
      try {
        const route = await savedRoutes.save(planId, draft);
        response.redirect(303, `/plans/${planId}/routes/${route.id}`);
      } catch (error) {
        if (error instanceof ValidationError) {
          const plan = await editing.get(planId);
          const routes = await savedRoutes.list(plan.id);
          response.status(422).type('html').send(planDetailPage(plan, error.message, routes));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/plans/:planId/routes/:routeId',
    handle(async (request, response) => {
      try {
        const route = await savedRoutes.find(pathParam(request, 'routeId'));
        response.type('html').send(savedRoutePage(route));
      } catch (error) {
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Flugroute nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/plans/:planId/routes/:routeId',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const routeId = pathParam(request, 'routeId');
      try {
        await savedRoutes.updateMeta(routeId, {
          favorite: body.favorite === 'on',
          note: single(body.note),
          discarded: body.discarded === 'on',
          confirm: body.confirm === 'on',
        });
        response.redirect(303, `/plans/${pathParam(request, 'planId')}/routes/${routeId}`);
      } catch (error) {
        if (error instanceof ValidationError) {
          const route = await savedRoutes.find(routeId);
          response.status(422).type('html').send(savedRoutePage(route, error.message));
          return;
        }
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Flugroute nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/plans/:planId/routes/:routeId/segments/:index',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const routeId = pathParam(request, 'routeId');
      const index = Number.parseInt(pathParam(request, 'index'), 10);
      try {
        if (single(body.action) === 'reset') {
          await savedRoutes.reset(routeId, index);
        } else {
          await savedRoutes.markBooked(
            routeId,
            index,
            single(body.pnr),
            single(body.platform),
            numberOrNaN(body.paidAmount),
          );
        }
        response.redirect(303, `/plans/${pathParam(request, 'planId')}/routes/${routeId}`);
      } catch (error) {
        if (error instanceof ValidationError) {
          const route = await savedRoutes.find(routeId);
          response.status(422).type('html').send(savedRoutePage(route, error.message));
          return;
        }
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Flugroute nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/plans/:id/compare',
    handle(async (request, response) => {
      try {
        const plan = await editing.get(pathParam(request, 'id'));
        const sort: RouteSort = queryText(request, 'sort') === 'score' ? 'score' : 'price';
        const result = await comparer.compare(plan.id, sort);
        response.type('html').send(comparePage(plan, result, sort));
      } catch (error) {
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );


  app.get(
    '/settings/quota',
    handle(async (_request, response) => {
      const status = await search.quota();
      response.type('html').send(quotaPage(status));
    }),
  );

  app.post(
    '/settings/quota',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      try {
        await search.configure(numberOrNaN(body.maxPerPeriod));
        response.redirect(303, '/settings/quota');
      } catch (error) {
        if (error instanceof ValidationError) {
          const status = await search.quota();
          response.status(422).type('html').send(quotaPage(status, error.message));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/plans/:id/search',
    handle(async (request, response) => {
      try {
        const plan = await editing.get(pathParam(request, 'id'));
        response.type('html').send(
          searchPage(plan, {
            candidateIata: plan.candidates[0]?.iata ?? '',
            from: '',
            to: '',
            weeklyFilter: false,
          }),
        );
      } catch (error) {
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );

  app.post(
    '/plans/:id/search',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const planId = pathParam(request, 'id');
      const values = {
        candidateIata: single(body.destination),
        from: single(body.from),
        to: single(body.to),
        weeklyFilter: body.weeklyFilter === 'on',
      };
      try {
        const plan = await editing.get(planId);
        const result = await search.search(plan.id, {
          originIata: plan.origin.iata,
          destinationIata: values.candidateIata,
          from: values.from,
          to: values.to,
          weeklyFilter: values.weeklyFilter,
        });
        response.type('html').send(searchPage(plan, values, result));
      } catch (error) {
        if (error instanceof ValidationError) {
          const plan = await editing.get(planId);
          response.status(422).type('html').send(searchPage(plan, values, undefined, error.message));
          return;
        }
        if (error instanceof NotFoundError) {
          response.status(404).type('html').send(errorPage('Reiseplan nicht gefunden', error.message, '/', 'Zur Startseite'));
          return;
        }
        throw error;
      }
    }),
  );


  app.get(
    '/connections',
    handle(async (_request, response) => {
      const list = await connections.list();
      response.type('html').send(connectionsPage({ connections: list, text: '' }));
    }),
  );

  app.post(
    '/connections',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const text = single(body.connections);
      const report = await connections.importList(text);
      const list = await connections.list();
      response.type('html').send(connectionsPage({ connections: list, text, report }));
    }),
  );

  app.post(
    '/connections/import-ber',
    handle(async (_request, response) => {
      const berReport = await berImporter.import();
      await importLog.append({
        type: 'ber',
        subject: 'BER-Zielliste',
        created: berReport.created,
        updated: berReport.updated,
        skipped: berReport.skipped,
        errors: berReport.errors,
      });
      const list = await connections.list();
      response.type('html').send(connectionsPage({ connections: list, text: '', berReport }));
    }),
  );

  app.post(
    '/connections/archive',
    handle(async (request, response) => {
      const ids = many((request.body as FormBody).archive);
      await connections.archive(ids);
      response.redirect(303, '/connections');
    }),
  );


  app.get(
    '/settings/airports',
    handle(async (request, response) => {
      const q = queryText(request, 'q');
      const results = q.trim().length > 0 ? directory.search(q, 50) : [];
      response.type('html').send(
        airportDirectoryPage({
          total: directory.all().length,
          hubs: directory.hubs().length,
          query: q,
          results,
        }),
      );
    }),
  );

  app.post(
    '/settings/airports',
    handle(async (_request, response) => {
      const report = await importer.import();
      await importLog.append({
        type: 'airports',
        subject: process.env.AIRPORT_IMPORT_SOURCE ? 'konfigurierte CSV' : 'OurAirports',
        created: report.created,
        updated: report.updated,
        skipped: 0,
        errors: report.error ? [report.error] : [],
      });
      response.type('html').send(airportDirectoryPage({ total: directory.all().length, hubs: directory.hubs().length, report }));
    }),
  );

  app.get('/airports/search', (request, response) => {
    const q = queryText(request, 'q');
    const limit = Number(queryText(request, 'limit') || '20');
    const airports = directory.search(q, Number.isFinite(limit) ? limit : 20).map((airport) => ({
      iata: airport.iata,
      city: airport.city,
      country: airport.country,
      name: airport.name ?? airport.city,
      region: airport.region ?? '',
      continent: airport.continent ?? '',
      label: `${airport.city} (${airport.iata})`,
    }));
    response.json({ airports });
  });



  app.get(
    '/price-search',
    handle(async (request, response) => {
      const legsText = queryText(request, 'legs');
      let legs: PriceLeg[];
      try {
        legs = parseLegsParam(legsText);
      } catch (error) {
        if (error instanceof ValidationError) {
          response
            .status(422)
            .type('html')
            .send(
              errorPage(
                'Preissuche',
                'Bitte eine Route aus der Verbindungssuche waehlen.',
                '/connection-search',
                'Zur Verbindungssuche',
              ),
            );
          return;
        }
        throw error;
      }
      const tomorrow = datePlusDays(new Date().toISOString().slice(0, 10), 1);
      const queryDates = many(request.query.date);
      const dates = legs.map(
        (_, index) => queryDates[index] || datePlusDays(tomorrow, index),
      );
      const providerValue = queryText(request, 'providers');
      const values = {
        ...defaultPriceSearchValues(legs, dates),
        adults: queryText(request, 'adults') || '1',
        maxStopsPerLeg: queryText(request, 'maxStopsPerLeg') || '0',
        providers: ['serpapi', 'ignav', 'both'].includes(providerValue) ? providerValue : 'serpapi',
      };
      const quota = await priceSearch.quota();
      response.type('html').send(priceSearchPage({ values, legs, airports, quota }));
    }),
  );

  app.post(
    '/price-search',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const values = priceValuesFromBody(body);
      let legs: PriceLeg[];
      try {
        legs = parseLegsParam(values.legs).map((leg, index) => ({
          ...leg,
          date: values.dates[index] ?? '',
        }));
      } catch (error) {
        if (error instanceof ValidationError) {
          response
            .status(422)
            .type('html')
            .send(
              errorPage(
                'Preissuche',
                error.message,
                '/connection-search',
                'Zur Verbindungssuche',
              ),
            );
          return;
        }
        throw error;
      }
      try {
        const result = await priceSearch.search(priceInputFromValues(values));
        const quota = await priceSearch.quota();
        response.type('html').send(
          priceSearchPage({
            values,
            legs: result.legs.map((entry) => entry.leg),
            airports,
            quota,
            result,
          }),
        );
      } catch (error) {
        if (error instanceof ValidationError) {
          const quota = await priceSearch.quota();
          response
            .status(422)
            .type('html')
            .send(priceSearchPage({ values, legs, airports, quota, error: error.message }));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/connection-search',
    handle(async (request, response) => {
      const defaults = defaultConnectionSearchValues();
      const values = {
        originText: queryText(request, 'origin'),
        destinationText: queryText(request, 'destination'),
        maxStops: queryText(request, 'maxStops') || defaults.maxStops,
      };
      if (values.originText.trim().length === 0 && values.destinationText.trim().length === 0) {
        response.type('html').send(connectionSearchPage({ values }));
        return;
      }
      try {
        const origin = resolveAirportText(directory, values.originText, 'Startort');
        const destination = resolveAirportText(directory, values.destinationText, 'Ziel');
        const result = searchConnections({
          connections: await connections.list(),
          origin,
          destination,
          maxStops: Number(values.maxStops),
        });
        response.type('html').send(
          connectionSearchPage({
            values,
            result,
            originIata: origin,
            destinationIata: destination,
            originLabel: airportLabel(airports, origin),
            destinationLabel: airportLabel(airports, destination),
          }),
        );
      } catch (error) {
        if (error instanceof ValidationError) {
          response.status(422).type('html').send(connectionSearchPage({ values, error: error.message }));
          return;
        }
        throw error;
      }
    }),
  );

  app.get(
    '/network',
    handle(async (request, response) => {
      const airportText = queryText(request, 'airport');
      const date = queryText(request, 'date') || new Date().toISOString().slice(0, 10);
      let networkConnections: Awaited<ReturnType<typeof connectionsListFor>> = [];
      let error: string | undefined;
      if (airportText.trim().length > 0) {
        try {
          const code = resolveAirportText(directory, airportText, 'Flughafen');
          networkConnections = await connectionsListFor(code);
        } catch (caught) {
          error = caught instanceof Error ? caught.message : String(caught);
        }
      }
      response.type('html').send(
        networkPage({ airportText, date, connections: networkConnections, ...(error ? { error } : {}) }),
      );
    }),
  );

  async function connectionsListFor(code: string) {
    return (await connections.list()).filter(
      (connection) => connection.origin.iata === code && !connection.archived,
    );
  }

  app.post(
    '/network/import',
    handle(async (request, response) => {
      const body = request.body as FormBody;
      const airportText = single(body.airport);
      const date = single(body.date) || new Date().toISOString().slice(0, 10);
      const force = body.force === 'on';
      const requestedReturnTo = single(body.returnTo);
      const returnTo =
        requestedReturnTo.startsWith('/') && !requestedReturnTo.startsWith('//')
          ? requestedReturnTo
          : undefined;
      try {
        const code = resolveAirportText(directory, airportText, 'Flughafen');
        const report = await networkImporter.import(code, date, force);
        await importLog.append({
          type: 'network',
          subject: `${code} ${date}`,
          created: report.created,
          updated: report.updated,
          skipped: report.skipped,
          errors: report.errors,
          ...(report.cached ? { cached: true } : {}),
        });
        const networkConnections = await connectionsListFor(code);
        response.type('html').send(
          networkPage({
            airportText,
            date,
            force,
            connections: networkConnections,
            report,
            ...(returnTo ? { returnTo } : {}),
          }),
        );
      } catch (error) {
        if (error instanceof ValidationError) {
          response
            .status(422)
            .type('html')
            .send(
              networkPage({
                airportText,
                date,
                connections: [],
                ...(returnTo ? { returnTo } : {}),
                error: error.message,
              }),
            );
          return;
        }
        throw error;
      }
    }),
  );


  app.get(
    '/imports',
    handle(async (_request, response) => {
      const entries = await importLog.list(50);
      response.type('html').send(importsPage(entries));
    }),
  );

  app.use((_request, response) => {
    response.status(404).type('html').send(errorPage('Seite nicht gefunden', 'Diese Seite existiert nicht.', '/', 'Zur Startseite'));
  });

  app.use((error: unknown, _request: Request, response: Response, next: NextFunction) => {
    if (response.headersSent) {
      next(error);
      return;
    }
    console.error(error instanceof Error ? error.stack : String(error));
    response
      .status(500)
      .type('html')
      .send(errorPage('Interner Fehler', 'Die Anfrage konnte nicht verarbeitet werden.', '/', 'Zur Startseite'));
  });

  return app;
}
