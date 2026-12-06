import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { CONFIG } from '../../config';
import { terrain } from '../../data/campus';
import { geography } from '../../data/geography';
import { distanceToPolygonEdge, distanceToPolyline, pointInPolygon, seededRandom } from '../../utils/geometry2d';
import { buildRibbons } from '../../utils/ribbon';
import { env, envUniforms } from '../Environment/environment';
import { asphaltTexture, grassTexture, pavingTexture, stripeTexture, waterNormalTexture } from '../Environment/textures';

const TERRAIN_RES = 8; // metres between terrain vertices
/** world size (m) of one grass texture tile */
const GRASS_TILE_M = 24;
const STRIPE_TILE_M = 20;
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
    geo.setAttribute('uv', worldUv(p, GRASS_TILE_M));
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/** Texture coordinates from world x/z, one unit per `tile` metres. */
function worldUv(p: THREE.BufferAttribute, tile: number) {
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv.set([p.getX(i) / tile, p.getZ(i) / tile], i * 2);
  return new THREE.BufferAttribute(uv, 2);
}

function ribbonGeometry(lines: { points: [number, number][]; width: number }[], lift: number) {
  const { positions, uvs, indices } = buildRibbons(lines, terrain.heightAt, lift);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  return geo;
}

const AREA_COLOURS: Record<string, string> = {
  water: '#8fd0f2', grass: '#99cc78', garden: '#93c873', parking: '#c9cdd5',
  'pitch:soccer': '#7cc56b', 'pitch:basketball': '#e9a072', 'pitch:tennis': '#6fb7a5', 'pitch:athletics': '#e48f72',
  'pitch:generic': '#86c777',
};

function areaGeometry(poly: [number, number][], lift: number, tile: number) {
  const contour = poly.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const positions = new Float32Array(poly.length * 3);
  poly.forEach(([x, z], i) => positions.set([x, terrain.heightAt(x, z) + lift, z], i * 3));
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(positions, 3);
  geo.setAttribute('position', pos);
  geo.setAttribute('uv', worldUv(pos, tile));
  geo.setIndex(tris.flat());
  geo.computeVertexNormals();
  return geo;
}

/** A road texture with its own repeat (u across the road, v along it in metres). */
function roadMap(dashed: boolean) {
  const t = asphaltTexture(dashed).clone();
  t.repeat.set(1, 1 / 9);
  t.needsUpdate = true;
  return t;
}

/** Two-way 8 m roads (the main campus roads and University Drive) get a dashed centre line. */
const isMajor = (r: { oneway: boolean; width: number }) => !r.oneway && r.width >= 8;

export function Ground() {
  const terrainGeo = useTerrainGeometry();
  const { majorGeo, minorGeo, pathGeo, areas } = useMemo(() => {
    const ribbon = (r: { points: [number, number][]; width: number }) => ({ points: r.points, width: r.width });
    const majorGeo = ribbonGeometry(geography.roads.filter(isMajor).map(ribbon), CONFIG.roadLift + 0.03);
    const minorGeo = ribbonGeometry(geography.roads.filter((r) => !isMajor(r)).map(ribbon), CONFIG.roadLift);
    const pathGeo = ribbonGeometry(geography.paths.map(ribbon), CONFIG.pathLift);
    const areas = geography.areas
      .filter((a) => a.kind !== 'sports_centre')
      .map((a) => ({
        key: a.osmId,
        kind: a.kind,
        geo: areaGeometry(a.polygon, a.kind === 'water' ? 0.15 : 0.2, a.kind.startsWith('pitch:soccer') ? STRIPE_TILE_M : GRASS_TILE_M),
        color: AREA_COLOURS[a.kind] ?? (a.kind.startsWith('pitch:') ? AREA_COLOURS['pitch:generic'] : '#a5cf8a'),
      }));
    return { majorGeo, minorGeo, pathGeo, areas };
  }, []);

  const mats = useMemo(() => {
    const paving = pavingTexture().clone();
    paving.repeat.set(1, 1 / 2.4);
    paving.needsUpdate = true;
    const water = waterNormalTexture().clone();
    water.repeat.set(1 / 30, 1 / 30);
    water.needsUpdate = true;
    const flat = { side: THREE.DoubleSide, polygonOffset: true } as const;
    return {
      terrain: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 1, metalness: 0, map: grassTexture() }),
      major: new THREE.MeshStandardMaterial({ ...flat, map: roadMap(true), roughness: 0.92, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
      minor: new THREE.MeshStandardMaterial({ ...flat, map: roadMap(false), roughness: 0.92, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      path: new THREE.MeshStandardMaterial({ ...flat, map: paving, color: '#f6ead0', roughness: 0.95, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      water: new THREE.MeshStandardMaterial({
        ...flat, color: '#6db7de', roughness: 0.12, metalness: 0.05, normalMap: water, normalScale: new THREE.Vector2(0.45, 0.45),
        emissive: new THREE.Color('#000000'), polygonOffsetFactor: -1, polygonOffsetUnits: -1,
      }),
      area: (kind: string, color: string) =>
        new THREE.MeshStandardMaterial({
          ...flat, color, roughness: 0.95, metalness: 0, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
          map: kind.startsWith('pitch:soccer') ? stripeTexture() : kind === 'parking' ? null : grassTexture(),
        }),
    };
  }, []);
  const areaMats = useMemo(() => areas.map((a) => (a.kind === 'water' ? mats.water : mats.area(a.kind, a.color))), [areas, mats]);

  // gentle ripples drifting across the water, tinted by the sky
  useFrame(() => {
    const n = mats.water.normalMap;
    if (n) n.offset.set(envUniforms.uTime.value * 0.012, envUniforms.uTime.value * 0.007);
    mats.water.emissive.copy(env.zenith).multiplyScalar(0.18 + 0.2 * env.night);
  });

  return (
    <group name="ground">
      {/* vertex alpha fades the off-campus ground into the sky */}
      <mesh geometry={terrainGeo} material={mats.terrain} receiveShadow renderOrder={-1} />
      {areas.map((a, i) => (
        <mesh key={a.key} geometry={a.geo} material={areaMats[i]} receiveShadow />
      ))}
      <mesh geometry={minorGeo} material={mats.minor} receiveShadow />
      <mesh geometry={majorGeo} material={mats.major} receiveShadow />
      <mesh geometry={pathGeo} material={mats.path} receiveShadow />
    </group>
  );
}
