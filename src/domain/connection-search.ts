import { ValidationError } from './errors.js';
import type { AirportConnection, PlanPoint } from './types.js';

export type ConnectionLegProvenance = 'direct' | 'derived';

export interface ConnectionLeg {
  connection: AirportConnection;
  from: PlanPoint;
  to: PlanPoint;
  provenance: ConnectionLegProvenance;
}

export interface DirectConnection {
  leg: ConnectionLeg;
}

export interface OneStopConnection {
  hub: PlanPoint;
  first: ConnectionLeg;
  second: ConnectionLeg;
}

export interface TwoStopConnection {
  firstHub: PlanPoint;
  secondHub: PlanPoint;
  first: ConnectionLeg;
  second: ConnectionLeg;
  third: ConnectionLeg;
  connection: 'direct' | 'derived';
}

export interface ConnectionSearchResult {
  direct: DirectConnection[];
  oneStop: OneStopConnection[];
  twoStop: TwoStopConnection[];
  message?: string;
}

export interface ConnectionSearchQuery {
  connections: AirportConnection[];
  origin: string;
  destination: string;
  maxStops: number;
}

function findLeg(
  connections: AirportConnection[],
  from: string,
  to: string,
): ConnectionLeg | null {
  const direct = connections.find(
    (connection) => connection.origin.iata === from && connection.destination.iata === to,
  );
  if (direct) {
    return {
      connection: direct,
      from: direct.origin,
      to: direct.destination,
      provenance: 'direct',
    };
  }
  const reverse = connections.find(
    (connection) => connection.origin.iata === to && connection.destination.iata === from,
  );
  if (reverse) {
    return {
      connection: reverse,
      from: reverse.destination,
      to: reverse.origin,
      provenance: 'derived',
    };
  }
  return null;
}

export function searchConnections(query: ConnectionSearchQuery): ConnectionSearchResult {
  const origin = query.origin.toUpperCase();
  const destination = query.destination.toUpperCase();
  if (origin === destination) {
    throw new ValidationError('same-airport', 'Start und Ziel muessen verschieden sein');
  }
  if (query.maxStops !== 0 && query.maxStops !== 1 && query.maxStops !== 2) {
    throw new ValidationError('invalid-max-stops', 'Maximale Stopps muessen 0, 1 oder 2 sein');
  }
  const connections = query.connections.filter((connection) => !connection.archived);
  const directLeg = findLeg(connections, origin, destination);
  const direct: DirectConnection[] = directLeg ? [{ leg: directLeg }] : [];
  const oneStop: OneStopConnection[] = [];
  const twoStop: TwoStopConnection[] = [];
  if (query.maxStops >= 1) {
    const hubs = new Map<string, PlanPoint>();
    for (const connection of connections) {
      if (connection.destination.iata !== origin && connection.destination.iata !== destination) {
        hubs.set(connection.destination.iata, connection.destination);
      }
      if (connection.origin.iata !== origin && connection.origin.iata !== destination) {
        hubs.set(connection.origin.iata, connection.origin);
      }
    }
    for (const hub of hubs.values()) {
      const first = findLeg(connections, origin, hub.iata);
      const second = findLeg(connections, hub.iata, destination);
      if (first && second) {
        oneStop.push({ hub, first, second });
      }
    }
    oneStop.sort((a, b) => a.hub.iata.localeCompare(b.hub.iata));
    if (query.maxStops >= 2) {
      const firstLegs = new Map<string, ConnectionLeg>();
      const thirdLegs = new Map<string, ConnectionLeg>();
      for (const hub of hubs.values()) {
        const first = findLeg(connections, origin, hub.iata);
        if (first) {
          firstLegs.set(hub.iata, first);
        }
        const third = findLeg(connections, hub.iata, destination);
        if (third) {
          thirdLegs.set(hub.iata, third);
        }
      }
      for (const [firstHub, first] of firstLegs) {
        for (const [secondHub, third] of thirdLegs) {
          if (firstHub === secondHub) {
            continue;
          }
          const second = findLeg(connections, firstHub, secondHub);
          if (!second) {
            continue;
          }
          twoStop.push({
            firstHub: hubs.get(firstHub) as PlanPoint,
            secondHub: hubs.get(secondHub) as PlanPoint,
            first,
            second,
            third,
            connection:
              first.provenance === 'direct' &&
              second.provenance === 'direct' &&
              third.provenance === 'direct'
                ? 'direct'
                : 'derived',
          });
        }
      }
      twoStop.sort(
        (a, b) =>
          a.firstHub.iata.localeCompare(b.firstHub.iata) ||
          a.secondHub.iata.localeCompare(b.secondHub.iata),
      );
      twoStop.splice(100);
    }
  }
  if (direct.length === 0 && oneStop.length === 0 && twoStop.length === 0) {
    return {
      direct,
      oneStop,
      twoStop,
      message:
        query.maxStops === 0
          ? 'Keine Direktverbindung'
          : query.maxStops === 1
            ? 'Keine Verbindung mit maximal einem Stopp'
            : 'Keine Verbindung mit maximal zwei Stopps',
    };
  }
  return { direct, oneStop, twoStop };
}
