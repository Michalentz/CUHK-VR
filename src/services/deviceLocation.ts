import { terrain } from '../data/campus';
import { useAppStore } from '../state/useAppStore';
import type { ViewPoint } from './cameraViews';
import { fixFrom, headingFromOrientation, parseDemoLocation } from './myLocation';

/**
 * The browser side of "my location": the W3C Geolocation API for the position and the
 * DeviceOrientation API for the compass. Both start only when the visitor asks (a tap), and the
 * readings go to the app's store and nowhere else (D30).
 */

let watchId: number | null = null;
let stopCompass: (() => void) | null = null;
let demo = false;

const screenAngle = () => (typeof screen !== 'undefined' && screen.orientation ? screen.orientation.angle : 0) || 0;

/** Fly the camera to "my location" and keep it there. */
export function showMe() {
  const s = useAppStore.getState();
  const fix = s.myFix;
  if (!fix) return;
  const [x, z] = fix.xz;
  const r = Math.max(60, Math.min(250, fix.accuracyM * 2));
  const pts: ViewPoint[] = [[x - r, terrain.heightAt(x - r, z), z], [x + r, terrain.heightAt(x + r, z), z], [x, terrain.heightAt(x, z - r), z - r], [x, terrain.heightAt(x, z + r), z + r]];
  s.requestFit(pts, { minDistance: 160 });
  s.setFollowMe(true);
}

function listenCompass() {
  let last = -999;
  let lastAt = 0;
  const onOrientation = (e: DeviceOrientationEvent) => {
    const h = headingFromOrientation(e as DeviceOrientationEvent & { webkitCompassHeading?: number }, screenAngle());
    if (h === null) return;
    const now = performance.now();
    const turned = Math.abs(((h - last + 540) % 360) - 180);
    if (turned < 2 || now - lastAt < 100) return;
    last = h;
    lastAt = now;
    useAppStore.getState().setMyHeading(h);
  };
  const event = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  window.addEventListener(event, onOrientation as EventListener);
  stopCompass = () => window.removeEventListener(event, onOrientation as EventListener);
}

/** iOS asks for permission to read the compass; it must be asked during a tap. */
function startCompass() {
  if (stopCompass || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
  const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
  if (typeof DOE.requestPermission === 'function') {
    DOE.requestPermission().then((r) => { if (r === 'granted') listenCompass(); }).catch(() => undefined);
  } else listenCompass();
}

/** Start watching the position (call from a tap). */
export function startLocating() {
  const s = useAppStore.getState();
  if (demo) return showMe();
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return s.setMyStatus('unavailable');
  if (!window.isSecureContext) return s.setMyStatus('insecure');
  startCompass();
  if (watchId !== null) return showMe();
  s.setMyStatus('locating');
  s.setFollowMe(true);
  let first = true;
  watchId = navigator.geolocation.watchPosition(
    (pos) => {
      const st = useAppStore.getState();
      st.setMyFix(fixFrom(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, pos.timestamp));
      if (first) {
        first = false;
        // a route waiting for the position frames itself; otherwise show where we are
        if (!st.routePlan) showMe();
      }
    },
    (err) => {
      const st = useAppStore.getState();
      // keep the last position on a passing timeout; give up on a refusal
      if (err.code === err.PERMISSION_DENIED) {
        stopLocating();
        st.setMyStatus('denied');
      } else if (!st.myFix) st.setMyStatus('error');
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 },
  );
}

/** Stop watching and forget the position. */
export function stopLocating() {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  watchId = null;
  stopCompass?.();
  stopCompass = null;
  demo = false;
  const s = useAppStore.getState();
  s.setMyFix(null);
  s.setMyHeading(null);
  s.setFollowMe(false);
  s.setMyStatus('off');
  if (s.routeFromId === 'me') s.setRouteEnd('from', null);
  if (s.routeToId === 'me') s.setRouteEnd('to', null);
}

/** ?loc=LAT,LON: a fixed "my location" for demonstrations (labelled in the app). */
export function initDemoLocation() {
  const p = typeof location !== 'undefined' ? parseDemoLocation(location.search) : null;
  if (!p) return;
  demo = true;
  useAppStore.getState().setMyFix(fixFrom(p.lat, p.lon, 10, Date.now(), true));
}
