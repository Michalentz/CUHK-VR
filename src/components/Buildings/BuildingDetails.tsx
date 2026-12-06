import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { campusBuildings, terrain } from '../../data/campus';
import { placeRoofUnits } from '../../services/scenery';
import { buildParapet, buildSkirts } from '../../utils/outline';
import { tintOf } from './buildingGeometry';
import { CATEGORY_STYLE } from './buildingMaterials';

const topOf = (b: (typeof campusBuildings)[number]) => terrain.heightAt(b.centroid[0], b.centroid[1]) + b.heightM;

/** Low walls round every flat roof (one merged mesh, coloured like each building's walls). */
function useParapets() {
  return useMemo(() => {
    const out = { pos: [] as number[], nor: [] as number[], idx: [] as number[] };
    const col: number[] = [];
    const c = new THREE.Color();
    for (const b of campusBuildings) {
      const before = out.pos.length;
      const y = topOf(b);
      buildParapet(out, b.footprint, true, y);
      for (const hole of b.holes) buildParapet(out, hole, false, y);
      const [r, g, bl] = tintOf(b.osmId);
      c.set(CATEGORY_STYLE[b.category].wall);
      for (let i = before; i < out.pos.length; i += 3) col.push(c.r * r * 0.97, c.g * g * 0.97, c.b * bl * 0.97);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(out.idx);
    geo.computeBoundingSphere();
    return geo;
  }, []);
}

/** Soft dark band on the ground round each building, so they sit on the ground. */
function useSkirts() {
  return useMemo(() => {
    const rings = campusBuildings.flatMap((b) => [
      { ring: b.footprint, outward: true },
      ...b.holes.map((h) => ({ ring: h, outward: false })),
    ]);
    const { positions, alpha, indices } = buildSkirts(rings, 4.5, terrain.heightAt, 0.45, 0.3);
    const colour = new Float32Array(alpha.length * 4);
    alpha.forEach((a, i) => colour.set([0.05, 0.07, 0.1, a], i * 4));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colour, 4));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.computeBoundingSphere();
    return geo;
  }, []);
}

const unitGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);

/** Parapets, contact shading and rooftop plant. Decorative: none of it is pickable. */
export function BuildingDetails() {
  const parapets = useParapets();
  const skirts = useSkirts();
  const units = useMemo(() => placeRoofUnits(campusBuildings), []);
  const unitsRef = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(
    () => ({
      parapet: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
      skirt: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
      unit: new THREE.MeshStandardMaterial({ color: '#e3e6e8', roughness: 0.6, metalness: 0.15 }),
    }),
    [],
  );

  useLayoutEffect(() => {
    const mesh = unitsRef.current;
    if (!mesh) return;
    const top = new Map(campusBuildings.map((b) => [b.id, topOf(b)]));
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    units.forEach((u, i) => {
      o.position.set(u.x, (top.get(u.buildingId) ?? 0) - 0.05, u.z);
      o.rotation.set(0, u.yaw, 0);
      o.scale.set(u.w, u.h, u.d);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(i % 3 === 0 ? '#b9bfc6' : '#eef0f1'));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [units]);

  return (
    <group name="building-details">
      <mesh geometry={parapets} material={mats.parapet} castShadow receiveShadow />
      <mesh geometry={skirts} material={mats.skirt} renderOrder={1} />
      <instancedMesh ref={unitsRef} args={[unitGeo, mats.unit, units.length]} castShadow receiveShadow />
    </group>
  );
}
