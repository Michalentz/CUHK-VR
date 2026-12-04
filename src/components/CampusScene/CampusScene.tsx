import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useState, type ReactNode } from 'react';
import { CONFIG } from '../../config';
import { useAppStore } from '../../state/useAppStore';
import { BuildingLabels } from '../Buildings/BuildingLabels';
import { Buildings } from '../Buildings/Buildings';
import { Trees } from '../Environment/Trees';
import { RouteLines } from '../Transport/RouteLines';
import { StopMarkers } from '../Transport/StopMarkers';
import { CameraRig } from './CameraRig';
import { Ground } from './Ground';
import { Lighting } from './Lighting';

const SKY = '#cfe6f5';
const isSmallScreen = typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 700;

/**
 * Mounts its children after the first frame. drei <Html> elements mounted in the same commit as
 * the canvas can lose their content when the event layer connects (the first one stayed empty),
 * so the DOM-overlay layers wait one frame.
 */
function AfterFirstFrame({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useFrame(() => {
    if (!ready) setReady(true);
  });
  return ready ? children : null;
}

export function CampusScene() {
  const [dpr, setDpr] = useState(isSmallScreen ? 1.25 : 1.6);
  const clearSelection = useAppStore((s) => s.clearSelection);
  const down = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      className="absolute inset-0 touch-none"
      onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; }}
    >
      <Canvas
        shadows
        dpr={dpr}
        camera={{ fov: CONFIG.camera.fov, near: 2, far: 9000, position: [400, 1600, 1200] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={(e) => {
          const d = down.current;
          if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) clearSelection();
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(isSmallScreen ? 1.25 : 1.6)} />
        <color attach="background" args={[SKY]} />
        <fog attach="fog" args={[SKY, 2200, 5200]} />
        <Lighting shadowMapSize={isSmallScreen ? 1024 : 2048} />
        <Ground />
        <Buildings />
        <Trees />
        <RouteLines />
        <AfterFirstFrame>
          <StopMarkers />
          <BuildingLabels />
        </AfterFirstFrame>
        <CameraRig />
      </Canvas>
    </div>
  );
}
