import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { getAdaptiveDpr } from './webglCapabilities';

function EnvReadyNotifier({ onReady }: { onReady: () => void }) {
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const framesRef = useRef(0);
  const notifiedRef = useRef(false);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useFrame(() => {
    if (notifiedRef.current || !scene.environment) return;
    framesRef.current += 1;
    if (framesRef.current < 2) {
      invalidate();
      return;
    }
    notifiedRef.current = true;
    onReadyRef.current();
  });

  return null;
}

interface StudioEnvironmentProps {
  topColor?: string;
  fillColor?: string;
}

/**
 * In-memory procedural studio environment reflection map via PMREMGenerator
 * giving brushed dark-titanium geometry crisp directional specular streaks without
 * external HDRI assets.
 */
export function StudioEnvironment({
  topColor = '#eef4f1',
  fillColor = '#9ab2aa',
}: StudioEnvironmentProps) {
  const gl = useThree((state) => state.gl);
  const [envTexture, setEnvTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#040706');

    const topStripGeo = new THREE.PlaneGeometry(18, 6);
    const topStripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(topColor),
      side: THREE.DoubleSide,
    });
    const topStrip = new THREE.Mesh(topStripGeo, topStripMat);
    topStrip.position.set(-1.2, 4.5, 7.5);
    topStrip.lookAt(0, 0, 0);
    envScene.add(topStrip);

    const fillStripGeo = new THREE.PlaneGeometry(14, 5);
    const fillStripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(fillColor),
      side: THREE.DoubleSide,
    });
    const fillStrip = new THREE.Mesh(fillStripGeo, fillStripMat);
    fillStrip.position.set(4.5, 1.5, 6.5);
    fillStrip.lookAt(0, 0, 0);
    envScene.add(fillStrip);

    const emeraldStripGeo = new THREE.PlaneGeometry(3.5, 10);
    const emeraldStripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#00E599'),
      side: THREE.DoubleSide,
    });
    const emeraldStrip = new THREE.Mesh(emeraldStripGeo, emeraldStripMat);
    emeraldStrip.position.set(-7, 1, 2);
    emeraldStrip.lookAt(0, 0, 0);
    envScene.add(emeraldStrip);

    const cyanStripGeo = new THREE.PlaneGeometry(3.5, 10);
    const cyanStripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#22D3EE'),
      side: THREE.DoubleSide,
    });
    const cyanStrip = new THREE.Mesh(cyanStripGeo, cyanStripMat);
    cyanStrip.position.set(7, -1, 2);
    cyanStrip.lookAt(0, 0, 0);
    envScene.add(cyanStrip);

    const envTarget = pmrem.fromScene(envScene, 0.04);
    const frameId = requestAnimationFrame(() => {
      setEnvTexture(envTarget.texture);
    });

    return () => {
      cancelAnimationFrame(frameId);
      setEnvTexture(null);
      envTarget.dispose();
      topStripGeo.dispose();
      topStripMat.dispose();
      fillStripGeo.dispose();
      fillStripMat.dispose();
      emeraldStripGeo.dispose();
      emeraldStripMat.dispose();
      cyanStripGeo.dispose();
      cyanStripMat.dispose();
      pmrem.dispose();
    };
  }, [gl, topColor, fillColor]);

  return envTexture ? (
    <primitive object={envTexture} attach="environment" />
  ) : null;
}

interface SharedCanvasFrameProps {
  isActive: boolean;
  onReady: () => void;
  onContextLost: () => void;
  cameraPosition?: [number, number, number];
  fov?: number;
  toneMapping?: THREE.ToneMapping;
  toneMappingExposure?: number;
  maxDpr?: number;
  powerPreference?: WebGLPowerPreference;
  /** Delays calling onReady until StudioEnvironment PMREM attaches & renders 2 lit frames. */
  deferReadyUntilEnv?: boolean;
  /** Caller invokes onReady explicitly after textures/geometry finish initial lit frames. */
  manualReady?: boolean;
  children: ReactNode;
}

export function SharedCanvasFrame({
  isActive,
  onReady,
  onContextLost,
  cameraPosition = [0, 0.05, 5.25],
  fov = 40,
  toneMapping = THREE.ACESFilmicToneMapping,
  toneMappingExposure = 1.15,
  maxDpr,
  powerPreference = 'high-performance',
  deferReadyUntilEnv = false,
  manualReady = false,
  children,
}: SharedCanvasFrameProps) {
  const [dpr] = useState<[number, number]>(() => {
    const adaptive = getAdaptiveDpr();
    return maxDpr ? [1, Math.min(adaptive[1], maxDpr)] : adaptive;
  });
  const [canvasElement, setCanvasElement] = useState<HTMLCanvasElement | null>(
    null
  );

  const handleCreated = useCallback(
    (state: RootState) => {
      setCanvasElement(state.gl.domElement);
      if (!deferReadyUntilEnv && !manualReady) {
        onReady();
      }
    },
    [onReady, deferReadyUntilEnv, manualReady]
  );

  useEffect(() => {
    if (!canvasElement) return;

    const handleLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };

    canvasElement.addEventListener('webglcontextlost', handleLost, false);
    return () => {
      canvasElement.removeEventListener('webglcontextlost', handleLost, false);
    };
  }, [canvasElement, onContextLost]);

  return (
    <Canvas
      dpr={dpr}
      resize={{ scroll: false, debounce: { resize: 0, scroll: 50 } }}
      frameloop={isActive ? 'always' : 'demand'}
      camera={{ position: cameraPosition, fov, near: 0.1, far: 30 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference,
        toneMapping,
        toneMappingExposure,
      }}
      onCreated={handleCreated}
      className="w-full h-full"
    >
      {deferReadyUntilEnv ? <EnvReadyNotifier onReady={onReady} /> : null}
      {children}
    </Canvas>
  );
}
