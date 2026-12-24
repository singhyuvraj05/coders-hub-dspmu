import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  GATEWAY_CAM_FOV,
  GATEWAY_CAM_Z,
} from '../../src/components/visualizations/gateway/gatewayGeometry';
import { GatewayMonument } from '../../src/components/visualizations/gateway/GatewayMonument';

export function PosterCaptureApp() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [dataUrl, setDataUrl] = useState<string>('');
  const [canvasBytes, setCanvasBytes] = useState<number>(0);
  const pointerRef = useRef({ x: 0, y: 0, isInteracting: false });
  const ctaRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const capturedRef = useRef(false);

  const handleLoaded = useCallback(() => {
    if (capturedRef.current) return;
    capturedRef.current = true;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const canvas = stageRef.current?.querySelector('canvas');
        if (!canvas) {
          setStatus('error');
          return;
        }
        const url = canvas.toDataURL('image/png');
        const approxBytes = Math.round(((url.length - 22) * 3) / 4);
        setDataUrl(url);
        setCanvasBytes(approxBytes);
        setStatus('ready');
      });
    });
  }, []);

  const handleError = useCallback(() => {
    setStatus('error');
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!capturedRef.current) {
        setStatus('error');
      }
    }, 10000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div>
      <div id="stage" ref={stageRef}>
        <Canvas
          dpr={1}
          frameloop="demand"
          camera={{ position: [0, 0, GATEWAY_CAM_Z], fov: GATEWAY_CAM_FOV, near: 0.1, far: 30 }}
          gl={{
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: true,
            powerPreference: 'default',
            toneMapping: THREE.NoToneMapping,
          }}
          style={{ width: '1024px', height: '765px' }}
        >
          <GatewayMonument
            pointerRef={pointerRef}
            isCtaEngagedRef={ctaRef}
            isActive={false}
            onLoaded={handleLoaded}
            onContextLost={handleError}
          />
        </Canvas>
      </div>
      <div id="status" style={{ marginTop: 10 }}>
        STATUS={status} BYTES={canvasBytes}
      </div>
      {dataUrl ? (
        <a id="dl" href={dataUrl} download="gateway-poster.png">
          Download gateway-poster.png
        </a>
      ) : null}
    </div>
  );
}
