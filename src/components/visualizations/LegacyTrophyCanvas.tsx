import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { SpatialCanvasSlotProps } from './shared/SpatialStageShell';
import { getAdaptiveDpr } from './shared/webglCapabilities';
import { TROPHY_CAM_FOV, TROPHY_CAM_Z } from './trophy/trophyMotion';
import { TrophyLayeredAssembly } from './trophy/TrophyLayeredAssembly';

export default function LegacyTrophyCanvas({
  isActive,
  pointerRef,
  onReady,
  onContextLost,
}: SpatialCanvasSlotProps) {
  // Conservative 1.5 DPR cap for smooth integrated-GPU and mobile frame pacing
  const [dpr] = useState<[number, number]>(() => [
    1,
    Math.min(getAdaptiveDpr()[1], 1.5),
  ]);

  return (
    <Canvas
      dpr={dpr}
      frameloop={isActive ? 'always' : 'demand'}
      camera={{ position: [0, 0, TROPHY_CAM_Z], fov: TROPHY_CAM_FOV, near: 0.1, far: 30 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'default',
        toneMapping: THREE.NoToneMapping,
      }}
      className="w-full h-full"
    >
      <TrophyLayeredAssembly
        pointerRef={pointerRef}
        onLoaded={onReady}
        onContextLost={onContextLost}
      />
    </Canvas>
  );
}
