import type { LineDef, LineId, StopId } from '../../types/transport';

const TRUNK_STOPS: StopId[] = [
  'staff-residence', 'college', 'school-of-music', 'research-sports-hall',
  'dao-yuan-east', 'zhang-ling-bin', 'teaching-complex', 'conference-complex',
];
const TRUNK_STOPS_UP = [...TRUNK_STOPS].reverse();

/**
 * Lines. Colours follow decision D5 (SOURCE_AUDIT.md §7). Simulated lines follow the current
 * official timetable (S4, 2026-09-01) on the road route the owner drew (D6–D9). Line 4,
 * Line 3 Express and Line 1A are records only: listed with their status, never animated.
 */
export const LINES: Record<LineId, LineDef> = {
  L1: {
    id: 'L1', short: '1', nameEn: 'Line 1 · Main Campus Route', nameZh: '1号线 · 主校园线', colour: '#2f6fe4', dashed: false,
    simulated: true, status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    timetableStops: [
      { stopId: 'staff-residence', role: 'departure' }, { stopId: 'college' }, { stopId: 'school-of-music' },
      { stopId: 'research-sports-hall' }, { stopId: 'dao-yuan-east' }, { stopId: 'zhang-ling-bin' },
      { stopId: 'teaching-complex' }, { stopId: 'conference-complex', role: 'returning' },
    ],
    legs: [
      { path: 'trunk-down', from: 'begin', to: 'end', calls: TRUNK_STOPS },
      { path: 'trunk-up', from: 'begin', to: 'end', calls: TRUNK_STOPS_UP },
    ],
  },
  'L1-late': {
    id: 'L1-late', short: '1', nameEn: 'Line 1 · late one-way service', nameZh: '1号线 · 夜间单程', colour: '#2f6fe4', dashed: false,
    simulated: true, variantOf: 'L1', oneWay: true, status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    timetableStops: [
      { stopId: 'conference-complex', role: 'departure' }, { stopId: 'teaching-complex' }, { stopId: 'zhang-ling-bin' },
      { stopId: 'dao-yuan-east' }, { stopId: 'research-sports-hall' }, { stopId: 'school-of-music' },
      { stopId: 'college' }, { stopId: 'staff-residence', role: 'terminal' },
    ],
    legs: [{ path: 'trunk-up', from: 'begin', to: 'end', calls: TRUNK_STOPS_UP }],
  },
  L1S: {
    id: 'L1S', short: '1S', nameEn: 'Line 1-Support', nameZh: '1号支援线', colour: '#7fb2ff', dashed: true,
    simulated: true, status: ['VERIFIED_IN_PRIMARY_TIMETABLE', 'TRIAL', 'REQUIRES_MANUAL_CONFIRMATION'], sources: ['S4', 'OWNER'],
    timetableStops: [
      { stopId: 'staff-residence', role: 'departure' }, { stopId: 'college', returnOnly: true }, { stopId: 'school-of-music' },
      { stopId: 'research-sports-hall' }, { stopId: 'dao-yuan-east' }, { stopId: 'zhang-ling-bin' },
      { stopId: 'teaching-complex' }, { stopId: 'conference-complex', role: 'returning' },
    ],
    legs: [
      { path: 'trunk-down', from: 'begin', to: 'end', calls: TRUNK_STOPS.filter((s) => s !== 'college') },
      { path: 'trunk-up', from: 'begin', to: 'end', calls: TRUNK_STOPS_UP },
    ],
    noteEn: 'Trial service since 7 September 2026, working days only, no fixed departure times. Whether it still runs needs confirming.',
    noteZh: '2026年9月7日起试运行，仅工作日，发车时间不固定。是否仍在运行有待确认。',
  },
  L2: {
    id: 'L2', short: '2', nameEn: 'Line 2 · Library Route', nameZh: '2号线 · 图书馆线', colour: '#f28c28', dashed: false,
    simulated: true, status: ['VERIFIED_IN_PRIMARY_TIMETABLE', 'CONFLICTING_INFORMATION'], sources: ['S4', 'OWNER'],
    timetableStops: [
      { stopId: 'staff-residence', role: 'departure' }, { stopId: 'college' }, { stopId: 'school-of-music' },
      { stopId: 'research-sports-hall' }, { stopId: 'student-centre-shaw', returnOnly: true },
      { stopId: 'university-library', role: 'returning' },
    ],
    legs: [
      { path: 'trunk-down', from: 'begin', to: 'l2-branch', calls: ['staff-residence', 'college', 'school-of-music', 'research-sports-hall'] },
      // owner: stops at the Student Centre going down (the timetable says return only: conflict C12)
      { path: 'l2-down', from: 'begin', to: 'end', calls: ['student-centre-shaw', 'university-library'] },
      { path: 'l2-up', from: 'begin', to: 'end', calls: ['university-library', 'student-centre-shaw'] },
      { path: 'trunk-up', from: 'l2-branch', to: 'end', calls: ['research-sports-hall', 'school-of-music', 'college', 'staff-residence'] },
    ],
    noteEn: 'Leaves the shared route by Dao Yuan Building, runs past Shaw College and the Student Centre and turns round at the University Library (owner).',
    noteZh: '在道远楼旁驶离共用线路，经逸夫书院、学生中心，在大学图书馆掉头（项目作者确认）。',
  },
  L3: {
    id: 'L3', short: '3', nameEn: 'Line 3 · Meet-Class Service', nameZh: '3号线 · 高峰线', colour: '#2fa84f', dashed: false,
    simulated: true, status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    timetableStops: [
      { stopId: 'staff-residence', role: 'departure' }, { stopId: 'college', role: 'departure' }, { stopId: 'school-of-music' },
      { stopId: 'zhang-ling-bin', role: 'returning' },
    ],
    legs: [
      { path: 'trunk-down', from: 'begin', to: 'l3-turn', calls: ['staff-residence', 'college', 'school-of-music', 'zhang-ling-bin'] },
      { path: 'trunk-up', from: 'l3-turn', to: 'end', calls: ['zhang-ling-bin', 'school-of-music', 'college', 'staff-residence'] },
    ],
    noteEn: 'Flexible departures: buses depart when full, only during the listed periods on working days. Animated Line 3 buses are illustrative. The timetable prints the departure stop as "Staff Residence/College"; the simulation calls at both (one stop or two is unconfirmed). Where it turns round after Zhang Ling Bin Building is assumed (the next roundabout).',
    noteZh: '发车时间不固定：仅在工作日所列时段内，坐满即走。动画中的3号线巴士仅为示意。时刻表将始发站印为“教职员宿舍/书院”，模拟中两站均停靠（是否为同一站有待确认）。张灵斌楼之后的掉头位置为推测（下一个环岛）。',
  },
  L4: {
    id: 'L4', short: '4', nameEn: 'Line 4 · College South Route (2025, superseded)', nameZh: '4号线 · 书院南线（2025年，已取消）', colour: '#8a5cd6', dashed: false,
    simulated: false, status: ['SUPERSEDED'], sources: ['S4a'],
    timetableStops: [
      { stopId: 'staff-residence' }, { stopId: 'college-south' }, { stopId: 'school-of-music' }, { stopId: 'research-sports-hall' },
      { stopId: 'dao-yuan-east' }, { stopId: 'teaching-d' }, { stopId: 'teaching-complex' }, { stopId: 'conference-complex' },
    ],
    noteEn: 'In the 23 August 2025 timetable but not in the current one (1 September 2026). Kept as a record.',
    noteZh: '见于2025年8月23日版时刻表，现行（2026年9月1日）时刻表中已无。仅作记录。',
  },
  L3X: {
    id: 'L3X', short: '3X', nameEn: 'Line 3 · Express Route (unverified)', nameZh: '3号线 · 快线（未核实）', colour: '#2fa84f', dashed: true,
    simulated: false, status: ['SOURCE_UNREACHABLE', 'CONFLICTING_INFORMATION'], sources: ['S5'],
    timetableStops: [{ stopId: 'staff-residence-2' }, { stopId: 'college-bus-station' }, { stopId: 'sports-hall' }, { stopId: 'university-main-square' }],
    noteEn: 'Known only from the project brief; its source could not be reached, and the current Line 3 is a different service.',
    noteZh: '仅见于项目说明，其来源无法访问；现行3号线为不同服务。',
  },
  L1A: {
    id: 'L1A', short: '1A', nameEn: 'Line 1A · Peak Service (provisional record)', nameZh: '1A线 · 高峰线（暂存记录）', colour: '#e6c229', dashed: true,
    simulated: false, status: ['SOURCE_UNREACHABLE', 'REQUIRES_MANUAL_CONFIRMATION'], sources: ['S5'],
    timetableStops: [{ stopId: 'college-bus-station' }, { stopId: 'sports-hall' }, { stopId: 'university-main-square' }, { stopId: 'teaching-d' }, { stopId: 'teaching-b' }],
    noteEn: 'Separate provisional record, never shown as running unless verified. Line 1-Support may be its successor; that is not proven, so they are not merged.',
    noteZh: '单独的暂存记录，未经核实不显示为运行中。1号支援线可能是其后继，但未经证实，因此不合并。',
  },
};

export const SIMULATED_LINES = Object.values(LINES).filter((l) => l.simulated);
export const RECORD_LINES = Object.values(LINES).filter((l) => !l.simulated);
/** Lines drawn on the map (Line 1's late service shares Line 1's route and colour). */
export const MAP_LINES = SIMULATED_LINES.filter((l) => !l.variantOf);
