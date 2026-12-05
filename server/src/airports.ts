import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SERVER_DIR } from './config.js';

// Airport search. The browser never talks to GeoNames: it calls OUR server (/api/airports),
// and the server calls GeoNames with the username from .env. So the key stays private.

export interface Airport {
  iata: string;
  name: string;
  distanceKm: number | null;
}

export class AirportSearchError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export function loadAllowedIata(file = path.join(SERVER_DIR, 'data', 'european-iata-codes.csv')) {
  return new Set(
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim().toUpperCase())
      .filter((l) => /^[A-Z]{3}$/.test(l)),
  );
}

interface GeoName {
  lat?: string;
  lng?: string;
  name?: string;
  distance?: string;
  alternateNames?: { lang?: string; name?: string }[];
}

const CACHE_MS = 24 * 60 * 60 * 1000;

export function createAirportSearch(opts: {
  username: string | undefined;
  allowed: Set<string>;
  fetchImpl?: typeof fetch;
}) {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const cache = new Map<string, { at: number; data: Airport[] }>();

  async function geonames(endpoint: string, params: Record<string, string>) {
    const url = new URL(`https://secure.geonames.org/${endpoint}`);
    for (const [k, v] of Object.entries({ ...params, username: opts.username! })) url.searchParams.set(k, v);
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new AirportSearchError(`GeoNames answered ${res.status}.`, 502);
    const body = (await res.json()) as { geonames?: GeoName[]; status?: { message?: string } };
    if (body.status?.message) throw new AirportSearchError(`GeoNames: ${body.status.message}`, 502);
    return body.geonames ?? [];
  }

  return async function search(rawQuery: string): Promise<Airport[]> {
    if (!opts.username) {
      throw new AirportSearchError('Airport search is off: set GEONAMES_USERNAME in the .env file.', 503);
    }
    const q = rawQuery.trim().slice(0, 60);
    if (q.length < 2) return [];
    const key = q.toLowerCase();
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;

    const [city] = await geonames('searchJSON', { q, maxRows: '1', featureClass: 'P', orderby: 'relevance' });
    if (!city?.lat || !city?.lng) {
      cache.set(key, { at: Date.now(), data: [] });
      return [];
    }
    const nearby = await geonames('findNearbyJSON', {
      lat: city.lat,
      lng: city.lng,
      radius: '150',
      featureCode: 'AIRP',
      style: 'FULL',
      maxRows: '100',
    });

    const seen = new Set<string>();
    const data: Airport[] = [];
    for (const a of nearby) {
      const iata = a.alternateNames?.find((n) => n.lang === 'iata')?.name?.toUpperCase();
      if (!iata || seen.has(iata) || !opts.allowed.has(iata)) continue;
      seen.add(iata);
      data.push({ iata, name: a.name ?? iata, distanceKm: a.distance ? Math.round(Number(a.distance)) : null });
    }
    data.sort((x, y) => (x.distanceKm ?? 999) - (y.distanceKm ?? 999));
    cache.set(key, { at: Date.now(), data });
    return data;
  };
}

export type AirportSearch = ReturnType<typeof createAirportSearch>;
