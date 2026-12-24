import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { computeShieldEntranceSheen } from '@/motion/tokens';
import { StudioEnvironment } from '../shared/SharedCanvasFrame';

interface ShieldLightingProps {
  /** Shared homepage entrance start timestamp (performance.now()); null skips sheen. */
  entranceStartMs?: number | null;
}

export function ShieldLighting({ entranceStartMs = null }: ShieldLightingProps) {
  const sheenLightRef = useRef<THREE.DirectionalLight | null>(null);

  useFrame(() => {
    const light = sheenLightRef.current;
    if (!light) return;

    if (entranceStartMs === null) {
      light.intensity = 0;
      return;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsedSec = (now - entranceStartMs) / 1000;
    const sheen = computeShieldEntranceSheen(elapsedSec);
    light.intensity = sheen.intensity;
    light.position.set(sheen.lightX, 2.75, 5.6);
  });

  return (
    <>
      <StudioEnvironment />

      <hemisphereLight args={['#2c473e', '#070c0a', 1.15]} />

      {/* Front-upper-left key light for crisp brushed-titanium lettering sheen */}
      <directionalLight
        position={[-2.2, 3.2, 6.8]}
        intensity={3.1}
        color="#f4f7f5"
      />

      {/* Restrained entrance-only directional studio reflection sweeping upper bevel & lettering */}
      <directionalLight
        ref={sheenLightRef}
        position={[-4.2, 2.75, 5.6]}
        intensity={0}
        color="#dffcf4"
      />

      {/* Soft front-right fill so the right side of CODER'S / HUB remains crisp */}
      <directionalLight
        position={[3.8, 1.2, 5.2]}
        intensity={1.35}
        color="#cceae4"
      />

      {/* Emerald key rim illuminating left border & crown */}
      <pointLight
        position={[-3.2, 1.4, 2.2]}
        intensity={18}
        distance={9}
        decay={2}
        color="#00E599"
      />

      {/* Digital Cyan key rim illuminating lower-right curve */}
      <pointLight
        position={[3.0, -1.6, 2.2]}
        intensity={16}
        distance={9}
        decay={2}
        color="#22D3EE"
      />

      {/* Restrained edge separation backlight */}
      <directionalLight
        position={[2.5, 2.0, -4.5]}
        intensity={1.6}
        color="#00E599"
      />
    </>
  );
}
