import { create } from 'zustand';
import { placeById, walkGraph } from '../data/navigation';
import { appNow } from '../services/appClock';
import { areaViewPoints, type ViewPoint } from '../services/cameraViews';
import { routeViewPoints } from '../services/routeView';
import { planTrip, type TripPlan } from '../services/tripPlanner';
import type { LightingPreview } from '../services/solar';
import type { CampusAreaId } from '../types/geography';
import type { LineId } from '../types/transport';

export type Language = 'en' | 'zh';
export type PanelTab = 'buildings' | 'directions' | 'shuttles' | 'about';
/** -1 = walk all the way; k = bus option k of the plan */
export type RouteChoice = number;

/**
 * A request for the camera to fly somewhere; `nonce` makes repeated requests distinct.
 * 'fit' frames a set of points in the part of the screen not covered by panels; with
 * `overview` the camera may also turn to the heading that shows them largest.
 */
export type FlyToRequest =
  | { kind: 'point'; target: ViewPoint; distance: number; nonce: number }
  | { kind: 'fit'; points: ViewPoint[]; overview: boolean; minDistance: number; nonce: number }
  | { kind: 'north'; nonce: number };

interface AppState {
  language: Language;
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  /** a stop marker (see stopMarkers.ts); selecting one clears the building selection and vice versa */
  selectedStopKey: string | null;
  /** a simulated bus (vehicle id, e.g. "L1-SIM-03"); selecting one clears the building and stop selection */
  selectedBusId: string | null;
  /** the camera keeps the selected bus in the middle of the view */
  followBus: boolean;
  /** a line shown on its own on the map; the others are faded */
  highlightedLine: LineId | null;
  panelTab: PanelTab;
  panelOpen: boolean;
  flyTo: FlyToRequest | null;
  /** screen brightness (tone-mapping exposure), 0.5–1.5; never touches the clock */
  brightness: number;
  /** show the lighting of another time of today; buses and timetables keep the real time */
  lightingPreview: LightingPreview | null;
  /** stop the passive animations (clouds, birds, swaying trees, water); buses still move */
  reducedMotion: boolean;
  /** walking and shuttle directions: place ids (see services/places.ts) and the plan between them */
  routeFromId: string | null;
  routeToId: string | null;
  routePlan: TripPlan | null;
  routeChoice: RouteChoice;
  setRouteEnd: (which: 'from' | 'to', placeId: string | null) => void;
  swapRouteEnds: () => void;
  clearRoute: () => void;
  chooseRoute: (choice: RouteChoice) => void;
  /** plan again at the current time (bus options move on with the clock); keeps the camera still */
  refreshRoute: () => void;
  setBrightness: (b: number) => void;
  setLightingPreview: (p: LightingPreview | null) => void;
  setReducedMotion: (r: boolean) => void;
  setLanguage: (l: Language) => void;
  selectBuilding: (id: string | null) => void;
  hoverBuilding: (id: string | null) => void;
  selectStop: (key: string | null) => void;
  selectBus: (id: string | null) => void;
  setFollowBus: (follow: boolean) => void;
  clearSelection: () => void;
  highlightLine: (id: LineId | null) => void;
  setPanelTab: (t: PanelTab) => void;
  setPanelOpen: (open: boolean) => void;
  requestFlyTo: (target: ViewPoint, distance: number) => void;
  requestFit: (points: ViewPoint[], opts?: { overview?: boolean; minDistance?: number }) => void;
  requestArea: (area: CampusAreaId | 'all') => void;
  /** Turn the camera so north is up, keeping the target, distance and tilt. */
  requestNorth: () => void;
}

const initialLanguage: Language =
  typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';

const stored = (key: string): string | null => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
};
const store = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // private mode or storage disabled: the setting lasts for this visit only
  }
};
const initialBrightness = Math.min(1.5, Math.max(0.5, Number(stored('wf-brightness')) || 1));
const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const initialReduced = stored('wf-reduced-motion') === null ? prefersReduced : stored('wf-reduced-motion') === '1';

/** The fastest option; a bus only if it arrives at least a minute before walking would. */
function bestChoice(plan: TripPlan): RouteChoice {
  let best = -1;
  let t = plan.walk ? plan.at + plan.walk.seconds * 1000 : Infinity;
  plan.buses.forEach((b, i) => {
    if (b.arriveAt < t - 60_000) { best = i; t = b.arriveAt; }
  });
  return best;
}

function plan(fromId: string | null, toId: string | null): TripPlan | null {
  const from = fromId ? placeById.get(fromId) : undefined;
  const to = toId ? placeById.get(toId) : undefined;
  return from && to && from.id !== to.id ? planTrip(walkGraph, from, to, appNow()) : null;
}

let nonce = 0;
export const useAppStore = create<AppState>((set, get) => ({
  brightness: initialBrightness,
  lightingPreview: null,
  reducedMotion: initialReduced,
  setBrightness: (brightness) => {
    const b = Math.min(1.5, Math.max(0.5, brightness));
    store('wf-brightness', String(b));
    set({ brightness: b });
  },
  setLightingPreview: (lightingPreview) => set({ lightingPreview }),
  setReducedMotion: (reducedMotion) => {
    store('wf-reduced-motion', reducedMotion ? '1' : '0');
    set({ reducedMotion });
  },
  routeFromId: null,
  routeToId: null,
  routePlan: null,
  routeChoice: -1,
  setRouteEnd: (which, placeId) => {
    const { routeFromId, routeToId } = get();
    const fromId = which === 'from' ? placeId : routeFromId;
    const toId = which === 'to' ? placeId : routeToId;
    const p = plan(fromId, toId);
    const routeChoice = p ? bestChoice(p) : -1;
    // the route takes over the map: close any card and stop following a bus
    set({ routeFromId: fromId, routeToId: toId, routePlan: p, routeChoice, selectedBuildingId: null, selectedStopKey: null, selectedBusId: null, followBus: false });
    if (p) get().requestFit(routeViewPoints(p, routeChoice), { minDistance: 90 });
  },
  swapRouteEnds: () => {
    const { routeFromId, routeToId } = get();
    const p = plan(routeToId, routeFromId);
    const routeChoice = p ? bestChoice(p) : -1;
    set({ routeFromId: routeToId, routeToId: routeFromId, routePlan: p, routeChoice, followBus: false });
    if (p) get().requestFit(routeViewPoints(p, routeChoice), { minDistance: 90 });
  },
  clearRoute: () => set({ routeFromId: null, routeToId: null, routePlan: null, routeChoice: -1 }),
  chooseRoute: (routeChoice) => {
    const p = get().routePlan;
    set({ routeChoice, followBus: false });
    if (p) get().requestFit(routeViewPoints(p, routeChoice), { minDistance: 90 });
  },
  refreshRoute: () => {
    const { routeFromId, routeToId, routePlan: old, routeChoice } = get();
    const p = plan(routeFromId, routeToId);
    if (!p) return set({ routePlan: null, routeChoice: -1 });
    // keep the chosen line if it still has an option; otherwise the fastest
    const line = old && routeChoice >= 0 ? old.buses[routeChoice]?.lineId : undefined;
    const keep = line ? p.buses.findIndex((b) => b.lineId === line) : -1;
    set({ routePlan: p, routeChoice: line ? (keep >= 0 ? keep : bestChoice(p)) : routeChoice === -1 && old ? -1 : bestChoice(p) });
  },
  language: initialLanguage,
  selectedBuildingId: null,
  hoveredBuildingId: null,
  selectedStopKey: null,
  selectedBusId: null,
  followBus: false,
  highlightedLine: null,
  panelTab: 'buildings',
  // open beside the map on laptops and landscape tablets; closed where it would cover the map
  panelOpen: typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth > window.innerHeight : true,
  flyTo: null,
  setLanguage: (language) => set({ language }),
  selectBuilding: (selectedBuildingId) =>
    set(selectedBuildingId ? { selectedBuildingId, selectedStopKey: null, selectedBusId: null, followBus: false } : { selectedBuildingId }),
  hoverBuilding: (hoveredBuildingId) => set({ hoveredBuildingId }),
  selectStop: (selectedStopKey) =>
    set(selectedStopKey ? { selectedStopKey, selectedBuildingId: null, selectedBusId: null, followBus: false } : { selectedStopKey }),
  selectBus: (selectedBusId) =>
    set(selectedBusId ? { selectedBusId, selectedBuildingId: null, selectedStopKey: null, followBus: false } : { selectedBusId, followBus: false }),
  setFollowBus: (followBus) => set({ followBus }),
  clearSelection: () => set({ selectedBuildingId: null, selectedStopKey: null, selectedBusId: null, followBus: false }),
  highlightLine: (highlightedLine) => set({ highlightedLine }),
  setPanelTab: (panelTab) => set({ panelTab, panelOpen: true }),
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  requestFlyTo: (target, distance) => set({ flyTo: { kind: 'point', target, distance, nonce: ++nonce } }),
  requestFit: (points, opts = {}) =>
    set({ flyTo: { kind: 'fit', points, overview: opts.overview ?? false, minDistance: opts.minDistance ?? 60, nonce: ++nonce } }),
  requestArea: (area) =>
    set({ flyTo: { kind: 'fit', points: areaViewPoints(area), overview: area === 'all', minDistance: 150, nonce: ++nonce } }),
  requestNorth: () => set({ flyTo: { kind: 'north', nonce: ++nonce } }),
}));
