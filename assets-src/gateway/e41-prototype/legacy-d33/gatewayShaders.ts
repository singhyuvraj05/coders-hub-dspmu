import * as THREE from 'three';

const SHARED_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function createArmourShaderConfig(
  colorMap: THREE.Texture,
  masksMap: THREE.Texture
): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColorMap: { value: colorMap },
      uMasksMap: { value: masksMap },
      uTime: { value: 0 },
      uAwakenSweep: { value: 0 },
      uLightPos: { value: new THREE.Vector2(-0.35, 0.3) },
      uCtaBoost: { value: 0 },
    },
    vertexShader: SHARED_VERTEX_SHADER,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform sampler2D uMasksMap;
      uniform float uTime;
      uniform float uAwakenSweep;
      uniform vec2 uLightPos;
      uniform float uCtaBoost;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(uColorMap, vUv);
        if (base.a <= 0.002) discard;

        vec3 masks = texture2D(uMasksMap, vUv).rgb;
        float cyanMask = smoothstep(0.06, 0.92, masks.r);
        float metalSpecMask = smoothstep(0.08, 0.92, masks.b);

        // Stage 1: Symmetrical cyan perimeter sweep from crown apex down to grounded feet
        float crownTravel = 1.0 - smoothstep(0.08, 0.92, vUv.y);
        float sweepHead = uAwakenSweep * 1.15;
        float sweepBand =
          exp(-pow((crownTravel - sweepHead) * 6.5, 2.0)) *
          step(0.001, uAwakenSweep) *
          (1.0 - smoothstep(0.86, 1.0, uAwakenSweep));

        // Asymmetric idle traveling cyan rim glints
        vec2 centered = vUv - vec2(0.5, 0.52);
        float angle = atan(centered.y, centered.x);
        float glintA = pow(max(0.0, sin(angle * 2.0 - uTime * 0.56)), 6.0);
        float glintB = pow(max(0.0, cos(angle * 3.0 + uTime * 0.37 + 1.1)), 8.0);
        float idleCyan = (glintA * 0.14 + glintB * 0.1) * smoothstep(0.15, 0.9, uAwakenSweep);

        // Linear-space cyan lighting additions (properly gamma-encoded below via colorspace_fragment)
        vec3 cyanEnergy =
          vec3(0.03, 0.68, 0.94) *
          cyanMask *
          (sweepBand * 0.42 + idleCyan + uCtaBoost * 0.24);

        // Cursor-tracked brushed-titanium studio highlight gated strictly to specular plate mask (G)
        vec2 specDelta = centered * 2.0 - uLightPos;
        float studioSpot = exp(-dot(specDelta, specDelta) * 2.8);
        float brushedGrain = 0.78 + 0.22 * sin((vUv.x * 0.6 + vUv.y * 0.8) * 26.0);
        vec3 specularGlow =
          vec3(0.45, 0.62, 0.6) *
          metalSpecMask *
          studioSpot *
          brushedGrain *
          (0.18 + uCtaBoost * 0.26);

        vec3 finalLinear = base.rgb + cyanEnergy + specularGlow;
        gl_FragColor = vec4(clamp(finalLinear, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  };
}

export function createEmeraldFrameShaderConfig(
  colorMap: THREE.Texture,
  masksMap: THREE.Texture
): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColorMap: { value: colorMap },
      uMasksMap: { value: masksMap },
      uTime: { value: 0 },
      uStage2Boost: { value: 0 },
      uCtaBoost: { value: 0 },
      uCtaWavePhase: { value: 0 },
    },
    vertexShader: SHARED_VERTEX_SHADER,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform sampler2D uMasksMap;
      uniform float uTime;
      uniform float uStage2Boost;
      uniform float uCtaBoost;
      uniform float uCtaWavePhase;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(uColorMap, vUv);
        if (base.a <= 0.002) discard;

        float emeraldMask = smoothstep(0.06, 0.92, texture2D(uMasksMap, vUv).g);
        vec2 centered = vUv - vec2(0.5, 0.48);
        float angle = atan(centered.y, centered.x);
        float radius = length(centered);

        // Subtle asymmetric energy circulation around primary emerald archway
        float flow = 0.5 + 0.5 * sin(angle * 2.0 - uTime * 0.72);
        float counterFlow = 0.5 + 0.5 * cos(angle - uTime * 0.39 + 1.4);
        float idlePulse = flow * 0.07 + counterFlow * 0.05;

        // Inward energy wave triggered when primary Hero CTA is hovered or focused
        float wavePos = mix(0.36, 0.16, uCtaWavePhase);
        float ctaWave = exp(-pow((radius - wavePos) * 16.0, 2.0)) * uCtaBoost * 0.32;

        float boost = emeraldMask * (idlePulse + uStage2Boost * 0.28 + uCtaBoost * 0.18 + ctaWave);
        vec3 emeraldTint = vec3(0.01, 0.78, 0.34) * boost;

        gl_FragColor = vec4(clamp(base.rgb + emeraldTint, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  };
}

export function createTunnelFrameShaderConfig(
  colorMap: THREE.Texture,
  masksMap: THREE.Texture
): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColorMap: { value: colorMap },
      uMasksMap: { value: masksMap },
      uTime: { value: 0 },
      uStage3Tunnel: { value: 0 },
      uCtaBoost: { value: 0 },
      uCtaWavePhase: { value: 0 },
    },
    vertexShader: SHARED_VERTEX_SHADER,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform sampler2D uMasksMap;
      uniform float uTime;
      uniform float uStage3Tunnel;
      uniform float uCtaBoost;
      uniform float uCtaWavePhase;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(uColorMap, vUv);
        if (base.a <= 0.002) discard;

        float emeraldMask = smoothstep(0.06, 0.92, texture2D(uMasksMap, vUv).g);
        vec2 centered = vUv - vec2(0.5, 0.47);
        float radius = length(centered);

        float innerDepthMask = smoothstep(0.24, 0.06, radius);
        float idleShimmer = 0.5 + 0.5 * sin(uTime * 0.51 + radius * 18.0);
        float ctaRing = exp(-pow((radius - mix(0.22, 0.07, uCtaWavePhase)) * 18.0, 2.0)) * uCtaBoost * 0.36;

        float energy = emeraldMask * (idleShimmer * 0.08 + uStage3Tunnel * (0.28 + 0.18 * innerDepthMask) + uCtaBoost * 0.18 + ctaRing);
        vec3 tint = vec3(0.02, 0.76, 0.36) * energy;

        gl_FragColor = vec4(clamp(base.rgb + tint, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  };
}

export function createVoidChamberShaderConfig(
  colorMap: THREE.Texture
): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColorMap: { value: colorMap },
      uTime: { value: 0 },
      uStage4Particles: { value: 0 },
      uCtaBoost: { value: 0 },
    },
    vertexShader: SHARED_VERTEX_SHADER,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform float uTime;
      uniform float uStage4Particles;
      uniform float uCtaBoost;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(uColorMap, vUv);
        if (base.a <= 0.002) discard;

        vec2 centered = vUv - vec2(0.5, 0.46);
        float dist = length(centered);
        float mist = exp(-dist * dist * 58.0);
        float drift = 0.85 + 0.15 * sin(uTime * 0.44 + centered.y * 8.0);
        vec3 deepLift = vec3(0.004, 0.06, 0.036) * mist * drift * (0.4 * uStage4Particles + uCtaBoost * 0.55);

        gl_FragColor = vec4(clamp(base.rgb + deepLift, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  };
}

export function createGroundFloorShaderConfig(
  colorMap: THREE.Texture,
  masksMap: THREE.Texture
): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColorMap: { value: colorMap },
      uMasksMap: { value: masksMap },
      uTime: { value: 0 },
      uGroundSync: { value: 0 },
      uCtaBoost: { value: 0 },
    },
    vertexShader: SHARED_VERTEX_SHADER,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform sampler2D uMasksMap;
      uniform float uTime;
      uniform float uGroundSync;
      uniform float uCtaBoost;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(uColorMap, vUv);
        if (base.a <= 0.002) discard;

        vec3 masks = texture2D(uMasksMap, vUv).rgb;
        float floorZone = 1.0 - smoothstep(0.05, 0.24, vUv.y);
        float idleBreath = 0.5 + 0.5 * sin(uTime * 0.62 + 0.5);
        float groundLift = floorZone * (idleBreath * 0.08 + uGroundSync + uCtaBoost * 0.28);

        vec3 reflectionBoost = vec3(0.02, 0.42, 0.52) * base.rgb * groundLift * 1.4;
        vec3 contactCyan = vec3(0.03, 0.68, 0.88) * smoothstep(0.06, 0.9, masks.r) * floorZone * (uGroundSync * 0.42 + uCtaBoost * 0.24);

        gl_FragColor = vec4(clamp(base.rgb + reflectionBoost + contactCyan, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  };
}
