/** Local campus coordinates in metres: x = east, z = south (north is -z), y = up. */
export type XZ = [x: number, z: number];

export type CampusAreaId = 'upper' | 'middle' | 'lower';

export interface CampusArea {
  id: CampusAreaId;
  nameEn: string;
  nameZh: string;
  osmId: string;
  polygon: XZ[];
}

export interface RawBuilding {
  osmId: string;
  footprint: XZ[];
  holes: XZ[][];
  centroid: XZ;
  areaM2: number;
  osmTags: Partial<Record<'building' | 'name' | 'name:en' | 'name:zh' | 'building:levels' | 'height' | 'amenity', string>>;
}

export interface RoadFeature {
  osmId: string;
  /** campus = inside a campus outline; corridor = University Drive between campus areas */
  kind: 'campus' | 'corridor';
  highway: string;
  name?: string | null;
  nameEn?: string;
  oneway: boolean;
  width: number;
  points: XZ[];
}

export interface PathFeature {
  osmId: string;
  kind: 'footway' | 'pedestrian' | 'steps' | 'path' | 'cycleway';
  width: number;
  covered: boolean;
  points: XZ[];
}

export interface AreaFeature {
  osmId: string;
  /** water | grass | garden | parking | sports_centre | pitch:<sport> */
  kind: string;
  name?: string | null;
  polygon: XZ[];
}

export interface GateFeature {
  osmId: string;
  kind: 'gate' | 'entrance';
  name?: string | null;
  nameEn?: string | null;
  access?: string | null;
  position: XZ;
}

export interface TerrainGrid {
  source: string;
  note: string;
  baseElevationM: number;
  /** local x/z of the north-west grid sample */
  originX: number;
  originZ: number;
  stepX: number;
  stepZ: number;
  cols: number;
  rows: number;
  /** row-major, north row first, metres above baseElevationM */
  heights: number[];
}

export interface CampusGeography {
  meta: {
    generatedBy: string;
    generatedAt: string;
    origin: { lat: number; lon: number };
    metresPerDegree: number;
    axes: string;
    osmTimestamp?: string;
    attribution: string[];
    scope: string;
  };
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  campusAreas: CampusArea[];
  buildings: RawBuilding[];
  roads: RoadFeature[];
  paths: PathFeature[];
  areas: AreaFeature[];
  gates: GateFeature[];
  terrain: TerrainGrid;
}

/** Scenery round the campus (tools/build_surroundings.py, decision D28): never selectable or routable. */
export interface SurroundingsData {
  meta: { generatedBy: string; generatedAt: string; scope: string; osmFile: string; osmTimestamp?: string; attribution: string[] };
  /** everything fades into cloud between `clear` and `fogged` (fractions of the radii) */
  frontier: { centre: XZ; radii: [number, number]; clear: number; fogged: number };
  terrain: TerrainGrid;
  /** land cover per cell: see `note` for the letters */
  cover: { note: string; originX: number; originZ: number; step: number; cols: number; rows: number; rows_: string[] };
  roads: { osmId: string; highway: string; name: string | null; nameEn: string | null; width: number; bridge: boolean; points: XZ[] }[];
  water: { osmId: string; name: string | null; polygon: XZ[] }[];
  rivers: { osmId: string; waterway: string; name: string | null; width: number; points: XZ[] }[];
}
