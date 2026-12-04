import { CONFIG } from '../config';
import { buildCampusBuildings } from '../services/campusBuildings';
import { createTerrainSampler } from '../services/terrain';
import { geography } from './geography';

/** Shared, immutable campus data (built once at module load). */
export const terrain = createTerrainSampler(geography.terrain, CONFIG.terrainExaggeration);
export const campusBuildings = buildCampusBuildings(geography.buildings, geography.campusAreas);
export const buildingById = new Map(campusBuildings.map((b) => [b.id, b]));

const { minX, maxX, minZ, maxZ } = geography.bounds;
export const campusCentre: [number, number] = [(minX + maxX) / 2, (minZ + maxZ) / 2];
