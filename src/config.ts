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
  /** Number of decorative trees scattered inside the campus outlines (deterministic). */
  treeCount: 1400,
} as const;
