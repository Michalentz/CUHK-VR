import { useAppStore } from '../state/useAppStore';
import { startLocating, stopDemoWalk } from './deviceLocation';
import { MY_LOCATION_ID } from './myLocation';

/**
 * Turn-by-turn navigation (owner, Prompt 14, D34), like a phone's map app: "Start" follows the
 * device's position, heading-up, and re-plans as you go. When the chosen start is somewhere else,
 * the guidance still starts from where you are (the chosen start comes back on Exit). Without a
 * position (refused, unavailable, or not on https) it becomes a step-by-step preview.
 */

/** where the camera looks in navigation: the bearing of the route ahead (degrees from north) */
export const navCamera = { bearing: null as number | null };

let originalFrom: string | null | undefined;

export const canLocate = () =>
  typeof navigator !== 'undefined' && 'geolocation' in navigator && typeof window !== 'undefined' && window.isSecureContext;

export function startNavigation() {
  const s = useAppStore.getState();
  if (!s.routeToId) return;
  const live = Boolean(s.myFix) || (canLocate() && s.myStatus !== 'denied');
  originalFrom = undefined;
  if (live && s.routeFromId !== MY_LOCATION_ID) {
    originalFrom = s.routeFromId;
    s.setRouteEnd('from', MY_LOCATION_ID);
  }
  if (live && !s.myFix) startLocating();
  s.clearSelection();
  s.setNav({ navActive: true, navStep: 0 });
  s.setPanelOpen(false);
  navCamera.bearing = null;
  if (live) s.setFollowMe(true);
}

/** The position did not come: go back to the chosen start and show the preview instead. */
export function fallBackToPreview() {
  const s = useAppStore.getState();
  if (originalFrom !== undefined) s.setRouteEnd('from', originalFrom);
  else if (s.routeFromId === MY_LOCATION_ID) s.setRouteEnd('from', null);
  originalFrom = undefined;
  s.setNav({ navStep: 0 });
}

export function stopNavigation() {
  const s = useAppStore.getState();
  stopDemoWalk();
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  s.setNav({ navActive: false, navStep: 0 });
  if (originalFrom !== undefined) s.setRouteEnd('from', originalFrom);
  originalFrom = undefined;
  navCamera.bearing = null;
  s.setFollowMe(false);
  if (typeof window !== 'undefined' && window.innerWidth >= 768) s.setPanelOpen(true);
}
