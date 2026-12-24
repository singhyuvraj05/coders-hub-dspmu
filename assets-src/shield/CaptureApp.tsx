import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitalStructures } from '../../src/components/visualizations/shield/OrbitalStructures';
import { ShieldLighting } from '../../src/components/visualizations/shield/ShieldLighting';
import { ShieldMeshAssembly } from '../../src/components/visualizations/shield/ShieldMeshAssembly';
import type { SpatialPointerOffset } from '../../src/components/visualizations/shared/useSpatialPointer';

interface CaptureSceneProps {
  onCaptured: (dataUrl: string) => void;
}

function CaptureScene({ onCaptured }: CaptureSceneProps) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const frameCountRef = useRef(0);
  const doneRef = useRef(false);
  const pointerRef = useRef<SpatialPointerOffset>({
    x: 0,
    y: 0,
    isInteracting: false,
  });

  useFrame(() => {
    if (doneRef.current) return;
    frameCountRef.current += 1;
    if (frameCountRef.current >= 10 && scene.environment) {
      doneRef.current = true;
      onCaptured(gl.domElement.toDataURL('image/png'));
      document.title = 'CAPTURE_READY';
    }
  });

  useEffect(() => {
    gl.setClearColor(0x000000, 0);
  }, [gl]);

  return (
    <>
      <ShieldLighting />
      <group scale={0.94}>
        <ShieldMeshAssembly pointerRef={pointerRef} />
        <OrbitalStructures />
      </group>
    </>
  );
}

export function CaptureApp() {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [sizeKb, setSizeKb] = useState<string>('');

  const handleCaptured = (url: string) => {
    setDataUrl(url);
    const b64Len = url.replace('data:image/png;base64,', '').length;
    setSizeKb(`${Math.round((b64Len * 3) / 4 / 1024)} KB`);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 12,
        padding: 12,
        background: '#050807',
        color: '#F4F7F5',
        fontFamily: 'monospace',
      }}
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span data-testid="capture-status">
          {dataUrl ? `CAPTURE_READY (${sizeKb})` : 'RENDERING...'}
        </span>
        {dataUrl ? (
          <a
            id="download-poster"
            href={dataUrl}
            download="developer-core-poster.png"
            style={{
              padding: '8px 14px',
              background: '#00E599',
              color: '#050807',
              textDecoration: 'none',
              fontWeight: 700,
              borderRadius: 2,
            }}
          >
            Download developer-core-poster.png
          </a>
        ) : null}
      </div>

      <div
        style={{
          width: 1024,
          height: 768,
          background:
            'repeating-conic-gradient(#1a2420 0% 25%, #0e1412 0% 50%) 50% / 24px 24px',
          border: '1px solid #324B40',
        }}
      >
        <Canvas
          dpr={1}
          frameloop="always"
          camera={{ position: [0, 0.05, 5.25], fov: 40, near: 0.1, far: 30 }}
          gl={{
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
          style={{ width: '1024px', height: '768px', background: 'transparent' }}
        >
          <CaptureScene onCaptured={handleCaptured} />
        </Canvas>
      </div>
    </div>
  );
}
