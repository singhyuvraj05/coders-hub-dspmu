import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { SpatialPointerOffset } from '../shared/useSpatialPointer';
import { TrophyAmbientParticles } from './TrophyAmbientParticles';
import {
  clampUnit,
  computeTrophyEntranceState,
  dampFactor,
  getSquareFrustumSize,
  TROPHY_CAM_Z,
} from './trophyMotion';
import { createProductionTrophyShaderConfig } from './trophyShaders';

interface TrophyTextureBundle {
  sculpture: THREE.Texture;
  zoneMask: THREE.Texture;
  orbsMask: THREE.Texture;
  normalsMask: THREE.Texture;
  floorGlow: THREE.CanvasTexture;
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

function createFloorBounceTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 229, 153, 0.22)');
    grad.addColorStop(0.42, 'rgba(34, 211, 238, 0.09)');
    grad.addColorStop(0.76, 'rgba(13, 21, 18, 0.03)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface TrophyLayeredAssemblyProps {
  pointerRef: MutableRefObject<SpatialPointerOffset>;
  onLoaded: () => void;
  onContextLost: () => void;
}

export function TrophyLayeredAssembly({
  pointerRef,
  onLoaded,
  onContextLost,
}: TrophyLayeredAssemblyProps) {
  const [textures, setTextures] = useState<TrophyTextureBundle | null>(null);

  const sculptureMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const floorMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const onLoadedRef = useRef(onLoaded);
  const onLostRef = useRef(onContextLost);

  const timeRef = useRef(0);
  const entranceElapsedRef = useRef(0);
  const entranceSettledRef = useRef(false);
  const lightPosRef = useRef({ x: 0.18, y: 0.28 });
  const particleOffsetRef = useRef({ x: 0, y: 0 });
  const pointerEnergyRef = useRef(0);
  const orbitalPhaseBoostRef = useRef(0);

  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
    onLostRef.current = onContextLost;
  }, [onLoaded, onContextLost]);

  // Monitor WebGL context loss safely while mounted
  useEffect(() => {
    let active = true;
    const dom = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      if (active) {
        onLostRef.current();
      }
    };
    dom.addEventListener('webglcontextlost', handleLost, { passive: false });
    return () => {
      active = false;
      dom.removeEventListener('webglcontextlost', handleLost);
    };
  }, [gl]);

  // Route-lazy load optimized D4.1C runtime textures and notify parent strictly after upload readiness
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();

    Promise.all([
      loader.loadAsync('/assets/trophy/trophy-sculpture.png'),
      loader.loadAsync('/assets/trophy/masks-zone.png'),
      loader.loadAsync('/assets/trophy/masks-orbs.png'),
      loader.loadAsync('/assets/trophy/masks-normals.png'),
    ])
      .then(([sculp, zMask, oMask, nMask]) => {
        const floorGlow = createFloorBounceTexture();
        const loaded: TrophyTextureBundle = {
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
        if (!cancelled) {
          onLostRef.current();
        }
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

  const shaderConfig = useMemo(() => {
    if (!textures) return null;
    return createProductionTrophyShaderConfig(
      textures.sculpture,
      textures.zoneMask,
      textures.orbsMask,
      textures.normalsMask
    );
  }, [textures]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    timeRef.current += delta;

    if (!entranceSettledRef.current) {
      entranceElapsedRef.current += delta;
    }

    const stages = computeTrophyEntranceState(
      entranceSettledRef.current ? 10 : entranceElapsedRef.current
    );
    if (stages.isSettled) {
      entranceSettledRef.current = true;
    }

    // Lock camera & pedestal statically so only light & atmospheric depth respond
    camera.position.set(0, 0, TROPHY_CAM_Z);
    camera.lookAt(0, 0, 0);

    const { x: ptrX, y: ptrY, isInteracting: isPointerActive } = pointerRef.current;
    const clampedX = clampUnit(ptrX);
    const clampedY = clampUnit(ptrY);

    // Smoothly damped studio directional spotlight
    const lxTarget = isPointerActive
      ? clampedX * 0.98
      : Math.sin(timeRef.current * 0.42) * 0.56 + 0.14;
    const lyTarget = isPointerActive
      ? clampedY * 0.74 + 0.16
      : Math.cos(timeRef.current * 0.29) * 0.22 + 0.28;
    const lightDamp = dampFactor(4.8, delta);

    lightPosRef.current.x = THREE.MathUtils.lerp(
      lightPosRef.current.x,
      lxTarget,
      lightDamp
    );
    lightPosRef.current.y = THREE.MathUtils.lerp(
      lightPosRef.current.y,
      lyTarget,
      lightDamp
    );

    const targetEnergy = isPointerActive
      ? Math.min(1, Math.hypot(clampedX, clampedY) * 0.95 + 0.28)
      : 0;
    pointerEnergyRef.current = THREE.MathUtils.lerp(
      pointerEnergyRef.current,
      targetEnergy,
      dampFactor(3.8, delta)
    );

    // Continuously integrate pointer boost so specular acceleration never jumps backwards on exit
    orbitalPhaseBoostRef.current += pointerEnergyRef.current * delta * 0.46;

    const pDamp = dampFactor(4.2, delta);
    particleOffsetRef.current.x = THREE.MathUtils.lerp(
      particleOffsetRef.current.x,
      isPointerActive ? clampedX : Math.sin(timeRef.current * 0.24) * 0.22,
      pDamp
    );
    particleOffsetRef.current.y = THREE.MathUtils.lerp(
      particleOffsetRef.current.y,
      isPointerActive ? clampedY : Math.cos(timeRef.current * 0.19) * 0.14,
      pDamp
    );

    if (sculptureMatRef.current) {
      const u = sculptureMatRef.current.uniforms;
      u.uTime!.value = timeRef.current;
      u.uPedestalSweep!.value = stages.pedestalSweep;
      u.uEmeraldTravel!.value = stages.emeraldTravel;
      u.uSilverReveal!.value = stages.silverReveal;
      u.uSilverSweepPos!.value = stages.silverSweepPos;
      u.uOrbitalSweepA!.value = stages.orbitalSweepA;
      u.uOrbitalSweepB!.value = stages.orbitalSweepB;
      u.uCrownGlint!.value = stages.crownGlint;
      u.uCrownSweepPos!.value = stages.crownSweepPos;
      u.uPointerEnergy!.value = pointerEnergyRef.current;
      u.uOrbitalPhaseBoost!.value = orbitalPhaseBoostRef.current;
      (u.uLightPos!.value as THREE.Vector2).set(
        lightPosRef.current.x,
        lightPosRef.current.y
      );
    }

    if (floorMatRef.current) {
      // Stage 1 emerald floor reflection establishes base (0.00 - 0.40s), then settles softly
      const entranceGlow = 0.22 + stages.floorGlowBoot * 0.56 + stages.pedestalSweep * 0.12;
      const idleGlow =
        0.72 +
        Math.sin(timeRef.current * 0.92) * 0.05 +
        pointerEnergyRef.current * 0.09;
      floorMatRef.current.opacity = THREE.MathUtils.lerp(
        entranceGlow,
        idleGlow,
        stages.settleProgress
      );
    }
  });

  if (!textures || !shaderConfig) {
    return null;
  }

  const sizeSculpture = getSquareFrustumSize(0);
  const sizeFloor = getSquareFrustumSize(-0.06);

  return (
    <group>
      <TrophyAmbientParticles
        pointerOffsetRef={particleOffsetRef}
        timeRef={timeRef}
      />

      {/* Localized emerald/cyan exhibition floor bounce beneath grounded pedestal */}
      <mesh
        position={[0, -1.23, -0.06]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={2}
      >
        <planeGeometry args={[sizeFloor * 0.72, sizeFloor * 0.42]} />
        <meshBasicMaterial
          ref={floorMatRef}
          map={textures.floorGlow}
          transparent
          opacity={0.72}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Primary Multi-Mask Brushed Titanium Sculpture & Restored Spline Ribbons */}
      <mesh position={[0, 0, 0]} renderOrder={3}>
        <planeGeometry args={[sizeSculpture, sizeSculpture]} />
        <shaderMaterial ref={sculptureMatRef} args={[shaderConfig]} />
      </mesh>
    </group>
  );
}
