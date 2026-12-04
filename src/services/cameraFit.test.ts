import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CONFIG } from '../config';
import { bestOverview, fovFor, frameView, type Insets, type Viewport } from './cameraFit';
import { areaViewPoints } from './cameraViews';

const DIR = new THREE.Vector3(0.22, 0.78, 0.59).normalize();
const campus = areaViewPoints('all').map((p) => new THREE.Vector3(...p));

function cameraFor(vp: Viewport) {
  const c = new THREE.PerspectiveCamera(fovFor(vp, CONFIG.camera.fov, CONFIG.camera.minHorizontalFov), vp.width / vp.height, 2, 9000);
  c.updateProjectionMatrix();
  return c;
}

/** Screen positions of the points for a camera placed as the frame says. */
function project(camera: THREE.PerspectiveCamera, target: THREE.Vector3, dir: THREE.Vector3, distance: number, vp: Viewport) {
  const c = camera.clone();
  c.position.copy(target).addScaledVector(dir, distance);
  c.lookAt(target);
  c.updateMatrixWorld(true);
  return campus.map((p) => {
    const v = p.clone().project(c);
    return [((v.x + 1) / 2) * vp.width, ((1 - v.y) / 2) * vp.height];
  });
}

describe('camera framing', () => {
  it('frames a small place close up even when a tall card leaves only a strip of map at the top (phone)', () => {
    const phone: Viewport = { width: 390, height: 844 };
    const strip: Insets = { top: 108, right: 0, bottom: 544, left: 0 }; // free area: y 108-300
    const camera = cameraFor(phone);
    const square = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dz]) => new THREE.Vector3(380 + dx * 70, 40, -150 + dz * 70));
    const f = frameView({ camera, points: square, dir: DIR, viewport: phone, insets: strip, minDistance: 120 });
    expect(f.distance).toBeLessThan(1200);
    const c = camera.clone();
    c.position.copy(f.target).addScaledVector(DIR, f.distance);
    c.lookAt(f.target);
    c.updateMatrixWorld(true);
    for (const p of square) {
      const v = p.clone().project(c);
      const y = ((1 - v.y) / 2) * phone.height;
      expect(y).toBeGreaterThanOrEqual(strip.top);
      expect(y).toBeLessThanOrEqual(phone.height - strip.bottom);
    }
  });

  const laptop: Viewport = { width: 1440, height: 900 };
  const panels: Insets = { top: 110, right: 0, bottom: 8, left: 356 };

  it('keeps the whole campus inside the part of the screen not covered by panels', () => {
    const camera = cameraFor(laptop);
    const f = frameView({ camera, points: campus, dir: DIR, viewport: laptop, insets: panels });
    for (const [x, y] of project(camera, f.target, DIR, f.distance, laptop)) {
      expect(x).toBeGreaterThanOrEqual(panels.left);
      expect(x).toBeLessThanOrEqual(laptop.width - panels.right);
      expect(y).toBeGreaterThanOrEqual(panels.top);
      expect(y).toBeLessThanOrEqual(laptop.height - panels.bottom);
    }
  });

  it('backs further away when panels cover more of the screen', () => {
    const camera = cameraFor(laptop);
    const open = frameView({ camera, points: campus, dir: DIR, viewport: laptop });
    const covered = frameView({ camera, points: campus, dir: DIR, viewport: laptop, insets: panels });
    expect(covered.distance).toBeGreaterThan(open.distance);
  });

  it('turns the overview on a portrait phone when that shows the campus larger', () => {
    const phone: Viewport = { width: 390, height: 844 };
    const camera = cameraFor(phone);
    const straight = frameView({ camera, points: campus, dir: DIR, viewport: phone });
    const best = bestOverview({ camera, points: campus, baseDir: DIR, viewport: phone });
    expect(best.distance).toBeLessThan(straight.distance);
    expect(best.rotation).not.toBe(0);
    expect(best.distance).toBeLessThan(CONFIG.camera.maxDistance);
  });

  it('widens the field of view only on narrow portrait screens', () => {
    expect(fovFor({ width: 1440, height: 900 }, 38, 34)).toBe(38);
    const phone = fovFor({ width: 390, height: 844 }, 38, 34);
    expect(phone).toBeGreaterThan(38);
    // horizontal view on the phone is the configured minimum
    const h = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(phone / 2)) * (390 / 844));
    expect(THREE.MathUtils.radToDeg(h)).toBeCloseTo(34);
  });

  it('keeps the familiar heading on a landscape laptop screen', () => {
    const camera = cameraFor(laptop);
    expect(bestOverview({ camera, points: campus, baseDir: DIR, viewport: laptop, insets: panels }).rotation).toBe(0);
  });
});
