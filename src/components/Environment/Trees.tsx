import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CONFIG } from '../../config';
import { terrain } from '../../data/campus';
import { geography } from '../../data/geography';
import { scatterTrees } from '../../services/scenery';

const GREENS = ['#6fb35a', '#7cbf5f', '#5fa55a', '#8cc66a', '#69ad63'].map((c) => new THREE.Color(c));
const trunkGeo = new THREE.CylinderGeometry(0.28, 0.4, 2.6, 6).translate(0, 1.3, 0);
const roundGeo = new THREE.IcosahedronGeometry(2.7, 0).translate(0, 4.4, 0);
const coneGeo = new THREE.ConeGeometry(2.3, 6.2, 7).translate(0, 5.2, 0);
const trunkMat = new THREE.MeshStandardMaterial({ color: '#9a7356', roughness: 1 });
const leafMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true });

/** Low-poly instanced trees: one draw call per shape regardless of tree count. */
export function Trees() {
  const trees = useMemo(() => scatterTrees(geography, CONFIG.treeCount), []);
  const round = useMemo(() => trees.filter((t) => t.kind === 0), [trees]);
  const cone = useMemo(() => trees.filter((t) => t.kind === 1), [trees]);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const roundRef = useRef<THREE.InstancedMesh>(null);
  const coneRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const e = new THREE.Euler();
    const place = (mesh: THREE.InstancedMesh | null, list: typeof trees, colour: boolean) => {
      if (!mesh) return;
      list.forEach((t, i) => {
        p.set(t.x, terrain.heightAt(t.x, t.z) - 0.2, t.z);
        q.setFromEuler(e.set(0, t.tint * Math.PI * 2, 0));
        s.setScalar(t.scale);
        mesh.setMatrixAt(i, m.compose(p, q, s));
        if (colour) mesh.setColorAt(i, GREENS[Math.floor(t.tint * GREENS.length) % GREENS.length]);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    };
    place(trunkRef.current, trees, false);
    place(roundRef.current, round, true);
    place(coneRef.current, cone, true);
  }, [trees, round, cone]);

  return (
    <group name="trees">
      <instancedMesh ref={trunkRef} args={[trunkGeo, trunkMat, trees.length]} castShadow />
      <instancedMesh ref={roundRef} args={[roundGeo, leafMat, round.length]} castShadow receiveShadow />
      <instancedMesh ref={coneRef} args={[coneGeo, leafMat, cone.length]} castShadow receiveShadow />
    </group>
  );
}
