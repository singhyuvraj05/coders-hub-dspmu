import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GATEWAY_LAYER_Z } from './gatewayMotion';

interface GatewayInteriorParticlesProps {
  emergenceRef: MutableRefObject<number>;
  ctaBoostRef: MutableRefObject<number>;
}

const INTERIOR_COUNT = 28;
const OUTER_WISP_COUNT = 14;

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 31.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Genuine Z-depth-distributed Three.js particle fields:
 * 1) Interior sanctuary stream moving inward along -Z behind recessed frames with
 *    perspective size attenuation and smooth entry/vanishing alpha envelopes.
 * 2) Sparse foreground ambient specks floating gently beside the grounded flanks.
 */
export function GatewayInteriorParticles({
  emergenceRef,
  ctaBoostRef,
}: GatewayInteriorParticlesProps) {
  const innerPointsRef = useRef<THREE.Points | null>(null);
  const innerMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const outerPointsRef = useRef<THREE.Points | null>(null);
  const outerMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const dpr = useThree((state) => state.viewport.dpr);

  const particleData = useMemo(() => {
    const innerPos = new Float32Array(INTERIOR_COUNT * 3);
    const innerAnchorXY = new Float32Array(INTERIOR_COUNT * 2);
    const innerScale = new Float32Array(INTERIOR_COUNT);
    const innerSpeed = new Float32Array(INTERIOR_COUNT);
    const innerColor = new Float32Array(INTERIOR_COUNT * 3);

    for (let i = 0; i < INTERIOR_COUNT; i++) {
      // Constrain inside the octagonal shield aperture taper with wider atmospheric spread
      const angle = seededRand(i * 5 + 1) * Math.PI * 2;
      const radial = 0.22 + 0.78 * Math.sqrt(seededRand(i * 5 + 2));
      const ax = Math.cos(angle) * radial * 0.34;
      const ay = Math.sin(angle) * radial * 0.42 - 0.08;
      const z =
        GATEWAY_LAYER_Z.PARTICLES_INNER_MIN +
        seededRand(i * 5 + 3) *
          (GATEWAY_LAYER_Z.PARTICLES_INNER_MAX - GATEWAY_LAYER_Z.PARTICLES_INNER_MIN);

      innerAnchorXY[i * 2] = ax;
      innerAnchorXY[i * 2 + 1] = ay;
      innerPos[i * 3] = ax;
      innerPos[i * 3 + 1] = ay;
      innerPos[i * 3 + 2] = z;

      innerScale[i] = 7 + seededRand(i * 5 + 4) * 9.5;
      innerSpeed[i] = 0.045 + seededRand(i * 7 + 2) * 0.05;

      const isCyan = seededRand(i * 11 + 3) > 0.72;
      // Linear-space particle colors matching Digital Cyan & Electric Emerald after #include <colorspace_fragment>
      innerColor[i * 3] = isCyan ? 0.14 : 0.12;
      innerColor[i * 3 + 1] = isCyan ? 0.76 : 0.92;
      innerColor[i * 3 + 2] = isCyan ? 0.96 : 0.48;
    }

    const innerGeo = new THREE.BufferGeometry();
    innerGeo.setAttribute('position', new THREE.BufferAttribute(innerPos, 3));
    innerGeo.setAttribute('aScale', new THREE.BufferAttribute(innerScale, 1));
    innerGeo.setAttribute('aColor', new THREE.BufferAttribute(innerColor, 3));

    const outerPos = new Float32Array(OUTER_WISP_COUNT * 3);
    const outerScale = new Float32Array(OUTER_WISP_COUNT);
    const outerColor = new Float32Array(OUTER_WISP_COUNT * 3);

    for (let i = 0; i < OUTER_WISP_COUNT; i++) {
      // Place strictly outside center silhouette flanks so they complement baked dust sparingly
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (1.28 + seededRand(i * 9 + 1) * 0.48);
      const y = (seededRand(i * 9 + 2) - 0.52) * 1.45;
      const z = GATEWAY_LAYER_Z.PARTICLES_OUTER + (seededRand(i * 9 + 3) - 0.5) * 0.1;

      outerPos[i * 3] = x;
      outerPos[i * 3 + 1] = y;
      outerPos[i * 3 + 2] = z;
      outerScale[i] = 14 + seededRand(i * 9 + 4) * 14;

      const isCyan = i % 3 === 0;
      outerColor[i * 3] = isCyan ? 0.12 : 0.1;
      outerColor[i * 3 + 1] = isCyan ? 0.74 : 0.9;
      outerColor[i * 3 + 2] = isCyan ? 0.95 : 0.42;
    }

    const outerGeo = new THREE.BufferGeometry();
    outerGeo.setAttribute('position', new THREE.BufferAttribute(outerPos, 3));
    outerGeo.setAttribute('aScale', new THREE.BufferAttribute(outerScale, 1));
    outerGeo.setAttribute('aColor', new THREE.BufferAttribute(outerColor, 3));

    return { innerGeo, innerAnchorXY, innerSpeed, outerGeo };
  }, []);

  useEffect(() => {
    return () => {
      particleData.innerGeo.dispose();
      particleData.outerGeo.dispose();
    };
  }, [particleData]);

  const innerShaderArgs = useMemo<THREE.ShaderMaterialParameters>(
    () => ({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0 },
        uZMin: { value: GATEWAY_LAYER_Z.PARTICLES_INNER_MIN },
        uZMax: { value: GATEWAY_LAYER_Z.PARTICLES_INNER_MAX },
      },
      vertexShader: /* glsl */ `
        attribute float aScale;
        attribute vec3 aColor;
        uniform float uPixelRatio;
        uniform float uZMin;
        uniform float uZMax;
        varying vec3 vColor;
        varying float vDepthAlpha;

        void main() {
          vColor = aColor;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aScale * uPixelRatio / max(1.0, -mvPosition.z);

          float normZ = clamp((position.z - uZMin) / max(0.001, (uZMax - uZMin)), 0.0, 1.0);
          // Smooth emergence near front frame and soft vanish near deep center void
          float fadeIn = smoothstep(1.0, 0.76, normZ);
          float fadeOut = smoothstep(0.0, 0.34, normZ);
          vDepthAlpha = fadeIn * fadeOut;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vDepthAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float glow = pow(1.0 - dist * 2.0, 1.8);
          float alpha = glow * vDepthAlpha * uOpacity;
          gl_FragColor = vec4(vColor, alpha);
          #include <colorspace_fragment>
        }
      `,
    }),
    []
  );

  const outerShaderArgs = useMemo<THREE.ShaderMaterialParameters>(
    () => ({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute float aScale;
        attribute vec3 aColor;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vEdgeAlpha;

        void main() {
          vColor = aColor;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aScale * uPixelRatio / max(1.0, -mvPosition.z);
          vEdgeAlpha = smoothstep(0.9, 0.55, abs(position.y));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vEdgeAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float glow = pow(1.0 - dist * 2.0, 2.0);
          gl_FragColor = vec4(vColor, glow * vEdgeAlpha * uOpacity);
          #include <colorspace_fragment>
        }
      `,
    }),
    []
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const emergence = emergenceRef.current;
    const ctaBoost = ctaBoostRef.current;
    const velocityScale = 1 + ctaBoost * 1.45;

    if (innerMatRef.current) {
      innerMatRef.current.uniforms.uPixelRatio!.value = dpr;
      innerMatRef.current.uniforms.uOpacity!.value =
        emergence * (0.52 + ctaBoost * 0.24);
    }

    if (outerMatRef.current) {
      outerMatRef.current.uniforms.uPixelRatio!.value = dpr;
      outerMatRef.current.uniforms.uOpacity!.value =
        emergence * (0.52 + ctaBoost * 0.18);
    }

    // Move interior particles inward toward vanishing core along -Z with perspective funnel convergence
    const innerPts = innerPointsRef.current;
    if (innerPts) {
      const posAttr = innerPts.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      const zMin = GATEWAY_LAYER_Z.PARTICLES_INNER_MIN;
      const zMax = GATEWAY_LAYER_Z.PARTICLES_INNER_MAX;
      const span = zMax - zMin;

      for (let i = 0; i < INTERIOR_COUNT; i++) {
        let nextZ =
          posAttr.getZ(i) -
          (particleData.innerSpeed[i] ?? 0.06) * velocityScale * delta;
        if (nextZ < zMin) {
          nextZ = zMax;
        }
        // Subtle inward funnel convergence as particles approach vanishing region
        const depthT = 1 - (nextZ - zMin) / span; // 0 at entry, 1 at vanishing core
        const funnel = 1 - depthT * 0.34;
        const ax = (particleData.innerAnchorXY[i * 2] ?? 0) * funnel;
        const ay =
          (particleData.innerAnchorXY[i * 2 + 1] ?? 0) * funnel - depthT * 0.02;

        posAttr.setXYZ(i, ax, ay, nextZ);
      }
      posAttr.needsUpdate = true;
    }

    // Gentle upward ambient drift on outer wisps
    const outerPts = outerPointsRef.current;
    if (outerPts) {
      const posAttr = outerPts.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      for (let i = 0; i < OUTER_WISP_COUNT; i++) {
        let ny = posAttr.getY(i) + delta * (0.028 + ctaBoost * 0.02);
        if (ny > 0.78) {
          ny = -0.78;
        }
        posAttr.setY(i, ny);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      <points
        ref={innerPointsRef}
        geometry={particleData.innerGeo}
        renderOrder={2}
      >
        <shaderMaterial ref={innerMatRef} args={[innerShaderArgs]} />
      </points>
      <points
        ref={outerPointsRef}
        geometry={particleData.outerGeo}
        renderOrder={8}
      >
        <shaderMaterial ref={outerMatRef} args={[outerShaderArgs]} />
      </points>
    </group>
  );
}
