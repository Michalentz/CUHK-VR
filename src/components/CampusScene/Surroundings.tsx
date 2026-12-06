import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { terrain } from '../../data/campus';
import { geography } from '../../data/geography';
import { surroundings } from '../../data/geography/surroundings';
import { appNow } from '../../services/appClock';
import { smoothstep } from '../../services/skyPalette';
import { useAppStore } from '../../state/useAppStore';
import { seededRandom } from '../../utils/geometry2d';
import { env, envUniforms } from '../Environment/environment';
import { withFogOfWar } from '../Environment/fogOfWar';
import { grassTexture, waterNormalTexture } from '../Environment/textures';
import { areaGeometry, ribbonGeometry, worldUv } from './Ground';
import { offCampusColour } from './groundColour';

/** metres between vertices of the surroundings ground */
const RES = 30;
const GRASS_TILE_M = 24;
/** The surroundings ground runs this far under the campus grid, a little lower, so no gap shows. */
const OVERLAP_M = 60;
const SINK_M = 2;
const MAJOR = /^(motorway|trunk|primary|secondary)/;

const inner = geography.terrain;
const IX0 = inner.originX, IZ0 = inner.originZ;
const IX1 = inner.originX + (inner.cols - 1) * inner.stepX, IZ1 = inner.originZ + (inner.rows - 1) * inner.stepZ;
/** distance inside the campus grid's rectangle (negative outside) */
const insideInner = (x: number, z: number) => Math.min(x - IX0, IX1 - x, z - IZ0, IZ1 - z);

function useOuterGround() {
  return useMemo(() => {
    const g = surroundings.terrain;
    const width = (g.cols - 1) * g.stepX;
    const depth = (g.rows - 1) * g.stepZ;
    const nx = Math.round(width / RES);
    const nz = Math.round(depth / RES);
    const count = (nx + 1) * (nz + 1);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const rgb: [number, number, number] = [0, 0, 0];
    const rand = seededRandom(11);
    for (let r = 0; r <= nz; r++) {
      for (let c = 0; c <= nx; c++) {
        const i = r * (nx + 1) + c;
        const x = g.originX + (c / nx) * width;
        const z = g.originZ + (r / nz) * depth;
        const h = terrain.heightAt(x, z);
        pos.set([x, h - SINK_M * smoothstep(-RES, 5, insideInner(x, z)), z], i * 3);
        offCampusColour(x, z, h, rgb);
        const n = 0.97 + rand() * 0.06;
        col.set([rgb[0] * n, rgb[1] * n, rgb[2] * n], i * 3);
      }
    }
    // leave out the cells the campus ground covers (keeping an overlap under its edge)
    const index: number[] = [];
    for (let r = 0; r < nz; r++) {
      for (let c = 0; c < nx; c++) {
        const x = g.originX + ((c + 0.5) / nx) * width;
        const z = g.originZ + ((r + 0.5) / nz) * depth;
        if (insideInner(x, z) > OVERLAP_M) continue;
        const a = r * (nx + 1) + c, b = a + 1, d = a + nx + 1, e = d + 1;
        index.push(a, d, b, b, d, e);
      }
    }
    const geo = new THREE.BufferGeometry();
    const p = new THREE.BufferAttribute(pos, 3);
    geo.setAttribute('position', p);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('uv', worldUv(p, GRASS_TILE_M));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/**
 * Scenery round the campus (D28): the hills from SRTM, the roads, rivers and lakes from OSM, all
 * fading into cloud at the frontier. Never selectable; no buildings are drawn outside the campus.
 */
export function Surroundings() {
  const ground = useOuterGround();
  const { majorGeo, minorGeo, riverGeo, lakes } = useMemo(() => {
    const roads = surroundings.roads.map((r) => ({ points: r.points, width: r.width, major: MAJOR.test(r.highway) }));
    return {
      majorGeo: ribbonGeometry(roads.filter((r) => r.major), 0.6, 10),
      minorGeo: ribbonGeometry(roads.filter((r) => !r.major), 0.5, 10),
      riverGeo: ribbonGeometry(surroundings.rivers, 0.45, 10),
      lakes: surroundings.water.map((w) => ({ key: w.osmId, geo: areaGeometry(w.polygon, 0.55, 30) })),
    };
  }, []);

  const mats = useMemo(() => {
    const flat = { side: THREE.DoubleSide, polygonOffset: true } as const;
    const water = waterNormalTexture().clone();
    water.repeat.set(1 / 30, 1 / 30);
    water.needsUpdate = true;
    return {
      ground: withFogOfWar(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: grassTexture() })),
      // plain, light roads: the campus roads, with their markings, stay the ones that stand out
      major: withFogOfWar(new THREE.MeshStandardMaterial({ ...flat, color: '#b4b8c1', roughness: 0.95, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })),
      minor: withFogOfWar(new THREE.MeshStandardMaterial({ ...flat, color: '#c3c6cd', roughness: 0.95, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })),
      water: withFogOfWar(new THREE.MeshStandardMaterial({
        ...flat, color: '#6db7de', roughness: 0.15, metalness: 0.05, normalMap: water, normalScale: new THREE.Vector2(0.4, 0.4),
        emissive: new THREE.Color('#000000'), polygonOffsetFactor: -1, polygonOffsetUnits: -1,
      })),
    };
  }, []);

  useFrame(() => {
    const n = mats.water.normalMap;
    if (n) n.offset.set(envUniforms.uTime.value * 0.012, envUniforms.uTime.value * 0.007);
    mats.water.emissive.copy(env.zenith).multiplyScalar(0.18 + 0.2 * env.night);
  });

  return (
    <group name="surroundings">
      <mesh geometry={ground} material={mats.ground} renderOrder={-2} />
      {lakes.map((l) => <mesh key={l.key} geometry={l.geo} material={mats.water} />)}
      <mesh geometry={riverGeo} material={mats.water} />
      <mesh geometry={minorGeo} material={mats.minor} />
      <mesh geometry={majorGeo} material={mats.major} />
      <FrontierClouds />
    </group>
  );
}

interface Puff { angle: number; r: number; lift: number; size: number; flat: number }

const PUFFS = 300;
/** one lap of the frontier in about four hours: a slow drift */
const LAP_S = 4 * 3600;

function makePuffs(): Puff[] {
  const rand = seededRandom(20261213);
  return Array.from({ length: PUFFS }, (_, i) => {
    const band = i % 3;
    return {
      angle: (i / PUFFS) * Math.PI * 2 + (rand() - 0.5) * 0.05,
      // three bands: the inner edge of the cloud, its body, and beyond
      r: [0.86, 0.94, 1.02][band] + (rand() - 0.5) * 0.06,
      lift: 15 + rand() * 60 + band * 25,
      size: 90 + rand() * 90 + band * 30,
      flat: 0.38 + rand() * 0.2,
    };
  });
}

/**
 * A bank of low cloud along the frontier: where the mapped scenery ends, the roads run into
 * cloud, like the unexplored edge of a game map.
 */
function FrontierClouds() {
  const puffs = useMemo(makePuffs, []);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const clock = useRef(appNow() / 1000);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const material = useMemo(() => new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  const f = surroundings.frontier;

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    const glow = smoothstep(-6, 0, env.sunAltDeg) * (1 - smoothstep(8, 20, env.sunAltDeg));
    material.emissive.copy(env.fog).multiplyScalar(0.35 + 0.25 * glow);
    if (!useAppStore.getState().reducedMotion) clock.current += Math.min(dt, 0.1);
    const turn = ((clock.current % LAP_S) / LAP_S) * Math.PI * 2;
    puffs.forEach((p, i) => {
      const a = p.angle + turn;
      const x = f.centre[0] + Math.cos(a) * f.radii[0] * p.r;
      const z = f.centre[1] + Math.sin(a) * f.radii[1] * p.r;
      o.position.set(x, terrain.heightAt(x, z) + p.lift, z);
      o.scale.set(p.size, p.size * p.flat, p.size);
      o.rotation.set(0, a, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geometry, material, PUFFS]} frustumCulled={false} name="frontier-clouds" />;
}
