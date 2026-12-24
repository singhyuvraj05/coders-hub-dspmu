import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createShieldGeometrySet } from './shieldGeometry';
import { createShieldMaterialSet } from './shieldMaterials';
import type { SpatialPointerOffset } from '../shared/useSpatialPointer';

// Heroic 3/4 sculptural angle matching shield-framebreaker.jpg
const REST_ROTATION_X = 0.08;
const REST_ROTATION_Y = -0.26;
const REST_ROTATION_Z = 0.02;

interface ShieldMeshAssemblyProps {
  pointerRef: MutableRefObject<SpatialPointerOffset>;
}

export function ShieldMeshAssembly({ pointerRef }: ShieldMeshAssemblyProps) {
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const clockRef = useRef(0);

  const { geometries, materials } = useMemo(() => {
    return {
      geometries: createShieldGeometrySet(),
      materials: createShieldMaterialSet(),
    };
  }, []);

  useEffect(() => {
    return () => {
      geometries.dispose();
      materials.dispose();
    };
  }, [geometries, materials]);

  useFrame((_, rawDelta) => {
    const group = rootGroupRef.current;
    if (!group) return;

    const delta = Math.min(rawDelta, 0.05);
    clockRef.current += delta;

    // Gentle vertical idle float & slow subtle yaw sway
    const idleFloatY = Math.sin(clockRef.current * 1.15) * 0.045;
    const idleYaw = Math.sin(clockRef.current * 0.55) * 0.05;
    const idlePitch = Math.cos(clockRef.current * 0.7) * 0.02;

    const { x: ptrX, y: ptrY, isInteracting } = pointerRef.current;
    const maxTiltX = 0.22;
    const maxTiltY = 0.34;

    const targetRotX =
      REST_ROTATION_X + idlePitch - (isInteracting ? ptrY * maxTiltX : 0);
    const targetRotY =
      REST_ROTATION_Y + idleYaw + (isInteracting ? ptrX * maxTiltY : 0);
    const targetRotZ = REST_ROTATION_Z + (isInteracting ? -ptrX * 0.04 : 0);

    const damp = 1 - Math.exp(-5.2 * delta);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, damp);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, damp);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, damp);
    group.position.y = THREE.MathUtils.lerp(group.position.y, idleFloatY, damp);
  });

  return (
    <group
      ref={rootGroupRef}
      rotation={[REST_ROTATION_X, REST_ROTATION_Y, REST_ROTATION_Z]}
    >
      {/* Dark Brushed Titanium Monolith Backplate */}
      <mesh geometry={geometries.backingPlate} material={materials.backingPlate} />

      {/* Stepped Inner Recessed Shield Plane */}
      <mesh geometry={geometries.recessedFace} material={materials.recessedFace} />

      {/* Illuminated Bi-Color Inner Seam Channels (Emerald Left/Crown + Cyan Right) */}
      <mesh geometry={geometries.emeraldChannel} material={materials.emeraldNeon} />
      <mesh geometry={geometries.cyanChannel} material={materials.cyanNeon} />

      {/* Interrupted Shield Perimeter Rails (Top Arch & Lower U-Rail) */}
      <mesh geometry={geometries.perimeterRails} material={materials.perimeterRail} />

      {/* Official Extruded Metallic CODER'S / HUB / DSPMU Wordmark */}
      <mesh geometry={geometries.lettering} material={materials.lettering} />
    </group>
  );
}
