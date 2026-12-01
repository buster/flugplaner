import type { Airport } from './types.js';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface NamedCoordinates extends Coordinates {
  iata?: string;
}

export interface StopoverProposal {
  hub: Airport;
  firstLegKm: number;
  secondLegKm: number;
  shareRatio: number;
  detourRatio: number;
  sharePercent: number;
  detourPercent: number;
}

export interface Corridor {
  minShare: number;
  maxShare: number;
  maxDetourPercent: number;
}

const EARTH_RADIUS_KM = 6371.0088;

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

export function distanceKm(from: Coordinates, to: Coordinates): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLon = toRadians(to.lon - from.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

export function computeProposal(origin: Coordinates, candidate: Coordinates, hub: Airport): StopoverProposal {
  const firstLegKm = distanceKm(origin, hub);
  const secondLegKm = distanceKm(hub, candidate);
  const directKm = distanceKm(origin, candidate);
  const shareRatio = firstLegKm / (firstLegKm + secondLegKm);
  const detourRatio = (firstLegKm + secondLegKm) / directKm - 1;
  return {
    hub,
    firstLegKm,
    secondLegKm,
    shareRatio,
    detourRatio,
    sharePercent: Math.round(shareRatio * 100),
    detourPercent: Math.round(detourRatio * 100),
  };
}

export function isInsideCorridor(proposal: StopoverProposal, corridor: Corridor): boolean {
  const share = proposal.shareRatio * 100;
  const detour = proposal.detourRatio * 100;
  return share >= corridor.minShare && share <= corridor.maxShare && detour <= corridor.maxDetourPercent;
}

export function proposalsFor(
  origin: NamedCoordinates,
  candidate: NamedCoordinates,
  hubs: Airport[],
  corridor: Corridor,
): StopoverProposal[] {
  return hubs
    .filter((hub) => hub.iata !== origin.iata && hub.iata !== candidate.iata)
    .map((hub) => computeProposal(origin, candidate, hub))
    .filter((proposal) => isInsideCorridor(proposal, corridor))
    .sort((a, b) => a.sharePercent - b.sharePercent || a.detourPercent - b.detourPercent);
}

export function nearestFallback(
  origin: NamedCoordinates,
  candidate: NamedCoordinates,
  hubs: Airport[],
  limit = 3,
): StopoverProposal[] {
  return hubs
    .filter((hub) => hub.iata !== origin.iata && hub.iata !== candidate.iata)
    .map((hub) => computeProposal(origin, candidate, hub))
    .sort((a, b) => a.detourPercent - b.detourPercent)
    .slice(0, limit);
}
