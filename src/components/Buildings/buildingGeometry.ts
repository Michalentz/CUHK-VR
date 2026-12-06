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
  // per-vertex height above the ground (walls darken towards it) and a slight per-building tint
  const pos = geometry.getAttribute('position');
  const ground = new Float32Array(pos.count);
  const colour = new Float32Array(pos.count * 3);
  const [r, g, bl] = tintOf(b.osmId);
  for (let i = 0; i < pos.count; i++) {
    ground[i] = pos.getY(i) - terrain.heightAt(pos.getX(i), pos.getZ(i));
    colour.set([r, g, bl], i * 3);
  }
  geometry.setAttribute('aGround', new THREE.BufferAttribute(ground, 1));
  geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  geometry.computeBoundingSphere();
  return { geometry, groundY, topY };
}

/** A small, stable variation of brightness and warmth, so neighbouring buildings differ. */
export function tintOf(id: string): [number, number, number] {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const a = ((h >>> 0) % 1000) / 1000;
  const w = (((h >>> 10) >>> 0) % 1000) / 1000;
  const k = 0.95 + a * 0.08;
  const warm = (w - 0.5) * 0.05;
  return [k * (1 + warm), k, k * (1 - warm)];
}
