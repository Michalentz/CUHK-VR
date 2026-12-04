import * as THREE from 'three';
import type { CampusBuilding } from '../../types/buildings';
import type { TerrainSampler } from '../../services/terrain';

const BEVEL = 0.55;

export interface BuildingMesh {
  geometry: THREE.ExtrudeGeometry;
  /** ground height at the centroid */
  groundY: number;
  topY: number;
}

/**
 * Extrude an OSM footprint into a rounded-edge block. Shape space is (x, -z) so that after
 * rotateX(-PI/2) the footprint lies in world x/z and the extrusion points up (+y).
 * The base is sunk to the lowest terrain point under the footprint so slopes show no gap.
 */
export function createBuildingGeometry(b: CampusBuilding, terrain: TerrainSampler): BuildingMesh {
  const toV = ([x, z]: [number, number]) => new THREE.Vector2(x, -z);
  const shape = new THREE.Shape(b.footprint.map(toV));
  for (const hole of b.holes) shape.holes.push(new THREE.Path(hole.map(toV)));
  const groundY = terrain.heightAt(b.centroid[0], b.centroid[1]);
  const minGround = Math.min(groundY, ...b.footprint.map(([x, z]) => terrain.heightAt(x, z)));
  const bottomY = minGround - 1.5;
  const topY = groundY + b.heightM;
  const depth = Math.max(1, topY - bottomY - 2 * BEVEL);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments: 1, steps: 1,
    bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelOffset: -BEVEL, bevelSegments: 2,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, bottomY + BEVEL, 0);
  geometry.computeBoundingSphere();
  return { geometry, groundY, topY };
}
