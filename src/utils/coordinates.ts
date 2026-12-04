import type { XZ } from '../types/geography';

/**
 * Local campus frame (same constants as tools/build_geography.py):
 * x = metres east of ORIGIN, z = metres south of ORIGIN. WGS-84 in, WGS-84 out.
 */
export const ORIGIN = { lat: 22.6905, lon: 114.2035 } as const;
export const METRES_PER_DEGREE = 111320;
const KX = Math.cos((ORIGIN.lat * Math.PI) / 180);

export function latLonToLocal(lat: number, lon: number): XZ {
  return [(lon - ORIGIN.lon) * KX * METRES_PER_DEGREE, (ORIGIN.lat - lat) * METRES_PER_DEGREE];
}

export function localToLatLon(x: number, z: number): { lat: number; lon: number } {
  return { lat: ORIGIN.lat - z / METRES_PER_DEGREE, lon: ORIGIN.lon + x / (KX * METRES_PER_DEGREE) };
}

/** Great-circle distance in metres (haversine), for checking the local projection. */
export function haversineM(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371008.8;
  const toRad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toRad;
  const dLon = (b.lon - a.lon) * toRad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
