import type { LineId, SourceId, StopId } from '../../types/transport';

/**
 * Journey times reported by people who ride the buses. No source publishes travel times, so
 * the bus simulation (Milestone 4) scales its speed to match these. They are estimates and the
 * app labels anything derived from them as estimated.
 */
export interface ReferenceTrip {
  lineId: LineId;
  from: StopId;
  to: StopId;
  minutes: number;
  /** the time includes stopping at the stops on the way */
  includesStops: boolean;
  source: SourceId;
  reported: string;
  noteEn: string;
}

export const REFERENCE_TRIPS: ReferenceTrip[] = [
  {
    lineId: 'L1', from: 'staff-residence', to: 'conference-complex', minutes: 10, includesStops: true,
    source: 'OWNER', reported: '2026-12-04',
    noteEn: 'Owner: "about 10 minutes", including the stops on the way (Prompt 04).',
  },
];
