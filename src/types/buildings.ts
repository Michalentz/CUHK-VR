import type { CampusAreaId, XZ } from './geography';

export type BuildingCategory =
  | 'teaching'
  | 'college'
  | 'residence'
  | 'library'
  | 'admin'
  | 'sports'
  | 'research'
  | 'music'
  | 'service'
  | 'other';

/** Where a building's name comes from. */
export type NameSource =
  | 'OFFICIAL_MAP' // official campus map, May 2026 edition
  | 'OSM_NAME' // OpenStreetMap name tag only
  | 'IDENTIFIED_BY_POSITION' // unnamed OSM footprint matched to an official-map label by position/shape
  | 'UNNAMED';

/** Where a building's height comes from. */
export type HeightSource = 'OSM_HEIGHT' | 'OSM_LEVELS' | 'ESTIMATED_FROM_OFFICIAL_MAP' | 'CATEGORY_DEFAULT';

export interface BuildingCatalogEntry {
  id: string;
  nameEn: string;
  nameZh?: string;
  category: BuildingCategory;
  nameSource: NameSource;
  /** Estimated storeys when OSM has none (from the official illustrated map). */
  levelsEstimate?: number;
  /** Explicit height in metres, for halls/towers where storeys are misleading. */
  heightEstimateM?: number;
  aliases?: string[];
  /** Short evidence note shown in the info card (English / Chinese). */
  note?: string;
  noteZh?: string;
  /** Show the label from far away. */
  landmark?: boolean;
}

export interface CampusBuilding {
  id: string;
  osmId: string;
  nameEn: string;
  nameZh?: string;
  aliases: string[];
  category: BuildingCategory;
  campusArea: CampusAreaId | null;
  footprint: XZ[];
  holes: XZ[][];
  centroid: XZ;
  areaM2: number;
  heightM: number;
  levels?: number;
  nameSource: NameSource;
  heightSource: HeightSource;
  geometrySource: 'OSM_FOOTPRINT';
  note?: string;
  noteZh?: string;
  landmark: boolean;
}
