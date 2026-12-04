/** Shuttle data model. See docs/TRANSPORT_DATA_VERIFICATION.md for where every value comes from. */

/** 'down' = towards Lower Campus; 'up' = back towards Staff Residence. */
export type Direction = 'down' | 'up';

/** Source-confidence statuses (brief §status model, plus three added in the audit). */
export type DataStatus =
  | 'VERIFIED_IN_PRIMARY_TIMETABLE'
  | 'VERIFIED_IN_SECONDARY_OFFICIAL_SOURCE'
  | 'CONFLICTING_INFORMATION'
  | 'REQUIRES_MANUAL_CONFIRMATION'
  | 'SUPERSEDED'
  | 'SOURCE_UNREACHABLE'
  | 'TRIAL'
  | 'OWNER_CONFIRMED';

/** Source ids as registered in docs/SOURCE_AUDIT.md §1; OWNER = the project owner's local knowledge. */
export type SourceId = 'S2' | 'S4' | 'S4a' | 'S5' | 'S6' | 'S7' | 'S9' | 'S10' | 'S11' | 'OWNER';

export type StopId =
  | 'staff-residence' | 'college' | 'school-of-music' | 'research-sports-hall' | 'dao-yuan-east'
  | 'zhang-ling-bin' | 'teaching-complex' | 'conference-complex' | 'student-centre-shaw' | 'university-library';

/** A stop name as printed in the timetable. Physically it is a pair of platforms (one per direction). */
export interface Stop {
  id: StopId;
  nameEn: string;
  nameZh: string;
  status: DataStatus[];
  sources: SourceId[];
  /** campus building ids near the stop (for "nearby" and walking directions) */
  nearBuildings: string[];
  aliases: string[];
  noteEn?: string;
  noteZh?: string;
}

/** Stop names known only from superseded or unreachable sources: kept as records, never simulated. */
export interface StopRecord {
  id: string;
  nameEn: string;
  nameZh?: string;
  status: DataStatus[];
  sources: SourceId[];
  possiblySameAs?: StopId;
  noteEn: string;
  noteZh: string;
}

export type PathId = 'trunk-down' | 'trunk-up' | 'l2-down' | 'l2-up';
export type MarkerId = 'l2-branch';

/** One stop platform on a path, from tools/build_routes.py. */
export interface Platform {
  id: string;
  stopId: StopId;
  direction: Direction;
  pathId: PathId;
  /** metres along the path */
  s: number;
  /** position at the kerb (local metres x, z) */
  position: [number, number];
  roadPoint: [number, number];
  heading: number;
  lat: number;
  lon: number;
  anchorDistanceM: number;
  /** platform-specific name where one timetable stop has two different places */
  nameEn?: string;
  nameZh?: string;
  coordinateConfidence: 'OWNER_ROUTE_MAP_SNAPPED_TO_OSM';
  note: string;
}

export interface NetworkPath {
  path: 'trunk' | 'l2';
  direction: Direction;
  nameEn: string;
  lengthM: number;
  centreline: [number, number][];
  lane: [number, number][];
  osmWays: string[];
}

export interface RouteNetwork {
  meta: { source: string; coordinateSystem: string; directions: Record<Direction, string>; attribution: string[]; note: string };
  paths: Record<PathId, NetworkPath>;
  markers: Record<MarkerId, { down: number; up: number; note: string }>;
  platforms: Platform[];
}

export type LineId = 'L1' | 'L1-late' | 'L1S' | 'L2' | 'L3' | 'L4' | 'L3X' | 'L1A';

/** Where a leg starts or ends on its path. */
export type LegPoint = 'begin' | 'end' | MarkerId;

/** Part of a trip along one path; `calls` are the stops served on this leg (others are passed). */
export interface TripLeg {
  path: PathId;
  from: LegPoint;
  to: LegPoint;
  calls: StopId[];
  /**
   * Calls that rest on the owner's report against the printed timetable (conflicts C12, C13).
   * They are dropped when CONFIG.transport.followOwnerReports is false.
   */
  disputed?: StopId[];
}

export interface TimetableStop {
  stopId: StopId | string;
  /** the timetable marks it "Return Only" (仅返程) */
  returnOnly?: boolean;
  role?: 'departure' | 'returning' | 'terminal';
}

export interface LineDef {
  id: LineId;
  /** number shown on the bus and in lists */
  short: string;
  nameEn: string;
  nameZh: string;
  colour: string;
  dashed: boolean;
  /** false = record only (superseded or unverifiable): listed, never animated */
  simulated: boolean;
  status: DataStatus[];
  sources: SourceId[];
  /** stops in timetable order, as printed by the source */
  timetableStops: TimetableStop[];
  oneWay?: boolean;
  /** journey shape for the simulation (simulated lines only) */
  legs?: TripLeg[];
  /** another line this is a time-of-day variant of (Line 1 late service) */
  variantOf?: LineId;
  noteEn?: string;
  noteZh?: string;
}

export type DayType = 'working' | 'weekend';

/** Departures at a fixed interval, e.g. every 5 minutes from 07:00 to 22:00. Times are minutes after midnight (1440 = 24:00). */
export interface FixedService {
  kind: 'fixed';
  dayTypes: DayType[];
  first: number;
  last: number;
  headwayMin: number;
  /** departure stop (omitted for records whose first stop is not a current stop) */
  from?: StopId;
}

/** No fixed times: buses leave when full or roughly every few minutes, only during the listed periods. */
export interface FlexibleService {
  kind: 'flexible';
  dayTypes: DayType[];
  periods: [number, number][];
  approxHeadwayMin?: [number, number];
  rule: 'depart-when-full' | 'approximate-interval';
  from?: StopId;
}

export type ServicePattern = FixedService | FlexibleService;

export interface LineSchedule {
  lineId: LineId;
  source: SourceId;
  effectiveFrom?: string;
  patterns: ServicePattern[];
}
