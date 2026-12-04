import * as THREE from 'three';
import type { BuildingCategory } from '../../types/buildings';

/** Pastel wall / roof / window colours per category (semi-cartoon palette). */
export const CATEGORY_STYLE: Record<BuildingCategory, { wall: string; roof: string; window: string }> = {
  teaching: { wall: '#f4ead6', roof: '#d8c7a6', window: '#8fb2cc' },
  college: { wall: '#f7dccb', roof: '#d9a98f', window: '#93b4d1' },
  residence: { wall: '#e8efe0', roof: '#b9c9a8', window: '#8fb0c8' },
  library: { wall: '#e2e8f6', roof: '#a9b7d6', window: '#7f9fd0' },
  admin: { wall: '#ece6f5', roof: '#bfb0d8', window: '#8ea6cf' },
  sports: { wall: '#e4f1f4', roof: '#9cc7d3', window: '#7fb0c2' },
  research: { wall: '#e6edf2', roof: '#a6b8c6', window: '#7d9fbd' },
  music: { wall: '#f8f5ee', roof: '#e4d6bd', window: '#9db6cf' },
  service: { wall: '#fbeed2', roof: '#e2c68d', window: '#93b0c9' },
  other: { wall: '#eeeae4', roof: '#c9c0b3', window: '#95a9bb' },
};

const WINDOW_SPACING_M = 4.2;
const STOREY_M = 3.8;

function makeCanvas(draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const s = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, s);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / WINDOW_SPACING_M, 1 / STOREY_M);
  tex.anisotropy = 4;
  return tex;
}

/** Window rectangle within one 4.2 m x 3.8 m wall cell (canvas pixels). */
function windowRect(s: number) {
  return { x: s * 0.2, y: s * 0.24, w: s * 0.6, h: s * 0.5 };
}

let windowMask: THREE.CanvasTexture | null = null;
/** White windows on black: used as emissiveMap so windows can glow at night. */
export function getWindowMask(): THREE.CanvasTexture {
  if (!windowMask) {
    windowMask = makeCanvas((ctx, s) => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, s, s);
      const r = windowRect(s);
      ctx.fillStyle = '#fff';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    });
  }
  return windowMask;
}

const wallTextures = new Map<BuildingCategory, THREE.CanvasTexture>();
function getWallTexture(cat: BuildingCategory): THREE.CanvasTexture {
  let t = wallTextures.get(cat);
  if (!t) {
    const st = CATEGORY_STYLE[cat];
    t = makeCanvas((ctx, s) => {
      ctx.fillStyle = st.wall;
      ctx.fillRect(0, 0, s, s);
      const r = windowRect(s);
      ctx.fillStyle = st.window;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; // glint
      ctx.fillRect(r.x, r.y, r.w * 0.35, r.h);
      ctx.fillStyle = 'rgba(0,0,0,0.06)'; // sill shadow
      ctx.fillRect(r.x - 2, r.y + r.h, r.w + 4, 3);
    });
    t.colorSpace = THREE.SRGBColorSpace;
    wallTextures.set(cat, t);
  }
  return t;
}

export interface BuildingMaterialSet {
  roof: THREE.MeshStandardMaterial;
  wall: THREE.MeshStandardMaterial;
}

function makeSet(cat: BuildingCategory, highlight: boolean): BuildingMaterialSet {
  const st = CATEGORY_STYLE[cat];
  const wall = new THREE.MeshStandardMaterial({
    color: '#ffffff', map: getWallTexture(cat), roughness: 0.88, metalness: 0,
    emissive: new THREE.Color('#ffd58a'), emissiveMap: getWindowMask(), emissiveIntensity: 0,
  });
  const roof = new THREE.MeshStandardMaterial({ color: st.roof, roughness: 0.92, metalness: 0 });
  if (highlight) {
    for (const m of [wall, roof]) {
      m.emissive = new THREE.Color('#ff9d2e');
      m.emissiveIntensity = 0.28;
    }
    wall.emissiveMap = null;
  }
  return { roof, wall };
}

const cache = new Map<string, BuildingMaterialSet>();
/** Shared materials: one set per category (+ one highlighted set per category). */
export function getBuildingMaterials(cat: BuildingCategory, highlight = false): BuildingMaterialSet {
  const key = `${cat}:${highlight}`;
  let set = cache.get(key);
  if (!set) {
    set = makeSet(cat, highlight);
    cache.set(key, set);
  }
  return set;
}

/** All non-highlighted wall materials (for night-time window glow later). */
export function allWallMaterials(): THREE.MeshStandardMaterial[] {
  return [...cache.entries()].filter(([k]) => k.endsWith(':false')).map(([, v]) => v.wall);
}
