import { describe, expect, it } from 'vitest';
import { callsAtStop, LINE_DIRECTIONS, ROUTE_SPANS } from './lineInfo';
import { markerForStop, STOP_MARKERS } from './stopMarkers';

describe('line directions', () => {
  it('names where each direction is heading', () => {
    const t = (id: string) => LINE_DIRECTIONS[id].map((d) => `${d.direction}→${d.towards}`);
    expect(t('L1')).toEqual(['down→conference-complex', 'up→staff-residence']);
    expect(t('L2')).toEqual(['down→university-library', 'up→staff-residence']);
    expect(t('L3')).toEqual(['down→zhang-ling-bin', 'up→staff-residence']);
    expect(t('L1-late')).toEqual(['up→staff-residence']);
  });

  it('uses the Student Centre going down and Shaw College going up (Line 2, owner D9)', () => {
    const calls = callsAtStop('student-centre-shaw');
    expect(calls.map((c) => `${c.lineId}:${c.direction}:${c.platform.nameEn}`)).toEqual(['L2:down:Student Centre', 'L2:up:Shaw College']);
  });

  it('draws only real stretches of road', () => {
    for (const s of ROUTE_SPANS) expect(s.s1 - s.s0, `${s.lineId} ${s.path}`).toBeGreaterThan(100);
  });
});

describe('stop markers', () => {

  it('makes one marker per place: ten stops, the Student Centre/Shaw College stop as two', () => {
    expect(STOP_MARKERS).toHaveLength(11);
    expect(STOP_MARKERS.filter((m) => m.split).map((m) => m.nameEn).sort()).toEqual(['Shaw College', 'Student Centre']);
    for (const m of STOP_MARKERS.filter((x) => !x.split)) expect(m.platforms.map((p) => p.direction).sort(), m.key).toEqual(['down', 'up']);
  });

  it('finds the right marker for a stop and direction', () => {
    expect(markerForStop('student-centre-shaw', 'up').nameEn).toBe('Shaw College');
    expect(markerForStop('college').key).toBe('college');
  });
});
