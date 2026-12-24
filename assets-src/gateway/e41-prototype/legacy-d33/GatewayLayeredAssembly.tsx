import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { SpatialPointerOffset } from '../../../../src/components/visualizations/shared/useSpatialPointer';
import { GatewayInteriorParticles } from './GatewayInteriorParticles';
import {
  computeEntranceStages,
  computeParallaxTarget,
  dampFactor,
  GATEWAY_CAM_Z,
  GATEWAY_LAYER_Z,
  getExactFrustumSize,
} from './gatewayMotion';
import {
  createArmourShaderConfig,
  createEmeraldFrameShaderConfig,
  createGroundFloorShaderConfig,
  createTunnelFrameShaderConfig,
  createVoidChamberShaderConfig,
} from './gatewayShaders';

interface GatewayTextureBundle {
  texA: THREE.Texture;
  texB: THREE.Texture;
  texC: THREE.Texture;
  texD: THREE.Texture;
  texH: THREE.Texture;
  masksEFG: THREE.Texture;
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

interface GatewayLayeredAssemblyProps {
  pointerRef: MutableRefObject<SpatialPointerOffset>;
  isCtaEngagedRef: MutableRefObject<boolean>;
  onLoaded: () => void;
  onContextLost: () => void;
}

export function GatewayLayeredAssembly({
  pointerRef,
  isCtaEngagedRef,
  onLoaded,
  onContextLost,
}: GatewayLayeredAssemblyProps) {
  const [bundle, setBundle] = useState<GatewayTextureBundle | null>(null);

  const armourMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const emeraldMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const tunnelMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const voidMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const groundMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const onLoadedRef = useRef(onLoaded);
  const onContextLostRef = useRef(onContextLost);

  const timeRef = useRef(0);
  const entranceElapsedRef = useRef(0);
  const entranceFinishedRef = useRef(false);
  const camPosRef = useRef({ x: 0, y: 0 });
  const lightPosRef = useRef({ x: -0.35, y: 0.3 });
  const ctaBoostRef = useRef(0);
  const ctaWaveRef = useRef(0);
  const particleEmergenceRef = useRef(0);

  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
    onContextLostRef.current = onContextLost;
  }, [onLoaded, onContextLost]);

  // Attach context-loss listener cleanly and ignore unmount cleanup events
  useEffect(() => {
    let mounted = true;
    const dom = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      if (mounted) {
        onContextLostRef.current();
      }
    };
    dom.addEventListener('webglcontextlost', handleLost, { passive: false });
    return () => {
      mounted = false;
      dom.removeEventListener('webglcontextlost', handleLost);
    };
  }, [gl]);

  // Route-lazy fetch & upload of optimized production gateway textures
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
        const loaded: GatewayTextureBundle = {
          texA: configureTexture(tA, true),
          texB: configureTexture(tB, true),
          texC: configureTexture(tC, true),
          texD: configureTexture(tD, true),
          texH: configureTexture(tH, true),
          masksEFG: configureTexture(tMasks, false),
        };

        if (cancelled) {
          Object.values(loaded).forEach((t) => t.dispose());
          return;
        }

        setBundle(loaded);
        onLoadedRef.current();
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
      if (!bundle) return;
      bundle.texA.dispose();
      bundle.texB.dispose();
      bundle.texC.dispose();
      bundle.texD.dispose();
      bundle.texH.dispose();
      bundle.masksEFG.dispose();
    };
  }, [bundle]);

  const shaderConfigs = useMemo(() => {
    if (!bundle) return null;
    return {
      armour: createArmourShaderConfig(bundle.texA, bundle.masksEFG),
      emerald: createEmeraldFrameShaderConfig(bundle.texB, bundle.masksEFG),
      tunnel: createTunnelFrameShaderConfig(bundle.texC, bundle.masksEFG),
      voidChamber: createVoidChamberShaderConfig(bundle.texD),
      ground: createGroundFloorShaderConfig(bundle.texH, bundle.masksEFG),
    };
  }, [bundle]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    timeRef.current += delta;

    // 1. Single-pass 1.55s entrance choreography
    if (!entranceFinishedRef.current) {
      entranceElapsedRef.current += delta;
    }
    const stages = computeEntranceStages(
      entranceFinishedRef.current ? 10 : entranceElapsedRef.current
    );
    if (stages.isSettled) {
      entranceFinishedRef.current = true;
    }
    particleEmergenceRef.current = stages.stage4Particles;

    // 2. Smooth inertial damping for pointer & touch-autonomous camera parallax
    const { x: ptrX, y: ptrY, isInteracting } = pointerRef.current;
    const parallax = computeParallaxTarget(ptrX, ptrY, isInteracting, timeRef.current);
    const camDamp = dampFactor(5.4, delta);

    camPosRef.current.x = THREE.MathUtils.lerp(camPosRef.current.x, parallax.camX, camDamp);
    camPosRef.current.y = THREE.MathUtils.lerp(camPosRef.current.y, parallax.camY, camDamp);
    camera.position.set(camPosRef.current.x, camPosRef.current.y, GATEWAY_CAM_Z);
    camera.lookAt(
      camPosRef.current.x * 0.86,
      camPosRef.current.y * 0.86,
      -1.0
    );

    // 3. Studio specular light sweeps across brushed metallic armour (cursor or slow touch orbit)
    const targetLightX = isInteracting
      ? ptrX * 0.78
      : Math.sin(timeRef.current * 0.37) * 0.42;
    const targetLightY = isInteracting
      ? 0.1 + ptrY * 0.52
      : 0.24 + Math.cos(timeRef.current * 0.29) * 0.18;
    const lightDamp = dampFactor(4.6, delta);

    lightPosRef.current.x = THREE.MathUtils.lerp(lightPosRef.current.x, targetLightX, lightDamp);
    lightPosRef.current.y = THREE.MathUtils.lerp(lightPosRef.current.y, targetLightY, lightDamp);

    // 4. Primary CTA engagement ("Join Coder's Hub" hover / keyboard focus)
    const ctaTarget = isCtaEngagedRef.current ? 1 : 0;
    const ctaDamp = dampFactor(isCtaEngagedRef.current ? 5.6 : 3.6, delta);
    ctaBoostRef.current = THREE.MathUtils.lerp(ctaBoostRef.current, ctaTarget, ctaDamp);

    if (ctaBoostRef.current > 0.02) {
      ctaWaveRef.current = (ctaWaveRef.current + delta * 0.72) % 1;
    } else {
      ctaWaveRef.current = 0;
    }

    // 5. Update shader uniforms imperatively (zero per-frame object allocations)
    if (armourMatRef.current) {
      armourMatRef.current.uniforms.uTime!.value = timeRef.current;
      armourMatRef.current.uniforms.uAwakenSweep!.value = stages.awakenSweep;
      (armourMatRef.current.uniforms.uLightPos!.value as THREE.Vector2).set(
        lightPosRef.current.x,
        lightPosRef.current.y
      );
      armourMatRef.current.uniforms.uCtaBoost!.value = ctaBoostRef.current;
    }

    if (emeraldMatRef.current) {
      emeraldMatRef.current.uniforms.uTime!.value = timeRef.current;
      emeraldMatRef.current.uniforms.uStage2Boost!.value = stages.stage2Boost;
      emeraldMatRef.current.uniforms.uCtaBoost!.value = ctaBoostRef.current;
      emeraldMatRef.current.uniforms.uCtaWavePhase!.value = ctaWaveRef.current;
    }

    if (tunnelMatRef.current) {
      tunnelMatRef.current.uniforms.uTime!.value = timeRef.current;
      tunnelMatRef.current.uniforms.uStage3Tunnel!.value = stages.stage3Tunnel;
      tunnelMatRef.current.uniforms.uCtaBoost!.value = ctaBoostRef.current;
      tunnelMatRef.current.uniforms.uCtaWavePhase!.value = ctaWaveRef.current;
    }

    if (voidMatRef.current) {
      voidMatRef.current.uniforms.uTime!.value = timeRef.current;
      voidMatRef.current.uniforms.uStage4Particles!.value = stages.stage4Particles;
      voidMatRef.current.uniforms.uCtaBoost!.value = ctaBoostRef.current;
    }

    if (groundMatRef.current) {
      groundMatRef.current.uniforms.uTime!.value = timeRef.current;
      groundMatRef.current.uniforms.uGroundSync!.value = stages.groundSync;
      groundMatRef.current.uniforms.uCtaBoost!.value = ctaBoostRef.current;
    }
  });

  if (!shaderConfigs) {
    return null;
  }

  const sizeD = getExactFrustumSize(GATEWAY_LAYER_Z.D_VOID);
  const sizeC = getExactFrustumSize(GATEWAY_LAYER_Z.C_TUNNEL);
  const sizeB = getExactFrustumSize(GATEWAY_LAYER_Z.B_EMERALD);
  const sizeH = getExactFrustumSize(GATEWAY_LAYER_Z.H_GROUND);
  const sizeA = getExactFrustumSize(GATEWAY_LAYER_Z.A_ARMOUR);

  return (
    <group>
      {/* Layer D: Deep Sanctuary Void */}
      <mesh position={[0, 0, GATEWAY_LAYER_Z.D_VOID]} renderOrder={1}>
        <planeGeometry args={sizeD} />
        <shaderMaterial ref={voidMatRef} args={[shaderConfigs.voidChamber]} />
      </mesh>

      {/* Genuine Z-Distributed Depth Particles Physically Occluded Behind Frames */}
      <GatewayInteriorParticles
        emergenceRef={particleEmergenceRef}
        ctaBoostRef={ctaBoostRef}
      />

      {/* Layer C: Recessed Tunnel Frames */}
      <mesh position={[0, 0, GATEWAY_LAYER_Z.C_TUNNEL]} renderOrder={3}>
        <planeGeometry args={sizeC} />
        <shaderMaterial ref={tunnelMatRef} args={[shaderConfigs.tunnel]} />
      </mesh>

      {/* Layer B: Primary Emerald Illuminated Archway */}
      <mesh position={[0, 0, GATEWAY_LAYER_Z.B_EMERALD]} renderOrder={4}>
        <planeGeometry args={sizeB} />
        <shaderMaterial ref={emeraldMatRef} args={[shaderConfigs.emerald]} />
      </mesh>

      {/* Layer H: Feathered Ground Reflection & Atmospheric Mist */}
      <mesh position={[0, 0, GATEWAY_LAYER_Z.H_GROUND]} renderOrder={6}>
        <planeGeometry args={sizeH} />
        <shaderMaterial ref={groundMatRef} args={[shaderConfigs.ground]} />
      </mesh>

      {/* Layer A: Grounded Outer Metallic Armour & Cyan Perimeter */}
      <mesh position={[0, 0, GATEWAY_LAYER_Z.A_ARMOUR]} renderOrder={7}>
        <planeGeometry args={sizeA} />
        <shaderMaterial ref={armourMatRef} args={[shaderConfigs.armour]} />
      </mesh>
    </group>
  );
}
