import { describe, expect, it } from 'vitest';
import { parseDemoTime } from './appClock';
import { campusClock } from './campusTime';

describe('demo time from the page link', () => {
  it('reads ?at= as campus time', () => {
    const t = parseDemoTime('?at=2026-12-07T08:14')!;
    expect(campusClock(t)).toMatchObject({ date: '2026-12-07', hours: 8, minute: 14 });
  });
  it('ignores anything else', () => {
    for (const s of ['', '?at=tomorrow', '?at=2026-12-07T25:00', '?at=2026-12-07 08:14', '?other=1']) expect(parseDemoTime(s)).toBeNull();
  });
});
