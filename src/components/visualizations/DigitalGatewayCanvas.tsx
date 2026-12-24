import { type MutableRefObject } from 'react';
import * as THREE from 'three';
import { GATEWAY_CAM_FOV, GATEWAY_CAM_Z } from './gateway/gatewayGeometry';
import { GatewayMonument } from './gateway/GatewayMonument';
import { SharedCanvasFrame } from './shared/SharedCanvasFrame';
import type { SpatialCanvasSlotProps } from './shared/SpatialStageShell';

interface DigitalGatewayCanvasProps extends SpatialCanvasSlotProps {
  isCtaEngagedRef: MutableRefObject<boolean>;
}

export default function DigitalGatewayCanvas({
  isActive,
  pointerRef,
  isCtaEngagedRef,
  onReady,
  onContextLost,
}: DigitalGatewayCanvasProps) {
  return (
    <SharedCanvasFrame
      isActive={isActive}
      onReady={onReady}
      onContextLost={onContextLost}
      cameraPosition={[0, 0, GATEWAY_CAM_Z]}
      fov={GATEWAY_CAM_FOV}
      toneMapping={THREE.NoToneMapping}
      toneMappingExposure={1}
      maxDpr={1.5}
      powerPreference="default"
      manualReady
    >
      <GatewayMonument
        pointerRef={pointerRef}
        isCtaEngagedRef={isCtaEngagedRef}
        isActive={isActive}
        onLoaded={onReady}
        onContextLost={onContextLost}
      />
    </SharedCanvasFrame>
  );
}
