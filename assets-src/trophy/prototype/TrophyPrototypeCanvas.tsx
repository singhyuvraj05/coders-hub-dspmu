import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  clampUnit,
  computeTrophyUnveiling,
  dampFactor,
  getSquareFrustumSize,
  LEGACY_MAX_TROPHY_CAM_X,
  LEGACY_MAX_TROPHY_CAM_Y,
  MAX_TROPHY_CAM_X,
  MAX_TROPHY_CAM_Y,
  TROPHY_CAM_FOV,
  TROPHY_CAM_Z,
} from './trophyMotion';
import { createParticleShaderConfig, createTrophyShaderConfig } from './trophyShaders';

export interface TrophyPointerState {
  x: number;
  y: number;
  isInteracting: boolean;
}

export type MotionVariant = 'refined' | 'baseline';

interface TrophySceneProps {
  pointerRef: MutableRefObject<TrophyPointerState>;
  replayCounter: number;
  isPaused: boolean;
  motionVariant: MotionVariant;
  onLoaded: () => void;
  onContextLost: () => void;
  onStageReport: (stageLabel: string) => void;
}

interface TrophyTextures {
  sculpture: THREE.Texture;
  zoneMask: THREE.Texture;
  orbsMask: THREE.Texture;
  normalsMask: THREE.Texture;
  floorGlow: THREE.CanvasTexture;
}

function seededRand(n: number): number {
  const x = Math.sin(n * 127.1 + 73.9) * 43758.5453123;
  return x - Math.floor(x);
}

function configureTexture(tex: THREE.Texture, isColor: boolean): THREE.Texture {
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createFloorAnchorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, 'rgba(0, 229, 153, 0.18)');
    grad.addColorStop(0.42, 'rgba(34, 211, 238, 0.08)');
    grad.addColorStop(0.75, 'rgba(13, 21, 18, 0.04)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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
    const radial = 0.45 + 0.72 * Math.sqrt(seededRand(s + 2));
    pos[i * 3] = Math.cos(angle) * radial * 1.18;
    pos[i * 3 + 1] = Math.sin(angle) * radial * 0.85 - 0.04;
    pos[i * 3 + 2] = zMin + seededRand(s + 3) * (zMax - zMin);

    scale[i] = scaleRange[0] + seededRand(s + 4) * (scaleRange[1] - scaleRange[0]);
    phase[i] = seededRand(s + 5) * Math.PI * 2;

    const kind = seededRand(s + 6);
    if (kind > 0.72) {
      // Digital cyan speck (linear RGB)
      color[i * 3] = 0.14;
      color[i * 3 + 1] = 0.76;
      color[i * 3 + 2] = 0.96;
    } else if (kind > 0.35) {
      // Brushed silver titanium mote
      color[i * 3] = 0.72;
      color[i * 3 + 1] = 0.8;
      color[i * 3 + 2] = 0.78;
    } else {
      // Subtle emerald accent
      color[i * 3] = 0.08;
      color[i * 3 + 1] = 0.86;
      color[i * 3 + 2] = 0.44;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  return geo;
}

function TrophyExhibitionScene({
  pointerRef,
  replayCounter,
  isPaused,
  motionVariant,
  onLoaded,
  onContextLost,
  onStageReport,
}: TrophySceneProps) {
  const [textures, setTextures] = useState<TrophyTextures | null>(null);

  const sculptureMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const floorMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const backPtsRef = useRef<THREE.Points | null>(null);
  const frontPtsRef = useRef<THREE.Points | null>(null);
  const backPtsMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const frontPtsMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const onLoadedRef = useRef(onLoaded);
  const onLostRef = useRef(onContextLost);
  const onStageRef = useRef(onStageReport);

  const clockRef = useRef(0);
  const entranceClockRef = useRef(0);
  const settledRef = useRef(false);
  const lastStageLabelRef = useRef('');
  const camPosRef = useRef({ x: 0, y: 0 });
  const lightPosRef = useRef({ x: 0.18, y: 0.28 });
  const particleOffsetRef = useRef({ x: 0, y: 0 });
  const pointerEnergyRef = useRef(0);

  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const dpr = useThree((state) => state.viewport.dpr);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
    onLostRef.current = onContextLost;
    onStageRef.current = onStageReport;
  }, [onLoaded, onContextLost, onStageReport]);

  useEffect(() => {
    entranceClockRef.current = 0;
    settledRef.current = false;
  }, [replayCounter]);

  useEffect(() => {
    let active = true;
    const dom = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      if (active) onLostRef.current();
    };
    dom.addEventListener('webglcontextlost', handleLost, { passive: false });
    return () => {
      active = false;
      dom.removeEventListener('webglcontextlost', handleLost);
    };
  }, [gl]);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();

    Promise.all([
      loader.loadAsync('/assets-src/trophy/output/trophy_sculpture_c.png'),
      loader.loadAsync('/assets-src/trophy/output/trophy_masks_zone_c.png'),
      loader.loadAsync('/assets-src/trophy/output/trophy_masks_orbs_c.png'),
      loader.loadAsync('/assets-src/trophy/output/trophy_masks_normals_c.png'),
    ])
      .then(([sculp, zMask, oMask, nMask]) => {
        const floorGlow = createFloorAnchorTexture();
        const loaded: TrophyTextures = {
          sculpture: configureTexture(sculp, true),
          zoneMask: configureTexture(zMask, false),
          orbsMask: configureTexture(oMask, false),
          normalsMask: configureTexture(nMask, false),
          floorGlow,
        };
        if (cancelled) {
          Object.values(loaded).forEach((t) => t.dispose());
          return;
        }
        setTextures(loaded);
        onLoadedRef.current();
      })
      .catch(() => {
        if (!cancelled) onLostRef.current();
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (!textures) return;
      textures.sculpture.dispose();
      textures.zoneMask.dispose();
      textures.orbsMask.dispose();
      textures.normalsMask.dispose();
      textures.floorGlow.dispose();
    };
  }, [textures]);

  const particleAssets = useMemo(() => {
    const backGeo = buildParticleGeometry(24, 11, -0.78, -0.24, [8, 15]);
    const frontGeo = buildParticleGeometry(16, 103, 0.24, 0.62, [7, 13]);
    const backShader = createParticleShaderConfig(false);
    const frontShader = createParticleShaderConfig(true);
    return { backGeo, frontGeo, backShader, frontShader };
  }, []);

  useEffect(() => {
    return () => {
      particleAssets.backGeo.dispose();
      particleAssets.frontGeo.dispose();
    };
  }, [particleAssets]);

  const trophyShaderArgs = useMemo(() => {
    if (!textures) return null;
    return createTrophyShaderConfig(
      textures.sculpture,
      textures.zoneMask,
      textures.orbsMask,
      textures.normalsMask
    );
  }, [textures]);

  useFrame((_, rawDelta) => {
    const delta = isPaused ? 0 : Math.min(rawDelta, 0.05);
    clockRef.current += delta;

    if (!settledRef.current) {
      entranceClockRef.current += delta;
    }

    const stages = computeTrophyUnveiling(
      settledRef.current ? 10 : entranceClockRef.current
    );
    if (stages.isSettled) {
      settledRef.current = true;
    }

    const stageLabel = isPaused
      ? 'PAUSED'
      : stages.isSettled
        ? 'EXHIBITION IDLE (SETTLED)'
        : stages.orbitalSweep > 0.1
          ? 'STAGE 5 // ORBITAL BANDS'
          : stages.crownGlint > 0.1
            ? 'STAGE 4 // V-CROWN CATCHLIGHT'
            : stages.silverReveal > 0.1
              ? 'STAGE 3 // TITANIUM SWEEP'
              : stages.emeraldTravel > 0.12
                ? 'STAGE 2 // EMERALD SEAMS'
                : 'STAGE 1 // PEDESTAL SWEEP';

    if (stageLabel !== lastStageLabelRef.current) {
      lastStageLabelRef.current = stageLabel;
      onStageRef.current(stageLabel);
    }

    const isLegacy = motionVariant === 'baseline';
    const maxCamX = isLegacy ? LEGACY_MAX_TROPHY_CAM_X : MAX_TROPHY_CAM_X;
    const maxCamY = isLegacy ? LEGACY_MAX_TROPHY_CAM_Y : MAX_TROPHY_CAM_Y;

    const { x: ptrX, y: ptrY, isInteracting } = pointerRef.current;
    const clampedX = clampUnit(ptrX);
    const clampedY = clampUnit(ptrY);

    const cxTarget = isInteracting
      ? clampedX * maxCamX
      : Math.sin(clockRef.current * 0.28) * (isLegacy ? 0.025 : 0);
    const cyTarget = isInteracting
      ? clampedY * maxCamY
      : Math.cos(clockRef.current * 0.22) * (isLegacy ? 0.014 : 0);

    const camDamp = dampFactor(4.5, Math.max(rawDelta, 0.016));
    camPosRef.current.x = THREE.MathUtils.lerp(camPosRef.current.x, cxTarget, camDamp);
    camPosRef.current.y = THREE.MathUtils.lerp(camPosRef.current.y, cyTarget, camDamp);

    camera.position.set(camPosRef.current.x, camPosRef.current.y, TROPHY_CAM_Z);
    camera.lookAt(camPosRef.current.x * 0.85, camPosRef.current.y * 0.85, -0.4);

    // Smooth studio spotlight trajectory across facet normals
    const lxTarget = isInteracting
      ? clampedX * 0.96
      : Math.sin(clockRef.current * 0.42) * 0.56 + 0.14;
    const lyTarget = isInteracting
      ? clampedY * 0.72 + 0.16
      : Math.cos(clockRef.current * 0.29) * 0.22 + 0.28;
    const lightDamp = dampFactor(4.6, Math.max(rawDelta, 0.016));

    lightPosRef.current.x = THREE.MathUtils.lerp(lightPosRef.current.x, lxTarget, lightDamp);
    lightPosRef.current.y = THREE.MathUtils.lerp(lightPosRef.current.y, lyTarget, lightDamp);

    // Smooth interaction intensity boost for bevel catchlights and orbital edge response
    const targetEnergy = isInteracting ? Math.min(1, Math.hypot(clampedX, clampedY) * 0.95 + 0.25) : 0;
    pointerEnergyRef.current = THREE.MathUtils.lerp(
      pointerEnergyRef.current,
      targetEnergy,
      dampFactor(3.8, Math.max(rawDelta, 0.016))
    );

    // Volumetric 3D particle parallax around the anchored pedestal
    const pDamp = dampFactor(4.2, Math.max(rawDelta, 0.016));
    particleOffsetRef.current.x = THREE.MathUtils.lerp(
      particleOffsetRef.current.x,
      isInteracting ? clampedX : Math.sin(clockRef.current * 0.24) * 0.22,
      pDamp
    );
    particleOffsetRef.current.y = THREE.MathUtils.lerp(
      particleOffsetRef.current.y,
      isInteracting ? clampedY : Math.cos(clockRef.current * 0.19) * 0.14,
      pDamp
    );

    if (sculptureMatRef.current) {
      const u = sculptureMatRef.current.uniforms;
      u.uTime!.value = clockRef.current;
      u.uBaseLift!.value = stages.baseLift;
      u.uPedestalSweep!.value = stages.pedestalSweep;
      u.uEmeraldTravel!.value = stages.emeraldTravel;
      u.uSilverReveal!.value = stages.silverReveal;
      u.uSilverSweepPos!.value = stages.silverSweepPos;
      u.uCrownGlint!.value = stages.crownGlint;
      u.uCrownSweepPos!.value = stages.crownSweepPos;
      u.uOrbitalSweep!.value = stages.orbitalSweep;
      u.uPointerEnergy!.value = pointerEnergyRef.current;
      u.uMotionVariant!.value = isLegacy ? 1.0 : 0.0;
      (u.uLightPos!.value as THREE.Vector2).set(lightPosRef.current.x, lightPosRef.current.y);
    }

    if (floorMatRef.current) {
      const floorPulse =
        0.66 +
        stages.pedestalSweep * 0.14 +
        Math.sin(clockRef.current * 0.95) * 0.045 +
        pointerEnergyRef.current * 0.08;
      floorMatRef.current.opacity = Math.min(0.92, Math.max(0.55, floorPulse));
    }

    if (backPtsMatRef.current) {
      backPtsMatRef.current.uniforms.uPixelRatio!.value = dpr;
      backPtsMatRef.current.uniforms.uTime!.value = clockRef.current;
    }
    if (frontPtsMatRef.current) {
      frontPtsMatRef.current.uniforms.uPixelRatio!.value = dpr;
      frontPtsMatRef.current.uniforms.uTime!.value = clockRef.current;
    }

    if (backPtsRef.current) {
      backPtsRef.current.position.set(
        -particleOffsetRef.current.x * 0.095,
        -particleOffsetRef.current.y * 0.055,
        0
      );
      if (!isPaused) {
        backPtsRef.current.rotation.y = Math.sin(clockRef.current * 0.14) * 0.09;
      }
    }
    if (frontPtsRef.current) {
      frontPtsRef.current.position.set(
        particleOffsetRef.current.x * 0.145,
        particleOffsetRef.current.y * 0.085,
        0
      );
      if (!isPaused) {
        frontPtsRef.current.rotation.y = -Math.sin(clockRef.current * 0.18) * 0.07;
      }
    }
  });

  if (!textures || !trophyShaderArgs) {
    return null;
  }

  const sizeSculp = getSquareFrustumSize(0);
  const sizeFloor = getSquareFrustumSize(-0.08);

  return (
    <group>
      {/* Back-depth metallic particles naturally occluded behind opaque trophy silhouette */}
      <points
        ref={backPtsRef}
        geometry={particleAssets.backGeo}
        renderOrder={1}
      >
        <shaderMaterial ref={backPtsMatRef} args={[particleAssets.backShader]} />
      </points>

      {/* Grounded subtle plinth floor anchor bounce */}
      <mesh
        position={[0, -1.24, -0.08]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={2}
      >
        <planeGeometry args={[sizeFloor * 0.72, sizeFloor * 0.42]} />
        <meshBasicMaterial
          ref={floorMatRef}
          map={textures.floorGlow}
          transparent
          opacity={0.78}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Primary Multi-Mask Anisotropic Brushed Titanium Sculpture & Ribbons */}
      <mesh position={[0, 0, 0]} renderOrder={3}>
        <planeGeometry args={[sizeSculp, sizeSculp]} />
        <shaderMaterial ref={sculptureMatRef} args={[trophyShaderArgs]} />
      </mesh>

      {/* Foreground sparse metallic specks with true spatial parallax */}
      <points
        ref={frontPtsRef}
        geometry={particleAssets.frontGeo}
        renderOrder={4}
      >
        <shaderMaterial ref={frontPtsMatRef} args={[particleAssets.frontShader]} />
      </points>
    </group>
  );
}

interface TrophyPrototypeCanvasProps {
  isActive: boolean;
  isPaused: boolean;
  replayCounter: number;
  motionVariant: MotionVariant;
  pointerRef: MutableRefObject<TrophyPointerState>;
  onReady: () => void;
  onContextLost: () => void;
  onStageReport: (stageLabel: string) => void;
}

export function TrophyPrototypeCanvas({
  isActive,
  isPaused,
  replayCounter,
  motionVariant,
  pointerRef,
  onReady,
  onContextLost,
  onStageReport,
}: TrophyPrototypeCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isActive ? 'always' : 'demand'}
      camera={{ position: [0, 0, TROPHY_CAM_Z], fov: TROPHY_CAM_FOV, near: 0.1, far: 30 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'default',
        toneMapping: THREE.NoToneMapping,
      }}
      style={{ width: '100%', height: '100%', display: 'block', background: 'transparent' }}
    >
      <TrophyExhibitionScene
        pointerRef={pointerRef}
        replayCounter={replayCounter}
        isPaused={isPaused}
        motionVariant={motionVariant}
        onLoaded={onReady}
        onContextLost={onContextLost}
        onStageReport={onStageReport}
      />
    </Canvas>
  );
}
