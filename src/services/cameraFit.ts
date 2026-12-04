import * as THREE from 'three';

/** Screen space (CSS px) covered by interface panels, which the 3D view should not rely on. */
export interface Insets { top: number; right: number; bottom: number; left: number }
export interface Viewport { width: number; height: number }

export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

const scratch = new THREE.PerspectiveCamera();
const v = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

function place(cam: THREE.PerspectiveCamera, target: THREE.Vector3, dir: THREE.Vector3, distance: number) {
  cam.position.copy(target).addScaledVector(dir, distance);
  cam.up.copy(UP);
  cam.lookAt(target);
  cam.updateMatrixWorld(true);
}

/** Screen position (CSS px) of a world point, or null when it is behind the camera. */
function toScreen(cam: THREE.PerspectiveCamera, p: THREE.Vector3, vp: Viewport): [number, number] | null {
  v.copy(p).applyMatrix4(cam.matrixWorldInverse);
  if (v.z > -cam.near) return null;
  v.applyMatrix4(cam.projectionMatrix);
  return [((v.x + 1) / 2) * vp.width, ((1 - v.y) / 2) * vp.height];
}

function screenBox(cam: THREE.PerspectiveCamera, points: THREE.Vector3[], vp: Viewport) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of points) {
    const s = toScreen(cam, p, vp);
    if (!s) return null;
    x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]);
    y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
  }
  return { x0, y0, x1, y1 };
}

function fits(cam: THREE.PerspectiveCamera, points: THREE.Vector3[], vp: Viewport, ins: Insets, pad: number) {
  const b = screenBox(cam, points, vp);
  return !!b && b.x0 >= ins.left + pad && b.x1 <= vp.width - ins.right - pad && b.y0 >= ins.top + pad && b.y1 <= vp.height - ins.bottom - pad;
}

/** Where a screen position (CSS px) meets the horizontal plane y = planeY. */
function screenToPlane(cam: THREE.PerspectiveCamera, sx: number, sy: number, vp: Viewport, planeY: number, out: THREE.Vector3) {
  out.set((sx / vp.width) * 2 - 1, 1 - (sy / vp.height) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
  const t = (planeY - cam.position.y) / out.y;
  return out.multiplyScalar(t).add(cam.position);
}

export interface FrameOptions {
  /** Camera whose projection (field of view, aspect, view offset) is used. Not modified. */
  camera: THREE.PerspectiveCamera;
  /** Points that must all be visible. */
  points: THREE.Vector3[];
  /** Unit vector from the target towards the camera. */
  dir: THREE.Vector3;
  viewport: Viewport;
  insets?: Insets;
  /** Gap kept between the points and the panels (px). */
  pad?: number;
  minDistance?: number;
  maxDistance?: number;
}

export interface Frame { target: THREE.Vector3; distance: number }

/**
 * Frames a set of points: finds the closest camera distance along `dir` at which all of them
 * project inside the part of the screen not covered by panels, with the target shifted so the
 * points sit in the middle of that free area. The shift is worked out afresh at every distance
 * tried, so the search also works when the free area is far from the screen centre (a phone
 * with a tall card at the bottom). Pure maths: works without WebGL.
 */
export function frameView({ camera, points, dir, viewport: vp, insets = NO_INSETS, pad = 16, minDistance = 40, maxDistance = 4000 }: FrameOptions): Frame {
  scratch.copy(camera);
  const centre = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
  const freeX = (insets.left + vp.width - insets.right) / 2;
  const freeY = (insets.top + vp.height - insets.bottom) / 2;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();

  /** Target that puts the points' screen box in the middle of the free area at this distance. */
  const centredAt = (distance: number) => {
    const target = centre.clone();
    // translating the camera parallel to the ground shifts ground points exactly; a second step
    // corrects for points above the ground (roofs)
    for (let k = 0; k < 2; k++) {
      place(scratch, target, dir, distance);
      const box = screenBox(scratch, points, vp);
      if (!box) break;
      const from = screenToPlane(scratch, (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, vp, target.y, a);
      const to = screenToPlane(scratch, freeX, freeY, vp, target.y, b);
      if (!Number.isFinite(from.x + to.x + from.z + to.z)) break;
      target.x += from.x - to.x;
      target.z += from.z - to.z;
    }
    place(scratch, target, dir, distance);
    return target;
  };
  const fitsAt = (distance: number) => {
    centredAt(distance);
    return fits(scratch, points, vp, insets, pad);
  };

  // closest distance that still fits (with re-centring, fitting only gets easier further away)
  let lo = minDistance;
  let hi = maxDistance;
  if (fitsAt(lo)) hi = lo;
  else if (fitsAt(hi)) {
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (fitsAt(mid)) hi = mid;
      else lo = mid;
    }
  }
  return { target: centredAt(hi), distance: hi };
}

/**
 * Vertical field of view for a viewport: the configured one, widened on narrow portrait
 * screens so the horizontal view never drops below `minHorizontalDeg` (otherwise a phone
 * would need to back far away to show the campus side to side).
 */
export function fovFor(vp: Viewport, baseDeg: number, minHorizontalDeg: number) {
  const aspect = vp.width / vp.height;
  const needed = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(minHorizontalDeg / 2)) / aspect));
  return Math.max(baseDeg, needed);
}

/** Rotates a direction about the vertical axis. */
export function rotateAboutY(dir: THREE.Vector3, degrees: number) {
  return dir.clone().applyAxisAngle(UP, THREE.MathUtils.degToRad(degrees));
}

/**
 * Picks the heading that shows the points largest. On a portrait screen the campus (wider
 * east–west than north–south) fits better when viewed from the east or west, so the overview
 * may turn; a penalty keeps the usual heading unless turning clearly helps. Landscape
 * screens always keep the usual heading.
 */
export function bestOverview(opts: Omit<FrameOptions, 'dir'> & { baseDir: THREE.Vector3; rotations?: number[] }): Frame & { dir: THREE.Vector3; rotation: number } {
  // turning only helps where the free screen area is taller than it is wide
  const ins = opts.insets ?? NO_INSETS;
  const freeW = opts.viewport.width - ins.left - ins.right;
  const freeH = opts.viewport.height - ins.top - ins.bottom;
  const rotations = opts.rotations ?? (freeW >= freeH ? [0] : [0, -30, 30, -60, 60, -90, 90]);
  let best: (Frame & { dir: THREE.Vector3; rotation: number; score: number }) | null = null;
  for (const r of rotations) {
    const dir = rotateAboutY(opts.baseDir, r);
    const f = frameView({ ...opts, dir });
    const score = f.distance * (1 + (0.25 * Math.abs(r)) / 90);
    if (!best || score < best.score) best = { ...f, dir, rotation: r, score };
  }
  const { score: _score, ...result } = best!;
  return result;
}
