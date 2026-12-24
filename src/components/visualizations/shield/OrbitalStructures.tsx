import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createAmbientParticleField } from '../shared/threeProcedural';

const PARTICLE_COUNT = 56;

export function OrbitalStructures() {
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const innerRingRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  const { outerRingGeo, innerRingGeo, ringMat, innerRingMat, particleGeo, particleMat } =
    useMemo(() => {
      const outerGeo = new THREE.TorusGeometry(2.15, 0.011, 8, 96);
      const innerGeo = new THREE.TorusGeometry(1.94, 0.008, 8, 84);

      const outerMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#22D3EE'),
        emissive: new THREE.Color('#00E599'),
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: 0.72,
      });

      const innerMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#6ee7b7'),
        emissive: new THREE.Color('#22D3EE'),
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.3,
        transparent: true,
        opacity: 0.5,
      });

      const particles = createAmbientParticleField(
        PARTICLE_COUNT,
        1.85,
        1.15,
        0.14,
        0.036
      );

      return {
        outerRingGeo: outerGeo,
        innerRingGeo: innerGeo,
        ringMat: outerMat,
        innerRingMat: innerMat,
        particleGeo: particles.geometry,
        particleMat: particles.material,
      };
    }, []);

  useEffect(() => {
    return () => {
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      ringMat.dispose();
      innerRingMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [outerRingGeo, innerRingGeo, ringMat, innerRingMat, particleGeo, particleMat]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.16;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.11;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.06;
    }
  });

  return (
    <group>
      {/* Primary Tilted Orbital Ring matching Stitch artwork angle */}
      <mesh
        ref={outerRingRef}
        geometry={outerRingGeo}
        material={ringMat}
        rotation={[1.18, 0.22, -0.35]}
      />

      {/* Counter-tilted Inner Orbital Ring */}
      <mesh
        ref={innerRingRef}
        geometry={innerRingGeo}
        material={innerRingMat}
        rotation={[1.28, -0.18, 0.42]}
      />

      {/* Sparse Ambient Micro-Particles */}
      <points ref={particlesRef} geometry={particleGeo} material={particleMat} />
    </group>
  );
}
