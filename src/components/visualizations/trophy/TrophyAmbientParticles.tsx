import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createTrophyParticleShaderConfig } from './trophyShaders';

interface TrophyAmbientParticlesProps {
  /** Shared smoothed pointer offset (-1..+1) from TrophyLayeredAssembly */
  pointerOffsetRef: MutableRefObject<{ x: number; y: number }>;
  timeRef: MutableRefObject<number>;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 73.9) * 43758.5453123;
  return x - Math.floor(x);
}

function buildParticleGeometry(
  count: number,
  seedStart: number,
  zMin: number,
  zMax: number,
  scaleRange: [number, number]
): THREE.BufferGeometry {
  const pos = new Float32Array(count * 3);
  const scale = new Float32Array(count);
  const color = new Float32Array(count * 3);
  const phase = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const s = seedStart + i * 7;
    const angle = seededRand(s + 1) * Math.PI * 2;
    const radial = 0.44 + 0.72 * Math.sqrt(seededRand(s + 2));
    pos[i * 3] = Math.cos(angle) * radial * 1.18;
    pos[i * 3 + 1] = Math.sin(angle) * radial * 0.84 - 0.04;
    pos[i * 3 + 2] = zMin + seededRand(s + 3) * (zMax - zMin);

    scale[i] = scaleRange[0] + seededRand(s + 4) * (scaleRange[1] - scaleRange[0]);
    phase[i] = seededRand(s + 5) * Math.PI * 2;

    const kind = seededRand(s + 6);
    if (kind > 0.74) {
      // Digital cyan edge glint (linear RGB)
      color[i * 3] = 0.14;
      color[i * 3 + 1] = 0.76;
      color[i * 3 + 2] = 0.96;
    } else if (kind > 0.34) {
      // Brushed titanium silver mote
      color[i * 3] = 0.72;
      color[i * 3 + 1] = 0.8;
      color[i * 3 + 2] = 0.78;
    } else {
      // Subtle emerald accent mote
      color[i * 3] = 0.08;
      color[i * 3 + 1] = 0.86;
      color[i * 3 + 2] = 0.44;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  return geometry;
}

export function TrophyAmbientParticles({
  pointerOffsetRef,
  timeRef,
}: TrophyAmbientParticlesProps) {
  const backPtsRef = useRef<THREE.Points | null>(null);
  const frontPtsRef = useRef<THREE.Points | null>(null);
  const backMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const frontMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const dpr = useThree((state) => state.viewport.dpr);

  const assets = useMemo(() => {
    const backGeo = buildParticleGeometry(22, 11, -0.82, -0.26, [7.5, 13.5]);
    const frontGeo = buildParticleGeometry(14, 103, 0.25, 0.65, [6.5, 12.0]);
    const backShader = createTrophyParticleShaderConfig(false);
    const frontShader = createTrophyParticleShaderConfig(true);
    return { backGeo, frontGeo, backShader, frontShader };
  }, []);

  useEffect(() => {
    return () => {
      assets.backGeo.dispose();
      assets.frontGeo.dispose();
    };
  }, [assets]);

  useFrame(() => {
    const elapsed = timeRef.current;
    const { x, y } = pointerOffsetRef.current;

    if (backMatRef.current) {
      backMatRef.current.uniforms.uPixelRatio!.value = dpr;
      backMatRef.current.uniforms.uTime!.value = elapsed;
    }
    if (frontMatRef.current) {
      frontMatRef.current.uniforms.uPixelRatio!.value = dpr;
      frontMatRef.current.uniforms.uTime!.value = elapsed;
    }

    if (backPtsRef.current) {
      backPtsRef.current.position.set(-x * 0.09, -y * 0.055, 0);
      backPtsRef.current.rotation.y = Math.sin(elapsed * 0.14) * 0.08;
    }
    if (frontPtsRef.current) {
      frontPtsRef.current.position.set(x * 0.14, y * 0.085, 0);
      frontPtsRef.current.rotation.y = -Math.sin(elapsed * 0.18) * 0.065;
    }
  });

  return (
    <group>
      {/* Back-depth particles naturally occluded behind opaque monolith (renderOrder=1 < 3) */}
      <points ref={backPtsRef} geometry={assets.backGeo} renderOrder={1}>
        <shaderMaterial ref={backMatRef} args={[assets.backShader]} />
      </points>

      {/* Front-depth sparse glints with inverse spatial parallax */}
      <points ref={frontPtsRef} geometry={assets.frontGeo} renderOrder={4}>
        <shaderMaterial ref={frontMatRef} args={[assets.frontShader]} />
      </points>
    </group>
  );
}
