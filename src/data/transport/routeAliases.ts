import type { LineId, StopId } from '../../types/transport';

/**
 * Names people (and older sources) use for stops and lines. `confirmed` aliases are used by search;
 * the others are shown only as "possibly the same as" and are never merged (brief: do not assume).
 */
export interface Alias {
  alias: string;
  target: { kind: 'stop'; id: StopId } | { kind: 'line'; id: LineId };
  confirmed: boolean;
  basis: string;
}

export const ALIASES: Alias[] = [
  { alias: 'Teaching D', target: { kind: 'stop', id: 'zhang-ling-bin' }, confirmed: true, basis: 'Owner: Teaching D is the part of the Zhang Ling Bin Building nearest Teaching C (D2).' },
  { alias: '教学楼D', target: { kind: 'stop', id: 'zhang-ling-bin' }, confirmed: true, basis: 'As above.' },
  { alias: 'TD', target: { kind: 'stop', id: 'zhang-ling-bin' }, confirmed: true, basis: 'Common abbreviation of Teaching D.' },
  { alias: 'Student Centre', target: { kind: 'stop', id: 'student-centre-shaw' }, confirmed: true, basis: 'Part of the printed stop name; owner: the down-direction platform.' },
  { alias: 'Shaw College', target: { kind: 'stop', id: 'student-centre-shaw' }, confirmed: true, basis: 'Part of the printed stop name; owner: the up-direction platform.' },
  { alias: 'Library', target: { kind: 'stop', id: 'university-library' }, confirmed: true, basis: 'Short form of the printed name.' },
  { alias: 'Sports Hall', target: { kind: 'stop', id: 'research-sports-hall' }, confirmed: false, basis: 'Stop name from the unreachable source S5; possibly the same stop.' },
  { alias: 'College Bus Station', target: { kind: 'stop', id: 'college' }, confirmed: false, basis: 'Stop name from the unreachable source S5; possibly the same stop.' },
  { alias: 'Line 1A', target: { kind: 'line', id: 'L1S' }, confirmed: false, basis: 'Line 1-Support has the same flexible peak character; possibly the successor of Line 1A. Not proven.' },
];
