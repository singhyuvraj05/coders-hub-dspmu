import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  buildOrbitFilamentGeometry,
  buildShieldRingGeometry,
  buildVoidShapeGeometry,
  computeGateway3DEntrance,
  GATEWAY_3D_CAM_Z,
  GATEWAY_3D_MAX_CAM_X,
  GATEWAY_3D_MAX_CAM_Y,
  GATEWAY_WORLD_H,
  GATEWAY_WORLD_W,
  POLY_HOLE_A,
  POLY_HOLE_B,
  POLY_HOLE_C,
  POLY_HOLE_D,
  POLY_OUTER,
  pxToWorld,
} from './gateway3dGeometry';

const SHARED_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WALL_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

function createTunnelWallMaterial(
  baseMetalHex: string,
  bounceScale: number,
  specScale: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uBaseColor: { value: new THREE.Color(baseMetalHex) },
      uBounceScale: { value: bounceScale },
      uSpecScale: { value: specScale },
      uLightDir: { value: new THREE.Vector2(-0.35, 0.25) },
      uBoost: { value: 0 },
      uCta: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: WALL_VERT,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform float uBounceScale;
      uniform float uSpecScale;
      uniform vec2 uLightDir;
      uniform float uBoost;
      uniform float uCta;
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        // Continuous exponential lighting falloff behind the single dominant emerald threshold (z = -0.18)
        float depthT = clamp((-0.16 - vWorldPos.z) / 1.56, 0.0, 1.0);
        float zFalloff = exp(-depthT * 3.15);

        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);

        // Light enters from the primary emerald entrance arch rather than glowing uniformly from each ring
        vec3 archLightPos = vec3(uLightDir.x * 0.28, uLightDir.y * 0.22 + 0.06, -0.08);
        vec3 L = normalize(archLightPos - vWorldPos);
        float archFace = 0.22 + 0.78 * max(0.0, dot(N, L));

        // Perspective-dependent grazing metallic rim highlight + ambient-occlusion crease near rib steps
        float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.5);
        float facing = clamp(abs(dot(N, V)), 0.0, 1.0);
        float ao = mix(0.45, 1.0, smoothstep(0.0, 0.65, facing + zFalloff * 0.35));

        // Subtle machined titanium panel brushing & structural bulkhead seams along Z
        float brush = 0.86 + 0.14 * sin(vWorldPos.z * 74.0 + vWorldPos.y * 12.0);
        float seam = smoothstep(0.0, 0.025, abs(fract((vWorldPos.z + 0.18) * 3.8) - 0.5));
        float ribMask = mix(0.48, 1.0, seam);

        // Crisp dark brushed gunmetal base receding steeply into obsidian-pine
        vec3 metal = uBaseColor * brush * ribMask * ao * (0.28 + 0.72 * zFalloff);

        // Subtle emerald bounce illumination confined near the primary entrance arch
        float breath = 0.88 + 0.12 * sin(uTime * 1.05 - depthT * 2.4);
        vec3 bounce =
          vec3(0.01, 0.76, 0.44) *
          uBounceScale *
          zFalloff *
          archFace *
          brush *
          breath *
          (0.38 + uBoost * 0.34 + uCta * 0.28);

        // Restrained cool-titanium grazing reflection that reveals 3D depth as the visitor turns
        vec3 specRim =
          vec3(0.46, 0.62, 0.60) *
          uSpecScale *
          fresnel *
          (0.18 + 0.82 * zFalloff) *
          ribMask *
          (0.45 + 0.55 * archFace);

        vec3 outColor = metal + bounce + specRim;
        // Fade deep tunnel cleanly toward mysterious obsidian-pine
        vec3 fogCol = vec3(0.008, 0.02, 0.016);
        outColor = mix(fogCol, outColor, smoothstep(1.0, 0.12, depthT));

        gl_FragColor = vec4(clamp(outColor, 0.0, 1.0), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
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

interface TextureSet {
  texA: THREE.Texture;
  texB: THREE.Texture;
  texC: THREE.Texture;
  texD: THREE.Texture;
  texH: THREE.Texture;
  masks: THREE.Texture;
}

export interface GatewayTelemetry {
  yawDeg: number;
  pitchDeg: number;
  fps: number;
  ctaBoost: number;
}

export interface Gateway3DMonumentProps {
  pointerRef: MutableRefObject<{ x: number; y: number; active: boolean }>;
  ctaEngagedRef: MutableRefObject<boolean>;
  entranceToken: number;
  reducedMotion: boolean;
  onTelemetry?: (t: GatewayTelemetry) => void;
  onReady?: () => void;
}

const INNER_PARTICLES = 48;
const OUTER_PARTICLES = 16;

export function Gateway3DMonument({
  pointerRef,
  ctaEngagedRef,
  entranceToken,
  reducedMotion,
  onTelemetry,
  onReady,
}: Gateway3DMonumentProps) {
  const [textures, setTextures] = useState<TextureSet | null>(null);
  const camera = useThree((s) => s.camera);
  const dpr = useThree((s) => s.viewport.dpr);

  const timeRef = useRef(0);
  const entranceStartRef = useRef(0);
  const prevTokenRef = useRef(entranceToken);
  const camRef = useRef({ x: 0, y: 0 });
  const lightRef = useRef({ x: -0.35, y: 0.25 });
  const ctaBoostRef = useRef(0);
  const wavePhaseRef = useRef(0);
  const fpsAccRef = useRef({ frames: 0, elapsed: 0, lastPush: 0 });

  const innerPtsRef = useRef<THREE.Points | null>(null);
  const outerPtsRef = useRef<THREE.Points | null>(null);
  const floorMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const filament1Ref = useRef<THREE.ShaderMaterial | null>(null);
  const filament2Ref = useRef<THREE.ShaderMaterial | null>(null);
  const mist1MatRef = useRef<THREE.ShaderMaterial | null>(null);
  const mist2MatRef = useRef<THREE.ShaderMaterial | null>(null);
  const mist1MeshRef = useRef<THREE.Mesh | null>(null);
  const mist2MeshRef = useRef<THREE.Mesh | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);

  // Load runtime extracted textures once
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
    ]).then(([tA, tB, tC, tD, tH, tMasks]) => {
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
      onReady?.();
    });
    return () => {
      cancelled = true;
    };
  }, [onReady]);

  useEffect(() => {
    return () => {
      if (!textures) return;
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  // Genuine extruded 3D shield geometries with deep continuous recessed tunnel sleeves
  const geometries = useMemo(() => {
    const ringA = buildShieldRingGeometry(POLY_OUTER, POLY_HOLE_A, 0.26, 0.032, 0.016, 3);
    const ringB = buildShieldRingGeometry(POLY_HOLE_A, POLY_HOLE_B, 0.52, 0.01, 0.005, 2);
    const ringC = buildShieldRingGeometry(POLY_HOLE_B, POLY_HOLE_C, 0.62, 0.006, 0.003, 1);
    const ringD = buildShieldRingGeometry(POLY_HOLE_C, POLY_HOLE_D, 0.72, 0, 0, 1);
    const voidGeo = buildVoidShapeGeometry(POLY_HOLE_B);
    const orbit1 = buildOrbitFilamentGeometry(1.42, 0.64, -0.32, 0.42, 0.02, 0.0044);
    const orbit2 = buildOrbitFilamentGeometry(1.18, 0.56, 0.48, -0.36, -0.06, 0.0036);

    // Interior particle stream drifting from threshold deep into atmospheric abyss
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
      inSpeed[i] = 0.16 + seededRand(i * 7 + 2) * 0.24;
      inScale[i] = 8 + seededRand(i * 5 + 4) * 10;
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
      outScale[i] = 14 + seededRand(i * 9 + 4) * 13;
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

    const frontA = new THREE.ShaderMaterial({
      transparent: true,
      alphaTest: 0.04,
      toneMapped: false,
      uniforms: {
        uMap: { value: textures.texA },
        uMasks: { value: textures.masks },
        uTime: { value: 0 },
        uCyanSweep: { value: 1 },
        uSpecSweep: { value: 1 },
        uLight: { value: new THREE.Vector2(-0.35, 0.25) },
        uCta: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform sampler2D uMasks;
        uniform float uTime;
        uniform float uCyanSweep;
        uniform float uSpecSweep;
        uniform vec2 uLight;
        uniform float uCta;
        varying vec2 vUv;
        void main() {
          vec4 base = texture2D(uMap, vUv);
          if (base.a < 0.06) discard;
          vec3 m = texture2D(uMasks, vUv).rgb;
          float cyanM = smoothstep(0.06, 0.9, m.r);
          float specM = smoothstep(0.08, 0.88, m.b);

          float crownTravel = 1.0 - smoothstep(0.08, 0.92, vUv.y);
          float sweepBand = exp(-pow((crownTravel - uCyanSweep * 1.15) * 6.0, 2.0)) *
            step(0.001, uCyanSweep) * (1.0 - smoothstep(0.86, 1.0, uCyanSweep));

          vec2 c = vUv - vec2(0.5, 0.52);
          float ang = atan(c.y, c.x);
          float g1 = pow(max(0.0, sin(ang * 2.0 - uTime * 0.95)), 5.0);
          float g2 = pow(max(0.0, cos(ang * 3.0 + uTime * 0.62 + 0.9)), 7.0);
          float idleCyan = (g1 * 0.28 + g2 * 0.2);

          vec3 cyanE = vec3(0.05, 0.78, 0.98) * cyanM * (sweepBand * 0.75 + idleCyan + uCta * 0.42);

          vec2 sd = c * 2.0 - uLight;
          float spot = exp(-dot(sd, sd) * 2.2);
          float entBand = exp(-pow((vUv.x * 0.7 + vUv.y * 0.5 - uSpecSweep * 1.25) * 7.0, 2.0)) *
            step(0.001, uSpecSweep) * (1.0 - smoothstep(0.92, 1.0, uSpecSweep));
          float grain = 0.82 + 0.18 * sin((vUv.x * 0.6 + vUv.y * 0.85) * 32.0);
          vec3 spec = vec3(0.58, 0.78, 0.76) * specM * grain * (spot * (0.34 + uCta * 0.36) + entBand * 0.45);

          gl_FragColor = vec4(clamp(base.rgb + cyanE + spec, 0.0, 1.0), base.a);
          #include <colorspace_fragment>
        }
      `,
    });

    const frontB = new THREE.ShaderMaterial({
      transparent: true,
      alphaTest: 0.04,
      toneMapped: false,
      uniforms: {
        uMap: { value: textures.texB },
        uMasks: { value: textures.masks },
        uTime: { value: 0 },
        uBoost: { value: 0 },
        uCta: { value: 0 },
        uWave: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform sampler2D uMasks;
        uniform float uTime;
        uniform float uBoost;
        uniform float uCta;
        uniform float uWave;
        varying vec2 vUv;
        void main() {
          vec4 base = texture2D(uMap, vUv);
          if (base.a < 0.06) discard;
          float em = smoothstep(0.06, 0.9, texture2D(uMasks, vUv).g);
          vec2 c = vUv - vec2(0.5, 0.48);
          float ang = atan(c.y, c.x);
          float r = length(c);
          // Ring B is the ONE dominant emerald entrance arch
          float flow = 0.5 + 0.5 * sin(ang * 2.0 - uTime * 1.05);
          float pulse = 0.5 + 0.5 * sin(uTime * 0.78 + r * 12.0);
          float wave = exp(-pow((r - mix(0.36, 0.15, uWave)) * 16.0, 2.0)) * uCta * 0.42;
          vec3 add = vec3(0.015, 0.88, 0.42) * em * (flow * 0.14 + pulse * 0.1 + uBoost * 0.44 + uCta * 0.28 + wave);
          gl_FragColor = vec4(clamp(base.rgb + add, 0.0, 1.0), base.a);
          #include <colorspace_fragment>
        }
      `,
    });

    const frontC = new THREE.ShaderMaterial({
      transparent: true,
      alphaTest: 0.04,
      toneMapped: false,
      uniforms: {
        uMap: { value: textures.texC },
        uMasks: { value: textures.masks },
        uTime: { value: 0 },
        uCascade: { value: 0 },
        uCta: { value: 0 },
        uWave: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform sampler2D uMasks;
        uniform float uTime;
        uniform float uCascade;
        uniform float uCta;
        uniform float uWave;
        varying vec2 vUv;
        void main() {
          vec4 base = texture2D(uMap, vUv);
          if (base.a < 0.06) discard;
          // Suppress competing bright green outline so Ring C reads as dark recessed steel inside the gateway
          float lum = dot(base.rgb, vec3(0.2126, 0.7152, 0.0722));
          float greenExcess = smoothstep(0.06, 0.42, base.g - max(base.r, base.b) * 1.15);
          vec3 steel = mix(base.rgb, vec3(lum * 0.52, lum * 0.64, lum * 0.6), 0.55);
          vec3 darkened = mix(steel * 0.48, steel * 0.22 + vec3(0.006, 0.045, 0.032), greenExcess);

          float em = smoothstep(0.18, 0.92, texture2D(uMasks, vUv).g);
          vec2 c = vUv - vec2(0.5, 0.47);
          float r = length(c);
          float shimmer = 0.5 + 0.5 * sin(uTime * 1.1 + r * 20.0);
          float wave = exp(-pow((r - mix(0.24, 0.08, uWave)) * 18.0, 2.0)) * uCta * 0.22;
          vec3 bounce = vec3(0.01, 0.58, 0.32) * em * (shimmer * 0.05 + uCascade * 0.22 + uCta * 0.1 + wave);

          gl_FragColor = vec4(clamp(darkened + bounce, 0.0, 1.0), base.a);
          #include <colorspace_fragment>
        }
      `,
    });

    const voidMat = new THREE.ShaderMaterial({
      transparent: true,
      toneMapped: false,
      uniforms: {
        uMap: { value: textures.texD },
        uTime: { value: 0 },
        uCta: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uTime;
        uniform float uCta;
        varying vec2 vUv;
        void main() {
          vec4 base = texture2D(uMap, vUv);
          vec2 c = vUv - vec2(0.5, 0.46);
          float dist = length(c);
          // Deep mysterious vignette darkening edges toward obsidian while keeping subtle emerald nebula core
          float coreVignette = smoothstep(0.32, 0.04, dist);
          float mist = exp(-dot(c, c) * 34.0);
          float breath = 0.78 + 0.22 * sin(uTime * 0.65 + c.y * 7.5 + c.x * 4.0);
          vec3 deepBase = base.rgb * mix(0.24, 0.85, coreVignette);
          vec3 nebula = vec3(0.008, 0.12, 0.075) * mist * breath * (0.65 + uCta * 0.75);
          gl_FragColor = vec4(clamp(deepBase + nebula, 0.0, 1.0), 1.0);
          #include <colorspace_fragment>
        }
      `,
    });

    const createMistMat = (tint: THREE.Color, opacity: number, freq: number) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uTint: { value: tint },
          uOpacity: { value: opacity },
          uFreq: { value: freq },
          uCta: { value: 0 },
        },
        vertexShader: SHARED_VERT,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uTint;
          uniform float uOpacity;
          uniform float uFreq;
          uniform float uCta;
          varying vec2 vUv;
          void main() {
            vec2 c = vUv - vec2(0.5, 0.48);
            float d = length(c * vec2(1.15, 0.92));
            float radial = exp(-d * d * 11.0) * smoothstep(0.52, 0.18, d);
            float wisp = 0.55 + 0.45 * sin(c.x * uFreq + uTime * 0.42) * cos(c.y * (uFreq * 0.7) - uTime * 0.31);
            float alpha = radial * wisp * (uOpacity + uCta * 0.05);
            gl_FragColor = vec4(uTint, alpha);
            #include <colorspace_fragment>
          }
        `,
      });

    const groundBackdrop = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uMap: { value: textures.texH },
        uTime: { value: 0 },
        uGround: { value: 1 },
        uCta: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uTime;
        uniform float uGround;
        uniform float uCta;
        varying vec2 vUv;
        void main() {
          vec4 base = texture2D(uMap, vUv);
          if (base.a <= 0.004) discard;
          float floorMask = 1.0 - smoothstep(0.04, 0.28, vUv.y);
          float radial = 1.0 - smoothstep(0.28, 0.56, length(vUv - vec2(0.5, 0.34)));
          float pulse = 0.8 + 0.2 * sin(uTime * 1.1);
          vec3 boost = vec3(0.02, 0.5, 0.62) * base.rgb * floorMask * (0.28 * pulse + uGround * 0.35 + uCta * 0.48);
          float a = base.a * smoothstep(0.0, 0.5, radial + floorMask * 0.6);
          gl_FragColor = vec4(clamp(base.rgb + boost, 0.0, 1.0), a);
          #include <colorspace_fragment>
        }
      `,
    });

    const floorPool = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uGround: { value: 1 },
        uCta: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uGround;
        uniform float uCta;
        varying vec2 vUv;
        void main() {
          vec2 c = (vUv - 0.5) * vec2(1.0, 1.5);
          float d = length(c);
          float pool = exp(-d * d * 18.0);
          float breath = 0.78 + 0.22 * sin(uTime * 0.95);
          vec3 col = mix(vec3(0.0, 0.7, 0.86), vec3(0.0, 0.88, 0.56), smoothstep(0.18, 0.0, d));
          float alpha = pool * breath * (0.22 * uGround + uCta * 0.22);
          gl_FragColor = vec4(col, alpha);
          #include <colorspace_fragment>
        }
      `,
    });

    const filament1 = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uCta: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uCta;
        varying vec2 vUv;
        void main() {
          float glintA = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 * 1.0 - uTime * 1.25), 10.0);
          float glintB = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 * 1.0 - uTime * 0.75 + 2.6), 14.0);
          vec3 col = mix(vec3(0.13, 0.82, 0.93), vec3(0.0, 0.9, 0.6), glintA * 0.55);
          float alpha = 0.22 + glintA * 0.52 + glintB * 0.26 + uCta * 0.16;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
          #include <colorspace_fragment>
        }
      `,
    });

    const filament2 = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uCta: { value: 0 },
      },
      vertexShader: SHARED_VERT,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uCta;
        varying vec2 vUv;
        void main() {
          float glint = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 + uTime * 0.92 + 1.2), 12.0);
          vec3 col = mix(vec3(0.0, 0.9, 0.6), vec3(0.71, 1.0, 0.3), glint * 0.35);
          float alpha = 0.18 + glint * 0.48 + uCta * 0.14;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.86));
          #include <colorspace_fragment>
        }
      `,
    });

    const ptsMat = (isOuter: boolean) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uPixelRatio: { value: 1 },
          uOpacity: { value: 0.72 },
        },
        vertexShader: /* glsl */ `
          attribute float aScale;
          attribute vec3 aColor;
          uniform float uPixelRatio;
          varying vec3 vColor;
          varying float vFade;
          void main() {
            vColor = aColor;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = aScale * uPixelRatio / max(1.0, -mv.z);
            ${
              isOuter
                ? 'vFade = smoothstep(0.95, 0.45, abs(position.y));'
                : 'float nz = clamp((position.z + 1.56) / 1.58, 0.0, 1.0); vFade = smoothstep(1.0, 0.76, nz) * smoothstep(0.0, 0.36, nz);'
            }
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          varying vec3 vColor;
          varying float vFade;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float g = pow(1.0 - d * 2.0, 1.85);
            gl_FragColor = vec4(vColor, g * vFade * uOpacity);
            #include <colorspace_fragment>
          }
        `,
      });

    // Outer armour keeps physical brushed titanium; inner tunnel walls use Z-attenuated metallic shader
    const sideA = new THREE.MeshStandardMaterial({
      color: '#465653',
      metalness: 0.88,
      roughness: 0.24,
      emissive: '#0a242b',
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    });
    const sideB = createTunnelWallMaterial('#22302d', 0.92, 0.52);
    const sideC = createTunnelWallMaterial('#16201e', 0.32, 0.36);
    const sideD = createTunnelWallMaterial('#0b1110', 0.1, 0.18);

    return {
      frontA,
      frontB,
      frontC,
      voidMat,
      mist1: createMistMat(new THREE.Color('#094235'), 0.22, 7.5),
      mist2: createMistMat(new THREE.Color('#04241e'), 0.26, 5.2),
      groundBackdrop,
      floorPool,
      filament1,
      filament2,
      innerPtsMat: ptsMat(false),
      outerPtsMat: ptsMat(true),
      sideA,
      sideB,
      sideC,
      sideD,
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

  useFrame((_, rawDelta) => {
    const activeMats = matsRef.current;
    if (!activeMats) return;
    const delta = Math.min(rawDelta, 0.05);

    if (prevTokenRef.current !== entranceToken) {
      prevTokenRef.current = entranceToken;
      entranceStartRef.current = timeRef.current;
    }

    if (!reducedMotion) {
      timeRef.current += delta;
    }

    const elapsedEnt = reducedMotion ? 10 : timeRef.current - entranceStartRef.current;
    const ent = computeGateway3DEntrance(elapsedEnt);

    // Alive autonomous idle drift + strong pointer-driven perspective (~±8.2° H, ~±4.0° V)
    const { x: ptrX, y: ptrY, active } = pointerRef.current;
    const idleX = reducedMotion ? 0 : Math.sin(timeRef.current * 0.48) * 0.11;
    const idleY = reducedMotion ? 0 : Math.cos(timeRef.current * 0.37) * 0.052;
    const targetX = active ? ptrX * GATEWAY_3D_MAX_CAM_X : idleX;
    const targetY = active ? ptrY * GATEWAY_3D_MAX_CAM_Y : idleY;
    const damp = 1 - Math.exp(-5.4 * delta);

    camRef.current.x = THREE.MathUtils.lerp(camRef.current.x, targetX, damp);
    camRef.current.y = THREE.MathUtils.lerp(camRef.current.y, targetY, damp);
    camera.position.set(camRef.current.x, camRef.current.y, GATEWAY_3D_CAM_Z);
    // Keep monument firmly grounded & peering deep into the tunnel vanishing point
    camera.lookAt(camRef.current.x * 0.12, camRef.current.y * 0.12 - 0.04, -0.82);

    // Moving studio light tracks cursor or gentle sweep across brushed titanium facets
    const tLightX = active ? ptrX * 0.92 : Math.sin(timeRef.current * 0.55) * 0.55;
    const tLightY = active ? 0.1 + ptrY * 0.55 : 0.25 + Math.cos(timeRef.current * 0.41) * 0.22;
    lightRef.current.x = THREE.MathUtils.lerp(lightRef.current.x, tLightX, damp);
    lightRef.current.y = THREE.MathUtils.lerp(lightRef.current.y, tLightY, damp);
    if (keyLightRef.current) {
      keyLightRef.current.position.set(lightRef.current.x * 4.5, lightRef.current.y * 3.5 + 1.5, 4.2);
    }

    // CTA engagement surge
    const ctaTarget = ctaEngagedRef.current ? 1 : 0;
    ctaBoostRef.current = THREE.MathUtils.lerp(
      ctaBoostRef.current,
      ctaTarget,
      1 - Math.exp(-5.2 * delta)
    );
    if (ctaBoostRef.current > 0.02 && !reducedMotion) {
      wavePhaseRef.current = (wavePhaseRef.current + delta * 0.9) % 1;
    } else if (ctaBoostRef.current <= 0.02) {
      wavePhaseRef.current = 0;
    }

    // Update front-face shaders via ref (satisfies React Compiler immutability rules)
    activeMats.frontA.uniforms.uTime!.value = timeRef.current;
    activeMats.frontA.uniforms.uCyanSweep!.value = ent.cyanSweep;
    activeMats.frontA.uniforms.uSpecSweep!.value = ent.specSweep;
    (activeMats.frontA.uniforms.uLight!.value as THREE.Vector2).set(lightRef.current.x, lightRef.current.y);
    activeMats.frontA.uniforms.uCta!.value = ctaBoostRef.current;

    activeMats.frontB.uniforms.uTime!.value = timeRef.current;
    activeMats.frontB.uniforms.uBoost!.value = ent.emeraldArch;
    activeMats.frontB.uniforms.uCta!.value = ctaBoostRef.current;
    activeMats.frontB.uniforms.uWave!.value = wavePhaseRef.current;

    activeMats.frontC.uniforms.uTime!.value = timeRef.current;
    activeMats.frontC.uniforms.uCascade!.value = ent.tunnelCascade;
    activeMats.frontC.uniforms.uCta!.value = ctaBoostRef.current;
    activeMats.frontC.uniforms.uWave!.value = wavePhaseRef.current;

    activeMats.voidMat.uniforms.uTime!.value = timeRef.current;
    activeMats.voidMat.uniforms.uCta!.value = ctaBoostRef.current;

    activeMats.groundBackdrop.uniforms.uTime!.value = timeRef.current;
    activeMats.groundBackdrop.uniforms.uGround!.value = ent.ground;
    activeMats.groundBackdrop.uniforms.uCta!.value = ctaBoostRef.current;

    if (floorMatRef.current) {
      floorMatRef.current.uniforms.uTime!.value = timeRef.current;
      floorMatRef.current.uniforms.uGround!.value = ent.ground;
      floorMatRef.current.uniforms.uCta!.value = ctaBoostRef.current;
    }
    if (filament1Ref.current) {
      filament1Ref.current.uniforms.uTime!.value = timeRef.current;
      filament1Ref.current.uniforms.uCta!.value = ctaBoostRef.current;
    }
    if (filament2Ref.current) {
      filament2Ref.current.uniforms.uTime!.value = timeRef.current;
      filament2Ref.current.uniforms.uCta!.value = ctaBoostRef.current;
    }

    // Outer armour rim response + depth-attenuated recessed metallic sidewall shaders
    activeMats.sideA.emissiveIntensity =
      0.2 + ent.cyanSweep * 0.16 + ctaBoostRef.current * 0.28;

    for (const [wall, boost] of [
      [activeMats.sideB, ent.emeraldArch],
      [activeMats.sideC, ent.tunnelCascade * 0.6],
      [activeMats.sideD, ent.tunnelCascade * 0.28],
    ] as const) {
      (wall.uniforms.uLightDir!.value as THREE.Vector2).set(lightRef.current.x, lightRef.current.y);
      wall.uniforms.uBoost!.value = boost;
      wall.uniforms.uCta!.value = ctaBoostRef.current;
      wall.uniforms.uTime!.value = timeRef.current;
    }

    if (mist1MatRef.current) {
      mist1MatRef.current.uniforms.uTime!.value = timeRef.current;
      mist1MatRef.current.uniforms.uCta!.value = ctaBoostRef.current;
    }
    if (mist2MatRef.current) {
      mist2MatRef.current.uniforms.uTime!.value = timeRef.current + 3.4;
      mist2MatRef.current.uniforms.uCta!.value = ctaBoostRef.current;
    }
    if (mist1MeshRef.current && !reducedMotion) {
      mist1MeshRef.current.position.x = Math.sin(timeRef.current * 0.32) * 0.06;
    }
    if (mist2MeshRef.current && !reducedMotion) {
      mist2MeshRef.current.position.x = Math.cos(timeRef.current * 0.27) * 0.08;
    }

    // Volumetric inward particles
    activeMats.innerPtsMat.uniforms.uPixelRatio!.value = dpr;
    activeMats.innerPtsMat.uniforms.uOpacity!.value = ent.particleSurge * (0.64 + ctaBoostRef.current * 0.24);
    activeMats.outerPtsMat.uniforms.uPixelRatio!.value = dpr;
    activeMats.outerPtsMat.uniforms.uOpacity!.value = ent.particleSurge * (0.52 + ctaBoostRef.current * 0.18);

    if (!reducedMotion) {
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
          let ny = attr.getY(i) + delta * (0.045 + ctaBoostRef.current * 0.04);
          if (ny > 0.85) ny = -0.85;
          attr.setY(i, ny);
        }
        attr.needsUpdate = true;
      }
    }

    // Throttled live telemetry push (~4 Hz)
    if (onTelemetry) {
      fpsAccRef.current.frames += 1;
      fpsAccRef.current.elapsed += rawDelta;
      if (timeRef.current - fpsAccRef.current.lastPush > 0.25) {
        const fps =
          fpsAccRef.current.elapsed > 0
            ? Math.round(fpsAccRef.current.frames / fpsAccRef.current.elapsed)
            : 0;
        const yawDeg = Number(
          ((Math.atan2(camRef.current.x, GATEWAY_3D_CAM_Z) * 180) / Math.PI).toFixed(1)
        );
        const pitchDeg = Number(
          ((Math.atan2(camRef.current.y, GATEWAY_3D_CAM_Z) * 180) / Math.PI).toFixed(1)
        );
        onTelemetry({ yawDeg, pitchDeg, fps, ctaBoost: Number(ctaBoostRef.current.toFixed(2)) });
        fpsAccRef.current = { frames: 0, elapsed: 0, lastPush: timeRef.current };
      }
    }
  });

  if (!mats) return null;

  const floorY = pxToWorld(599.5, 821)[1] - 0.01;

  return (
    <group>
      {/* Crisp exterior titanium lighting + single attenuated emerald threshold light */}
      <ambientLight intensity={0.22} color="#b7d2c8" />
      <directionalLight ref={keyLightRef} position={[-1.6, 2.4, 4.2]} intensity={2.45} color="#eef6f2" />
      <directionalLight position={[2.6, 1.4, 3.8]} intensity={1.25} color="#cce0dd" />
      <pointLight position={[0, 0.05, -0.14]} intensity={1.6} distance={1.65} decay={2.2} color="#00E599" />

      {/* Feathered ground & atmosphere backing behind the monument */}
      <mesh position={[0, 0, -0.2]} renderOrder={0}>
        <planeGeometry args={[GATEWAY_WORLD_W * 1.06, GATEWAY_WORLD_H * 1.06]} />
        <primitive object={mats.groundBackdrop} attach="material" />
      </mesh>

      {/* Localized reflective floor plane under the three grounded contact feet */}
      <mesh position={[0, floorY, -0.2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[3.6, 2.4]} />
        <shaderMaterial ref={floorMatRef} args={[mats.floorPool]} />
      </mesh>

      {/* Deep Sanctuary Void Backing sealing all oblique viewing angles */}
      <mesh geometry={geometries.voidGeo} position={[0, 0, -1.78]}>
        <primitive object={mats.voidMat} attach="material" />
      </mesh>

      {/* Subtle layered atmospheric mist planes inside the receding chamber */}
      <mesh ref={mist2MeshRef} position={[0, -0.02, -1.32]} renderOrder={1}>
        <planeGeometry args={[1.55, 1.72]} />
        <shaderMaterial ref={mist2MatRef} args={[mats.mist2]} />
      </mesh>
      <mesh ref={mist1MeshRef} position={[0, -0.04, -0.78]} renderOrder={1}>
        <planeGeometry args={[1.38, 1.54]} />
        <shaderMaterial ref={mist1MatRef} args={[mats.mist1]} />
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

      {/* Ring C — Darkened Recessed Metallic Tunnel Bulkhead (z: -0.58 -> -1.20) */}
      <mesh geometry={geometries.ringC} position={[0, 0, -0.58]}>
        <primitive object={mats.frontC} attach="material-0" />
        <primitive object={mats.sideC} attach="material-1" />
      </mesh>

      {/* Ring B — Single Dominant Emerald Entrance Arch & Deep Receding Wall (z: -0.18 -> -0.70) */}
      <mesh geometry={geometries.ringB} position={[0, 0, -0.18]}>
        <primitive object={mats.frontB} attach="material-0" />
        <primitive object={mats.sideB} attach="material-1" />
      </mesh>

      {/* Ring A — Outer Brushed-Titanium Armour with Physical Thickness & Bevels (z: +0.06 -> -0.20) */}
      <mesh geometry={geometries.ringA} position={[0, 0, 0.06]}>
        <primitive object={mats.frontA} attach="material-0" />
        <primitive object={mats.sideA} attach="material-1" />
      </mesh>

      {/* Genuine 3D Orbital Filament Tubes with Traveling Highlights */}
      <mesh geometry={geometries.orbit1} renderOrder={6}>
        <shaderMaterial ref={filament1Ref} args={[mats.filament1]} />
      </mesh>
      <mesh geometry={geometries.orbit2} renderOrder={6}>
        <shaderMaterial ref={filament2Ref} args={[mats.filament2]} />
      </mesh>

      {/* Sparse Foreground Ambient Flank Particles */}
      <points ref={outerPtsRef} geometry={geometries.outerPtsGeo} renderOrder={7}>
        <primitive object={mats.outerPtsMat} attach="material" />
      </points>
    </group>
  );
}
