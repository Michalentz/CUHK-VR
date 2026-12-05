import * as THREE from 'three';

/** Where each simulated bus was drawn in the last frame (read by the camera to follow a bus). */
export const busTracker = { poses: new Map<string, THREE.Vector3>() };
