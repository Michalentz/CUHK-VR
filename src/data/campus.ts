import { CONFIG } from '../config';
import { buildCampusBuildings } from '../services/campusBuildings';
import { blendSamplers, createTerrainSampler } from '../services/terrain';
import { geography } from './geography';
import { surroundings } from './geography/surroundings';

/** Ground of the campus grid on its own (exaggerated like the rendered ground). */
export const campusTerrain = createTerrainSampler(geography.terrain, CONFIG.terrainExaggeration);
/** Ground of the surroundings (D28), coarser, round the campus grid. */
export const surroundTerrain = createTerrainSampler(surroundings.terrain, CONFIG.terrainExaggeration);
/**
 * Shared, immutable campus data (built once at module load). The rendered ground: the campus grid,
 * handing over to the surroundings over its outer 90 m (no campus feature is that close to its edge).
 */
export const terrain = blendSamplers(campusTerrain, surroundTerrain, 90);
export const campusBuildings = buildCampusBuildings(geography.buildings, geography.campusAreas);
export const buildingById = new Map(campusBuildings.map((b) => [b.id, b]));

const { minX, maxX, minZ, maxZ } = geography.bounds;
export const campusCentre: [number, number] = [(minX + maxX) / 2, (minZ + maxZ) / 2];
