import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { CONFIG } from '../../config';
import { terrain } from '../../data/campus';
import { geography } from '../../data/geography';
import { distanceToPolygonEdge, pointInPolygon, seededRandom } from '../../utils/geometry2d';
import { buildRibbons } from '../../utils/ribbon';
import { env, envUniforms } from '../Environment/environment';
import { offCampusColour } from './groundColour';
import { TrackField } from './TrackField';
import { asphaltTexture, grassTexture, pavingTexture, stripeTexture, waterNormalTexture } from '../Environment/textures';

const TERRAIN_RES = 8; // metres between terrain vertices
/** world size (m) of one grass texture tile */
const GRASS_TILE_M = 24;
const STRIPE_TILE_M = 20;
const CAMPUS_GRASS = new THREE.Color('#acd48f');
const CAMPUS_GRASS_ALT = new THREE.Color('#9fcd86');
const EDGE_BLEND_M = 35;

/**
 * Terrain mesh of the campus grid: vivid grass inside the campus outlines, blending across the
 * boundary into the land-cover colours of the surroundings (D28), which carry on beyond this grid.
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
    const colors = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    const out = new THREE.Color();
    const rgb: [number, number, number] = [0, 0, 0];
    const rand = seededRandom(7);
    const polys = geography.campusAreas.map((a) => a.polygon);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const h = terrain.heightAt(x, z);
      p.setY(i, h);
      const inside = polys.some((poly) => pointInPolygon(x, z, poly));
      const d = Math.min(...polys.map((poly) => distanceToPolygonEdge(x, z, poly)));
      // t = 1 deep inside campus, 0 outside; soft blend across the boundary
      const t = inside ? Math.min(1, 0.5 + d / (2 * EDGE_BLEND_M)) : Math.max(0, 0.5 - d / (2 * EDGE_BLEND_M));
      const pick = rand() < 0.5 ? CAMPUS_GRASS : CAMPUS_GRASS_ALT;
      if (t >= 1) c.copy(pick);
      else c.copy(pick).lerp(out.fromArray(offCampusColour(x, z, h, rgb)), 1 - t);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('uv', worldUv(p, GRASS_TILE_M));
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/** Texture coordinates from world x/z, one unit per `tile` metres. */
export function worldUv(p: THREE.BufferAttribute, tile: number) {
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv.set([p.getX(i) / tile, p.getZ(i) / tile], i * 2);
  return new THREE.BufferAttribute(uv, 2);
}

export function ribbonGeometry(lines: { points: [number, number][]; width: number }[], lift: number, step = 4) {
  const { positions, uvs, indices } = buildRibbons(lines, terrain.heightAt, lift, step);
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

export function areaGeometry(poly: [number, number][], lift: number, tile: number) {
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
export function roadMap(dashed: boolean) {
  const t = asphaltTexture(dashed).clone();
  t.repeat.set(1, 1 / 9);
  t.needsUpdate = true;
  return t;
}

/** The Track and Field Ground (sport=athletics or running) is drawn with its track (D35). */
const isTrack = (kind: string) => /athletics|running/.test(kind);
const TRACKS = geography.areas.filter((a) => isTrack(a.kind));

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
      .filter((a) => a.kind !== 'sports_centre' && !isTrack(a.kind))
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
      terrain: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: grassTexture() }),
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
      <mesh geometry={terrainGeo} material={mats.terrain} receiveShadow renderOrder={-1} />
      {areas.map((a, i) => (
        <mesh key={a.key} geometry={a.geo} material={areaMats[i]} receiveShadow />
      ))}
      <mesh geometry={minorGeo} material={mats.minor} receiveShadow />
      <mesh geometry={majorGeo} material={mats.major} receiveShadow />
      <mesh geometry={pathGeo} material={mats.path} receiveShadow />
      {TRACKS.map((a) => <TrackField key={a.osmId} polygon={a.polygon} />)}
    </group>
  );
}
