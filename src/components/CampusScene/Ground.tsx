import { useMemo } from 'react';
import * as THREE from 'three';
import { CONFIG } from '../../config';
import { terrain } from '../../data/campus';
import { geography } from '../../data/geography';
import { distanceToPolygonEdge, distanceToPolyline, pointInPolygon, seededRandom } from '../../utils/geometry2d';
import { buildRibbons } from '../../utils/ribbon';

const TERRAIN_RES = 8; // metres between terrain vertices
const CAMPUS_GRASS = new THREE.Color('#acd48f');
const CAMPUS_GRASS_ALT = new THREE.Color('#9fcd86');
const OUTSIDE = new THREE.Color('#cfdcbf');
const EDGE_BLEND_M = 35;
/** Off-campus ground fades out between these distances (m) from the campus and University Drive. */
const FADE_FROM_M = 45;
const FADE_TO_M = 150;
/** ...and always by the edge of the elevation grid. */
const GRID_FADE_M = 90;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Terrain mesh: vivid grass inside the campus outlines, a muted tone just outside, fading to
 * transparent further out. Nothing beyond the campus is modelled (scope rule D3), so the
 * surroundings dissolve into the sky instead of ending at a hard edge.
 */
function useTerrainGeometry() {
  return useMemo(() => {
    const g = geography.terrain;
    const width = (g.cols - 1) * g.stepX;
    const depth = (g.rows - 1) * g.stepZ;
    const nx = Math.round(width / TERRAIN_RES);
    const nz = Math.round(depth / TERRAIN_RES);
    const geo = new THREE.PlaneGeometry(width, depth, nx, nz);
    geo.rotateX(-Math.PI / 2);
    geo.translate(g.originX + width / 2, 0, g.originZ + depth / 2);
    const p = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(p.count * 4);
    const c = new THREE.Color();
    const rand = seededRandom(7);
    const polys = geography.campusAreas.map((a) => a.polygon);
    const corridor = geography.roads.filter((r) => r.kind === 'corridor');
    const x0 = g.originX, x1 = g.originX + width, z0 = g.originZ, z1 = g.originZ + depth;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      p.setY(i, terrain.heightAt(x, z));
      const inside = polys.some((poly) => pointInPolygon(x, z, poly));
      const d = Math.min(...polys.map((poly) => distanceToPolygonEdge(x, z, poly)));
      // t = 1 deep inside campus, 0 outside; soft blend across the boundary
      const t = inside ? Math.min(1, 0.5 + d / (2 * EDGE_BLEND_M)) : Math.max(0, 0.5 - d / (2 * EDGE_BLEND_M));
      c.copy(rand() < 0.5 ? CAMPUS_GRASS : CAMPUS_GRASS_ALT).lerp(OUTSIDE, 1 - t);
      let alpha = 1;
      if (!inside) {
        let dOut = d;
        if (dOut > FADE_FROM_M) for (const r of corridor) dOut = Math.min(dOut, distanceToPolyline(x, z, r.points) - r.width / 2);
        alpha = 1 - smoothstep(FADE_FROM_M, FADE_TO_M, dOut);
      }
      alpha *= smoothstep(0, GRID_FADE_M, Math.min(x - x0, x1 - x, z - z0, z1 - z));
      colors.set([c.r, c.g, c.b, alpha], i * 4);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 4));
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function ribbonGeometry(lines: { points: [number, number][]; width: number }[], lift: number) {
  const { positions, indices } = buildRibbons(lines, terrain.heightAt, lift);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  return geo;
}

const AREA_COLOURS: Record<string, string> = {
  water: '#8fd0f2', grass: '#99cc78', garden: '#93c873', parking: '#c9cdd5',
  'pitch:soccer': '#7cc56b', 'pitch:basketball': '#e9a072', 'pitch:tennis': '#6fb7a5', 'pitch:athletics': '#e48f72',
  'pitch:generic': '#86c777',
};

function areaGeometry(poly: [number, number][], lift: number) {
  const contour = poly.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const positions = new Float32Array(poly.length * 3);
  poly.forEach(([x, z], i) => positions.set([x, terrain.heightAt(x, z) + lift, z], i * 3));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(tris.flat());
  geo.computeVertexNormals();
  return geo;
}

export function Ground() {
  const terrainGeo = useTerrainGeometry();
  const { roadGeo, pathGeo, areas } = useMemo(() => {
    const roadGeo = ribbonGeometry(geography.roads.map((r) => ({ points: r.points, width: r.width })), CONFIG.roadLift);
    const pathGeo = ribbonGeometry(geography.paths.map((p) => ({ points: p.points, width: p.width })), CONFIG.pathLift);
    const areas = geography.areas
      .filter((a) => a.kind !== 'sports_centre')
      .map((a) => ({
        key: a.osmId,
        geo: areaGeometry(a.polygon, a.kind === 'water' ? 0.15 : 0.2),
        color: AREA_COLOURS[a.kind] ?? (a.kind.startsWith('pitch:') ? AREA_COLOURS['pitch:generic'] : '#a5cf8a'),
        water: a.kind === 'water',
      }));
    return { roadGeo, pathGeo, areas };
  }, []);

  return (
    <group name="ground">
      <mesh geometry={terrainGeo} receiveShadow renderOrder={-1}>
        {/* vertex alpha fades the off-campus ground into the sky */}
        <meshStandardMaterial vertexColors transparent roughness={1} metalness={0} />
      </mesh>
      {areas.map((a) => (
        <mesh key={a.key} geometry={a.geo} receiveShadow>
          <meshStandardMaterial
            color={a.color} roughness={a.water ? 0.25 : 0.95} metalness={0}
            side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}
          />
        </mesh>
      ))}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial color="#8c92a0" roughness={0.95} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={pathGeo} receiveShadow>
        <meshStandardMaterial color="#f1e4c6" roughness={1} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-3} />
      </mesh>
    </group>
  );
}
