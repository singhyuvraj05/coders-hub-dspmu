import { OrbitalStructures } from './shield/OrbitalStructures';
import { ShieldLighting } from './shield/ShieldLighting';
import { ShieldMeshAssembly } from './shield/ShieldMeshAssembly';
import { SharedCanvasFrame } from './shared/SharedCanvasFrame';
import type { SpatialCanvasSlotProps } from './shared/SpatialStageShell';

interface DeveloperCoreCanvasProps extends SpatialCanvasSlotProps {
  entranceStartMs?: number | null;
}

export default function DeveloperCoreCanvas({
  isActive,
  pointerRef,
  entranceStartMs = null,
  onReady,
  onContextLost,
}: DeveloperCoreCanvasProps) {
  return (
    <SharedCanvasFrame
      isActive={isActive}
      onReady={onReady}
      onContextLost={onContextLost}
      cameraPosition={[0, 0.05, 5.25]}
      fov={40}
      toneMappingExposure={1.15}
      deferReadyUntilEnv
    >
      <ShieldLighting entranceStartMs={entranceStartMs} />
      <group scale={0.94}>
        <ShieldMeshAssembly pointerRef={pointerRef} />
        <OrbitalStructures />
      </group>
    </SharedCanvasFrame>
  );
}
