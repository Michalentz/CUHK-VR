import { create } from 'zustand';
import { areaViewPoints, type ViewPoint } from '../services/cameraViews';
import type { CampusAreaId } from '../types/geography';
import type { LineId } from '../types/transport';

export type Language = 'en' | 'zh';
export type PanelTab = 'buildings' | 'shuttles' | 'about';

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

let nonce = 0;
export const useAppStore = create<AppState>((set) => ({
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
