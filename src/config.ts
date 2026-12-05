/** Visual and simulation settings that are not data. */
export const CONFIG = {
  /** Vertical exaggeration of the (approximate) terrain. 1 = true scale. */
  terrainExaggeration: 1.15,
  /** Lift above the ground for draped road and path ribbons, to avoid z-fighting. */
  roadLift: 0.25,
  pathLift: 0.35,
  /** Camera limits (metres) and field of view (degrees; widened on portrait phones, see fovFor). */
  camera: { minDistance: 35, maxDistance: 3600, fov: 38, minHorizontalFov: 34 },
  /**
   * Shuttle stops reported by the project owner that the printed timetable does not list
   * (conflicts C12 and C13 in docs/SOURCE_AUDIT.md). false = follow the printed timetable only.
   */
  transport: { followOwnerReports: true },
  /**
   * Bus simulation (docs/TRANSPORT_DATA_VERIFICATION.md §8). No source publishes journey or stop
   * times: these are estimates, and the cruising speed is scaled so Line 1 matches the owner's
   * reported trip time (src/data/transport/calibration.ts).
   */
  simulation: {
    /** seconds a bus stands at each stop */
    dwellS: 20,
    /** acceleration and braking, m/s² */
    accelMps2: 0.8,
    /**
     * Lines with no published times (Line 1-Support: "about every 8–10 minutes"; Line 3: "departs
     * when full") are drawn at this interval during their printed periods. Illustrative only: the
     * app never shows times for them.
     */
    illustrativeHeadwayMin: { L1S: 9, L3: 10 },
    /** a bus appears this long before its first trip of the day, waiting at the departure stop */
    preDepartureMin: 3,
    /** shortest wait at the departure stop between trips (sets how many buses a line needs) */
    minLayoverMin: 2,
    /** longer gaps between a bus's trips: it leaves the road and comes back before its next trip */
    maxLayoverMin: 15,
  },
  /** Number of decorative trees scattered inside the campus outlines (deterministic). */
  treeCount: 1400,
} as const;
