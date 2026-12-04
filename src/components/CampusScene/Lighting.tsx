import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

/** Sun offset from the point the camera looks at (from the south-west, high afternoon sun). */
const SUN_OFFSET = new THREE.Vector3(-520, 900, 560);

/**
 * Static daytime lighting for Milestone 2. The shadow frustum follows the camera target and
 * shrinks when zoomed in, so a single shadow map stays sharp at every zoom level.
 * (Milestone 5 replaces the fixed sun with the real solar position.)
 */
export function Lighting({ shadowMapSize = 2048 }: { shadowMapSize?: number }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3 } | null;
  const lastSize = useRef(0);

  useFrame(({ camera }) => {
    const l = sun.current;
    if (!l) return;
    const target = controls?.target ?? new THREE.Vector3();
    l.target.position.copy(target);
    l.position.copy(target).add(SUN_OFFSET);
    l.target.updateMatrixWorld();
    const dist = camera.position.distanceTo(target);
    const size = Math.round(THREE.MathUtils.clamp(dist * 0.8, 160, 1250) / 20) * 20;
    if (size !== lastSize.current) {
      const cam = l.shadow.camera;
      cam.left = -size; cam.right = size; cam.top = size; cam.bottom = -size;
      cam.updateProjectionMatrix();
      lastSize.current = size;
    }
  });

  return (
    <>
      <hemisphereLight args={['#e3f2ff', '#9cbf83', 1.25]} />
      <ambientLight intensity={0.18} />
      <directionalLight
        ref={sun}
        intensity={2.4}
        color="#fff3e0"
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-near={50}
        shadow-camera-far={3000}
        shadow-bias={-0.0005}
        shadow-normalBias={0.5}
      />
    </>
  );
}
