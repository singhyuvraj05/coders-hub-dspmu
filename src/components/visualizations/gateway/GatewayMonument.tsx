import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { SpatialPointerOffset } from '../shared/useSpatialPointer';
import {
  buildOrbitFilamentGeometry,
  buildShieldRingGeometry,
  buildVoidShapeGeometry,
  computeGatewayEntrance,
  computeParallaxTarget,
  dampFactor,
  GATEWAY_CAM_Z,
  GATEWAY_WORLD_H,
  GATEWAY_WORLD_W,
  POLY_HOLE_A,
  POLY_HOLE_B,
  POLY_HOLE_C,
  POLY_HOLE_D,
  POLY_OUTER,
  pxToWorld,
} from './gatewayGeometry';
import {
  createArmourFrontMaterial,
  createEmeraldArchMaterial,
  createFilamentMaterial,
  createFloorPoolMaterial,
  createGroundBackdropMaterial,
  createMistMaterial,
  createParticleMaterial,
  createTunnelBulkheadMaterial,
  createTunnelWallMaterial,
  createVoidChamberMaterial,
} from './gatewayShaders';

interface TextureSet {
  texA: THREE.Texture;
  texB: THREE.Texture;
  texC: THREE.Texture;
  texD: THREE.Texture;
  texH: THREE.Texture;
  masks: THREE.Texture;
}

function configureTex(tex: THREE.Texture, isColor: boolean): THREE.Texture {
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 31.7) * 43758.5453123;
  return x - Math.floor(x);
}

const INNER_PARTICLES = 48;
const OUTER_PARTICLES = 16;

interface GatewayMonumentProps {
  pointerRef: MutableRefObject<SpatialPointerOffset>;
  isCtaEngagedRef: MutableRefObject<boolean>;
  isActive: boolean;
  onLoaded: () => void;
  onContextLost: () => void;
}

export function GatewayMonument({
  pointerRef,
  isCtaEngagedRef,
  isActive,
  onLoaded,
  onContextLost,
}: GatewayMonumentProps) {
  const [textures, setTextures] = useState<TextureSet | null>(null);
  const camera = useThree((s) => s.camera);
  const dpr = useThree((s) => s.viewport.dpr);
  const invalidate = useThree((s) => s.invalidate);

  const timeRef = useRef(0);
  const entranceElapsedRef = useRef(0);
  const entranceDoneRef = useRef(false);
  const renderedFramesRef = useRef(0);
  const readyNotifiedRef = useRef(false);
  const camRef = useRef({ x: 0, y: 0 });
  const lightRef = useRef({ x: -0.35, y: 0.25 });
  const ctaBoostRef = useRef(0);
  const wavePhaseRef = useRef(0);

  const onLoadedRef = useRef(onLoaded);
  const onContextLostRef = useRef(onContextLost);

  const innerPtsRef = useRef<THREE.Points | null>(null);
  const outerPtsRef = useRef<THREE.Points | null>(null);
  const mist1MeshRef = useRef<THREE.Mesh | null>(null);
  const mist2MeshRef = useRef<THREE.Mesh | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
    onContextLostRef.current = onContextLost;
  }, [onLoaded, onContextLost]);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();

    Promise.all([
      loader.loadAsync('/assets/gateway/layer-a-armour.png'),
      loader.loadAsync('/assets/gateway/layer-b-emerald.png'),
      loader.loadAsync('/assets/gateway/layer-c-tunnel.png'),
      loader.loadAsync('/assets/gateway/layer-d-void.png'),
      loader.loadAsync('/assets/gateway/layer-h-ground.png'),
      loader.loadAsync('/assets/gateway/masks-efg.png'),
    ])
      .then(([tA, tB, tC, tD, tH, tMasks]) => {
        const set: TextureSet = {
          texA: configureTex(tA, true),
          texB: configureTex(tB, true),
          texC: configureTex(tC, true),
          texD: configureTex(tD, true),
          texH: configureTex(tH, true),
          masks: configureTex(tMasks, false),
        };
        if (cancelled) {
          Object.values(set).forEach((t) => t.dispose());
          return;
        }
        setTextures(set);
      })
      .catch(() => {
        if (!cancelled) {
          onContextLostRef.current();
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (!textures) return;
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  const geometries = useMemo(() => {
    const ringA = buildShieldRingGeometry(POLY_OUTER, POLY_HOLE_A, 0.26, 0.032, 0.016, 3);
    const ringB = buildShieldRingGeometry(POLY_HOLE_A, POLY_HOLE_B, 0.52, 0.008, 0.004, 2);
    const ringC = buildShieldRingGeometry(POLY_HOLE_B, POLY_HOLE_C, 0.62, 0.006, 0.003, 1);
    const ringD = buildShieldRingGeometry(POLY_HOLE_C, POLY_HOLE_D, 0.72, 0, 0, 1);
    const voidGeo = buildVoidShapeGeometry(POLY_HOLE_B);
    const orbit1 = buildOrbitFilamentGeometry(1.42, 0.64, -0.32, 0.42, 0.02, 0.0044);
    const orbit2 = buildOrbitFilamentGeometry(1.18, 0.56, 0.48, -0.36, -0.06, 0.0036);

    const inPos = new Float32Array(INNER_PARTICLES * 3);
    const inAnchor = new Float32Array(INNER_PARTICLES * 2);
    const inSpeed = new Float32Array(INNER_PARTICLES);
    const inScale = new Float32Array(INNER_PARTICLES);
    const inColor = new Float32Array(INNER_PARTICLES * 3);

    for (let i = 0; i < INNER_PARTICLES; i++) {
      const a = seededRand(i * 5 + 1) * Math.PI * 2;
      const r = 0.14 + 0.86 * Math.sqrt(seededRand(i * 5 + 2));
      const ax = Math.cos(a) * r * 0.42;
      const ay = Math.sin(a) * r * 0.5 - 0.02;
      const z = -1.56 + seededRand(i * 5 + 3) * 1.58;
      inAnchor[i * 2] = ax;
      inAnchor[i * 2 + 1] = ay;
      inPos[i * 3] = ax;
      inPos[i * 3 + 1] = ay;
      inPos[i * 3 + 2] = z;
      inSpeed[i] = 0.15 + seededRand(i * 7 + 2) * 0.23;
      inScale[i] = 7.5 + seededRand(i * 5 + 4) * 9.5;
      const cyan = seededRand(i * 11 + 3) > 0.72;
      inColor[i * 3] = cyan ? 0.12 : 0.1;
      inColor[i * 3 + 1] = cyan ? 0.78 : 0.9;
      inColor[i * 3 + 2] = cyan ? 0.94 : 0.48;
    }

    const innerPtsGeo = new THREE.BufferGeometry();
    innerPtsGeo.setAttribute('position', new THREE.BufferAttribute(inPos, 3));
    innerPtsGeo.setAttribute('aScale', new THREE.BufferAttribute(inScale, 1));
    innerPtsGeo.setAttribute('aColor', new THREE.BufferAttribute(inColor, 3));

    const outPos = new Float32Array(OUTER_PARTICLES * 3);
    const outScale = new Float32Array(OUTER_PARTICLES);
    const outColor = new Float32Array(OUTER_PARTICLES * 3);
    for (let i = 0; i < OUTER_PARTICLES; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      outPos[i * 3] = side * (1.22 + seededRand(i * 9 + 1) * 0.45);
      outPos[i * 3 + 1] = (seededRand(i * 9 + 2) - 0.5) * 1.65;
      outPos[i * 3 + 2] = 0.1 + (seededRand(i * 9 + 3) - 0.5) * 0.22;
      outScale[i] = 13 + seededRand(i * 9 + 4) * 12;
      const cyan = i % 3 === 0;
      outColor[i * 3] = cyan ? 0.12 : 0.1;
      outColor[i * 3 + 1] = cyan ? 0.78 : 0.92;
      outColor[i * 3 + 2] = cyan ? 0.96 : 0.46;
    }
    const outerPtsGeo = new THREE.BufferGeometry();
    outerPtsGeo.setAttribute('position', new THREE.BufferAttribute(outPos, 3));
    outerPtsGeo.setAttribute('aScale', new THREE.BufferAttribute(outScale, 1));
    outerPtsGeo.setAttribute('aColor', new THREE.BufferAttribute(outColor, 3));

    return {
      ringA,
      ringB,
      ringC,
      ringD,
      voidGeo,
      orbit1,
      orbit2,
      innerPtsGeo,
      inAnchor,
      inSpeed,
      outerPtsGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      geometries.ringA.dispose();
      geometries.ringB.dispose();
      geometries.ringC.dispose();
      geometries.ringD.dispose();
      geometries.voidGeo.dispose();
      geometries.orbit1.dispose();
      geometries.orbit2.dispose();
      geometries.innerPtsGeo.dispose();
      geometries.outerPtsGeo.dispose();
    };
  }, [geometries]);

  const mats = useMemo(() => {
    if (!textures) return null;

    const sideA = new THREE.MeshStandardMaterial({
      color: '#4e605d',
      metalness: 0.88,
      roughness: 0.22,
      emissive: '#0a242b',
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    });

    return {
      frontA: createArmourFrontMaterial(textures.texA, textures.masks),
      frontB: createEmeraldArchMaterial(textures.texB, textures.masks),
      frontC: createTunnelBulkheadMaterial(textures.texC, textures.masks),
      voidMat: createVoidChamberMaterial(textures.texD),
      mist1: createMistMaterial(new THREE.Color('#04211a'), 0.08, 7.5),
      mist2: createMistMaterial(new THREE.Color('#02120e'), 0.07, 5.2),
      groundBackdrop: createGroundBackdropMaterial(textures.texH),
      floorPool: createFloorPoolMaterial(),
      filament1: createFilamentMaterial(true),
      filament2: createFilamentMaterial(false),
      innerPtsMat: createParticleMaterial(false),
      outerPtsMat: createParticleMaterial(true),
      sideA,
      sideB: createTunnelWallMaterial('#0d1916', 0.42, 0.18),
      sideC: createTunnelWallMaterial('#0c1312', 0.18, 0.16),
      sideD: createTunnelWallMaterial('#040707', 0.04, 0.08),
    };
  }, [textures]);

  const matsRef = useRef<typeof mats>(null);

  useEffect(() => {
    matsRef.current = mats;
    return () => {
      matsRef.current = null;
      if (!mats) return;
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  // Kick demand-loop render frames once textures upload so Frame 0 displays cleanly
  useEffect(() => {
    if (mats && !readyNotifiedRef.current) {
      invalidate();
    }
  }, [mats, invalidate]);

  useFrame((_, rawDelta) => {
    const activeMats = matsRef.current;
    if (!activeMats) return;

    // Defer poster swap until 2 lit WebGL frames have painted
    if (!readyNotifiedRef.current) {
      renderedFramesRef.current += 1;
      if (renderedFramesRef.current < 2) {
        invalidate();
      } else {
        readyNotifiedRef.current = true;
        onLoadedRef.current();
      }
    }

    const delta = isActive ? Math.min(rawDelta, 0.05) : 0;
    if (isActive) {
      timeRef.current += delta;
      if (!entranceDoneRef.current) {
        entranceElapsedRef.current += delta;
      }
    }

    const ent = computeGatewayEntrance(
      entranceDoneRef.current ? 10 : entranceElapsedRef.current
    );
    if (ent.isSettled) {
      entranceDoneRef.current = true;
    }

    const { x: ptrX, y: ptrY, isInteracting } = pointerRef.current;
    const parallax = computeParallaxTarget(
      ptrX,
      ptrY,
      isInteracting,
      timeRef.current
    );
    const camDamp = isActive ? dampFactor(5.4, delta) : 0;

    camRef.current.x = THREE.MathUtils.lerp(camRef.current.x, parallax.camX, camDamp);
    camRef.current.y = THREE.MathUtils.lerp(camRef.current.y, parallax.camY, camDamp);
    camera.position.set(camRef.current.x, camRef.current.y, GATEWAY_CAM_Z);
    camera.lookAt(camRef.current.x * 0.12, camRef.current.y * 0.12 - 0.04, -0.82);

    const tLightX = isInteracting ? ptrX * 0.94 : Math.sin(timeRef.current * 0.55) * 0.55;
    const tLightY = isInteracting
      ? 0.1 + ptrY * 0.55
      : 0.25 + Math.cos(timeRef.current * 0.41) * 0.22;
    lightRef.current.x = THREE.MathUtils.lerp(lightRef.current.x, tLightX, camDamp);
    lightRef.current.y = THREE.MathUtils.lerp(lightRef.current.y, tLightY, camDamp);
    if (keyLightRef.current) {
      keyLightRef.current.position.set(
        lightRef.current.x * 4.6,
        lightRef.current.y * 3.5 + 1.6,
        4.2
      );
    }

    const ctaTarget = isCtaEngagedRef.current ? 1 : 0;
    const ctaDamp = isActive ? dampFactor(isCtaEngagedRef.current ? 5.6 : 3.6, delta) : 0;
    ctaBoostRef.current = THREE.MathUtils.lerp(ctaBoostRef.current, ctaTarget, ctaDamp);
    if (ctaBoostRef.current > 0.02 && isActive) {
      wavePhaseRef.current = (wavePhaseRef.current + delta * 0.9) % 1;
    } else if (ctaBoostRef.current <= 0.02) {
      wavePhaseRef.current = 0;
    }

    activeMats.frontA.uniforms.uTime!.value = timeRef.current;
    activeMats.frontA.uniforms.uCyanSweep!.value = ent.cyanSweep;
    activeMats.frontA.uniforms.uArmorSweep!.value = ent.armorSweep;
    (activeMats.frontA.uniforms.uLight!.value as THREE.Vector2).set(
      lightRef.current.x,
      lightRef.current.y
    );
    activeMats.frontA.uniforms.uCta!.value = ctaBoostRef.current;

    activeMats.frontB.uniforms.uTime!.value = timeRef.current;
    activeMats.frontB.uniforms.uBoost!.value = ent.emeraldArch;
    activeMats.frontB.uniforms.uCta!.value = ctaBoostRef.current;
    activeMats.frontB.uniforms.uWave!.value = wavePhaseRef.current;

    activeMats.frontC.uniforms.uTime!.value = timeRef.current;
    activeMats.frontC.uniforms.uCascade!.value = ent.tunnelDepth;
    activeMats.frontC.uniforms.uCta!.value = ctaBoostRef.current;
    activeMats.frontC.uniforms.uWave!.value = wavePhaseRef.current;

    activeMats.voidMat.uniforms.uTime!.value = timeRef.current;
    activeMats.voidMat.uniforms.uCta!.value = ctaBoostRef.current;

    activeMats.groundBackdrop.uniforms.uTime!.value = timeRef.current;
    activeMats.groundBackdrop.uniforms.uGround!.value = ent.floor;
    activeMats.groundBackdrop.uniforms.uCta!.value = ctaBoostRef.current;

    activeMats.floorPool.uniforms.uTime!.value = timeRef.current;
    activeMats.floorPool.uniforms.uGround!.value = ent.floor;
    activeMats.floorPool.uniforms.uCta!.value = ctaBoostRef.current;

    activeMats.filament1.uniforms.uTime!.value = timeRef.current;
    activeMats.filament1.uniforms.uCta!.value = ctaBoostRef.current;
    activeMats.filament1.uniforms.uSweep!.value = ent.filamentSweep;

    activeMats.filament2.uniforms.uTime!.value = timeRef.current;
    activeMats.filament2.uniforms.uCta!.value = ctaBoostRef.current;
    activeMats.filament2.uniforms.uSweep!.value = ent.filamentSweep;

    activeMats.sideA.emissiveIntensity =
      0.2 + ent.cyanSweep * 0.16 + ctaBoostRef.current * 0.28;

    for (const [wall, boost] of [
      [activeMats.sideB, ent.emeraldArch],
      [activeMats.sideC, ent.tunnelDepth * 0.55],
      [activeMats.sideD, ent.tunnelDepth * 0.22],
    ] as const) {
      (wall.uniforms.uLightDir!.value as THREE.Vector2).set(
        lightRef.current.x,
        lightRef.current.y
      );
      wall.uniforms.uBoost!.value = boost;
      wall.uniforms.uCta!.value = ctaBoostRef.current;
      wall.uniforms.uTime!.value = timeRef.current;
    }

    activeMats.mist1.uniforms.uTime!.value = timeRef.current;
    activeMats.mist1.uniforms.uCta!.value = ctaBoostRef.current;
    activeMats.mist2.uniforms.uTime!.value = timeRef.current + 3.4;
    activeMats.mist2.uniforms.uCta!.value = ctaBoostRef.current;

    if (isActive && mist1MeshRef.current) {
      mist1MeshRef.current.position.x = Math.sin(timeRef.current * 0.32) * 0.05;
    }
    if (isActive && mist2MeshRef.current) {
      mist2MeshRef.current.position.x = Math.cos(timeRef.current * 0.27) * 0.07;
    }

    activeMats.innerPtsMat.uniforms.uPixelRatio!.value = dpr;
    activeMats.innerPtsMat.uniforms.uOpacity!.value =
      ent.particleSurge * (0.6 + ctaBoostRef.current * 0.24);
    activeMats.outerPtsMat.uniforms.uPixelRatio!.value = dpr;
    activeMats.outerPtsMat.uniforms.uOpacity!.value =
      ent.particleSurge * (0.5 + ctaBoostRef.current * 0.18);

    if (isActive) {
      const velScale = 1 + ctaBoostRef.current * 1.45;
      const innerPts = innerPtsRef.current;
      if (innerPts) {
        const attr = innerPts.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < INNER_PARTICLES; i++) {
          let z = attr.getZ(i) - (geometries.inSpeed[i] ?? 0.2) * velScale * delta;
          if (z < -1.56) z = 0.02;
          const depthT = 1 - (z + 1.56) / 1.58;
          const funnel = 1 - depthT * 0.44;
          attr.setXYZ(
            i,
            (geometries.inAnchor[i * 2] ?? 0) * funnel,
            (geometries.inAnchor[i * 2 + 1] ?? 0) * funnel,
            z
          );
        }
        attr.needsUpdate = true;
      }

      const outerPts = outerPtsRef.current;
      if (outerPts) {
        const attr = outerPts.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < OUTER_PARTICLES; i++) {
          let ny = attr.getY(i) + delta * (0.042 + ctaBoostRef.current * 0.04);
          if (ny > 0.85) ny = -0.85;
          attr.setY(i, ny);
        }
        attr.needsUpdate = true;
      }
    }
  });

  if (!mats) return null;

  const floorY = pxToWorld(599.5, 821)[1] - 0.01;

  return (
    <group>
      {/* Crisp exterior titanium lighting + single attenuated emerald threshold light */}
      <ambientLight intensity={0.22} color="#b7d2c8" />
      <directionalLight
        ref={keyLightRef}
        position={[-1.6, 2.4, 4.2]}
        intensity={2.65}
        color="#eef6f2"
      />
      <directionalLight position={[2.6, 1.4, 3.8]} intensity={1.35} color="#cce0dd" />
      <pointLight
        position={[0, 0.05, -0.14]}
        intensity={1.55}
        distance={1.65}
        decay={2.2}
        color="#00E599"
      />

      {/* Feathered ground & atmosphere backing behind the monument */}
      <mesh position={[0, 0, -0.2]} renderOrder={0}>
        <planeGeometry args={[GATEWAY_WORLD_W * 1.06, GATEWAY_WORLD_H * 1.06]} />
        <primitive object={mats.groundBackdrop} attach="material" />
      </mesh>

      {/* Localized reflective floor plane under the three grounded contact feet */}
      <mesh position={[0, floorY, -0.2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[3.6, 2.4]} />
        <primitive object={mats.floorPool} attach="material" />
      </mesh>

      {/* Deep Sanctuary Void Backing sealing all oblique viewing angles */}
      <mesh geometry={geometries.voidGeo} position={[0, 0, -1.78]}>
        <primitive object={mats.voidMat} attach="material" />
      </mesh>

      {/* Subtle feathered atmospheric mist veils descending into dark obsidian */}
      <mesh ref={mist2MeshRef} position={[0, -0.02, -1.32]} renderOrder={1}>
        <planeGeometry args={[1.5, 1.66]} />
        <primitive object={mats.mist2} attach="material" />
      </mesh>
      <mesh ref={mist1MeshRef} position={[0, -0.04, -0.78]} renderOrder={1}>
        <planeGeometry args={[1.34, 1.48]} />
        <primitive object={mats.mist1} attach="material" />
      </mesh>

      {/* Volumetric interior particle funnel */}
      <points ref={innerPtsRef} geometry={geometries.innerPtsGeo} renderOrder={2}>
        <primitive object={mats.innerPtsMat} attach="material" />
      </points>

      {/* Ring D — Deep Obsidian-Steel Vault Sleeve (z: -1.04 -> -1.76) */}
      <mesh geometry={geometries.ringD} position={[0, 0, -1.04]}>
        <primitive object={mats.sideD} attach="material-0" />
        <primitive object={mats.sideD} attach="material-1" />
      </mesh>

      {/* Ring C — Subordinate Dark Metallic Tunnel Bulkhead (z: -0.58 -> -1.20) */}
      <mesh geometry={geometries.ringC} position={[0, 0, -0.58]}>
        <primitive object={mats.frontC} attach="material-0" />
        <primitive object={mats.sideC} attach="material-1" />
      </mesh>

      {/* Ring B — Single Dominant Emerald Entrance Arch & Receding Wall (z: -0.18 -> -0.70) */}
      <mesh geometry={geometries.ringB} position={[0, 0, -0.18]}>
        <primitive object={mats.frontB} attach="material-0" />
        <primitive object={mats.sideB} attach="material-1" />
      </mesh>

      {/* Ring A — Outer Brushed-Titanium Armour with Physical Bevels (z: +0.06 -> -0.20) */}
      <mesh geometry={geometries.ringA} position={[0, 0, 0.06]}>
        <primitive object={mats.frontA} attach="material-0" />
        <primitive object={mats.sideA} attach="material-1" />
      </mesh>

      {/* Hairline 3D Orbital Filament Tubes with Traveling Highlights */}
      <mesh geometry={geometries.orbit1} renderOrder={6}>
        <primitive object={mats.filament1} attach="material" />
      </mesh>
      <mesh geometry={geometries.orbit2} renderOrder={6}>
        <primitive object={mats.filament2} attach="material" />
      </mesh>

      {/* Sparse Foreground Ambient Flank Particles */}
      <points ref={outerPtsRef} geometry={geometries.outerPtsGeo} renderOrder={7}>
        <primitive object={mats.outerPtsMat} attach="material" />
      </points>
    </group>
  );
}
