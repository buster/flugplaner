import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { NotFoundError, ValidationError } from '../domain/errors.js';
import type { Airport, HubDirectory, TravelPlanDraft } from '../domain/types.js';
import type { TravelPlanEditing } from '../app/travel-planner.js';
import { ONE_CITY_WARNING, type StopoverSelection } from '../app/stopover-selector.js';
import {
  defaultFormValues,
  errorPage,
  formValuesFromPlan,
  planDetailPage,
  planFormPage,
  planListPage,
  stopoverPage,
  type PlanFormValues,
} from './pages.js';

export interface AppDependencies {
  editing: TravelPlanEditing;
  selection: StopoverSelection;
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

function parseDraft(body: FormBody): TravelPlanDraft {
  return {
    name: single(body.name),
    originIata: single(body.origin),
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
    candidateIatas: many(body.candidates),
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
    candidateIatas: many(body.candidates),
  };
}

type AsyncHandler = (request: Request, response: Response) => Promise<void>;

function handle(handler: AsyncHandler) {
  return (request: Request, response: Response, next: NextFunction): void => {
    handler(request, response).catch(next);
  };
}

export function createApp(dependencies: AppDependencies): Express {
  const { editing, selection, directory } = dependencies;
  const airports = directory.all();
  const app = express();
  app.use(express.urlencoded({ extended: true }));

  app.get('/healthz', (_request, response) => {
    response.type('text/plain').send('ok');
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
      const draft = parseDraft(request.body as FormBody);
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
        response.type('html').send(planDetailPage(plan, warning));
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
      const draft = parseDraft(request.body as FormBody);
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
      const manual = single(body.manual);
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
