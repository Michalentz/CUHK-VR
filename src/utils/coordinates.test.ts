import { describe, expect, it } from 'vitest';
import { haversineM, latLonToLocal, localToLatLon, ORIGIN } from './coordinates';

describe('local campus coordinates', () => {
  it('maps the origin to (0, 0)', () => {
    const [x, z] = latLonToLocal(ORIGIN.lat, ORIGIN.lon);
    expect(Math.abs(x)).toBeLessThan(1e-9);
    expect(Math.abs(z)).toBeLessThan(1e-9);
  });

  it('round-trips WGS-84 <-> local within a millimetre', () => {
    const p = { lat: 22.69127, lon: 114.208857 }; // Zhang Ling Bin Building (OSM "Teaching D")
    const [x, z] = latLonToLocal(p.lat, p.lon);
    const back = localToLatLon(x, z);
    expect(haversineM(p, back)).toBeLessThan(0.001);
  });

  it('uses x = east and z = south', () => {
    const [xe] = latLonToLocal(ORIGIN.lat, ORIGIN.lon + 0.001);
    const [, zs] = latLonToLocal(ORIGIN.lat - 0.001, ORIGIN.lon);
    expect(xe).toBeGreaterThan(0);
    expect(zs).toBeGreaterThan(0);
  });

  it('agrees with great-circle distance to within 0.5% across the campus', () => {
    const a = { lat: 22.694313, lon: 114.195655 }; // Staff Residence 2
    const b = { lat: 22.69349, lon: 114.211137 }; // Teaching Complex
    const [ax, az] = latLonToLocal(a.lat, a.lon);
    const [bx, bz] = latLonToLocal(b.lat, b.lon);
    const local = Math.hypot(bx - ax, bz - az);
    const gc = haversineM(a, b);
    expect(Math.abs(local - gc) / gc).toBeLessThan(0.005);
  });
});
