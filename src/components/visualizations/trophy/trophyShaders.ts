import * as THREE from 'three';

const SHARED_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Production GLSL pipeline for the approved D4.1C Titanium Trophy:
 * - Permanent underlying orbital ribbon alpha decoupled from specular progression
 * - Directional facet-normal studio lighting across left wing, center canyon, right blade, & V-crown
 * - Dual opposing metallic reflections strictly bounded to variable-width spline Band A & Band B
 * - Exact sRGB->Linear and #include <colorspace_fragment> parity with the static poster
 */
export function createProductionTrophyShaderConfig(
  colorMap: THREE.Texture,
  zoneMaskMap: THREE.Texture,
  orbsMaskMap: THREE.Texture,
  normalsMaskMap: THREE.Texture
): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColorMap: { value: colorMap },
      uZoneMap: { value: zoneMaskMap },
      uOrbsMap: { value: orbsMaskMap },
      uNormalsMap: { value: normalsMaskMap },
      uTime: { value: 0 },
      uPedestalSweep: { value: 0 },
      uEmeraldTravel: { value: 0 },
      uSilverReveal: { value: 0 },
      uSilverSweepPos: { value: 0 },
      uOrbitalSweepA: { value: 0 },
      uOrbitalSweepB: { value: 0 },
      uCrownGlint: { value: 0 },
      uCrownSweepPos: { value: 0 },
      uLightPos: { value: new THREE.Vector2(0.18, 0.28) },
      uPointerEnergy: { value: 0 },
      uOrbitalPhaseBoost: { value: 0 },
    },
    vertexShader: SHARED_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform sampler2D uZoneMap;
      uniform sampler2D uOrbsMap;
      uniform sampler2D uNormalsMap;
      uniform float uTime;
      uniform float uPedestalSweep;
      uniform float uEmeraldTravel;
      uniform float uSilverReveal;
      uniform float uSilverSweepPos;
      uniform float uOrbitalSweepA;
      uniform float uOrbitalSweepB;
      uniform float uCrownGlint;
      uniform float uCrownSweepPos;
      uniform vec2 uLightPos;
      uniform float uPointerEnergy;
      uniform float uOrbitalPhaseBoost;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(uColorMap, vUv);
        if (base.a <= 0.002) discard;

        // Zone masks: R = Pedestal, G = Emerald seams, B = Folded V-Crown & cyan crest
        vec3 zone = texture2D(uZoneMap, vUv).rgb;
        // Orbs/Edge masks: R = Band A, G = Band B, B = Monolith + orbital bevel edges
        vec3 orbs = texture2D(uOrbsMap, vUv).rgb;
        // Facet Normal & Silver masks: R = Facet Nx, G = Facet Ny, B = Brushed Silver Strength
        vec3 normTex = texture2D(uNormalsMap, vUv).rgb;

        float pedMask = smoothstep(0.08, 0.9, zone.r);
        float emeraldMask = smoothstep(0.06, 0.9, zone.g);
        float crownMask = smoothstep(0.08, 0.9, zone.b);

        float orbAMask = smoothstep(0.06, 0.86, orbs.r);
        float orbBMask = smoothstep(0.06, 0.86, orbs.g);
        float orbUnion = clamp(orbAMask + orbBMask, 0.0, 1.0);
        float bevelMask = smoothstep(0.08, 0.88, orbs.b);

        float silverMask = smoothstep(0.08, 0.92, normTex.b);
        float monolithBody = clamp(1.0 - max(orbUnion, emeraldMask), 0.0, 1.0);
        float sculptBevel = bevelMask * (1.0 - orbUnion);

        // Maintain exact brightness and contrast parity from WebGL Frame 0
        vec3 color = base.rgb;

        // A. Facet-Orientation Studio Lighting (grounded pedestal, left/right plane separation)
        vec2 facetXY = (normTex.rg - vec2(0.5)) * 2.0;
        vec3 N = normalize(vec3(facetXY.x, facetXY.y, 0.66));
        vec3 L = normalize(vec3(uLightPos.x * 1.28, uLightPos.y * 0.90 + 0.24, 0.78));
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 H = normalize(L + V);

        float ndotl = dot(N, L);
        float ndoth = max(0.0, dot(N, H));

        float facetContrast = mix(0.84, 1.18, smoothstep(-0.62, 0.82, ndotl));
        color *= mix(1.0, facetContrast, monolithBody * (1.0 - pedMask * 0.45) * 0.78);

        // Brushed vertical-diagonal titanium grain
        float brushedGrain = 0.85 + 0.15 * sin((vUv.x * 1.38 + vUv.y * 0.44) * 116.0);

        // Stage 2 (0.15 - 0.75s): Studio light sweep across split octagonal pedestal & lower chamfers
        float pedEntranceSpot =
          exp(-pow((vUv.x - mix(0.27, 0.73, uPedestalSweep)) * 8.6, 2.0)) *
          step(0.002, uPedestalSweep) *
          (1.0 - smoothstep(0.85, 1.0, uPedestalSweep));
        float lowerSculpTint = (1.0 - smoothstep(0.22, 0.42, vUv.y)) * (1.0 - orbUnion);
        float pedFacetSpec = pow(ndoth, 7.5) * 0.18 + pow(ndoth, 19.0) * sculptBevel * 0.28;
        vec3 pedSpec = vec3(0.54, 0.64, 0.62) * (pedMask * (pedEntranceSpot * 0.40 + pedFacetSpec) + lowerSculpTint * pedEntranceSpot * 0.14);

        // Stage 3 (0.35 - 1.15s): Upward Emerald Fissure Pulse & Subtle Canyon Response
        float fissureY = clamp((vUv.y - 0.24) / 0.57, 0.0, 1.0);
        float emHead = mix(-0.08, 1.08, uEmeraldTravel);
        float emWave =
          exp(-pow((fissureY - emHead) * 6.2, 2.0)) *
          step(0.002, uEmeraldTravel) *
          (1.0 - smoothstep(0.88, 1.0, uEmeraldTravel));
        float emTrail =
          (1.0 - smoothstep(emHead - 0.30, emHead + 0.03, fissureY)) *
          step(0.002, uEmeraldTravel) *
          (1.0 - smoothstep(0.86, 1.0, uEmeraldTravel)) *
          0.36;
        float idleSeamShimmer = 0.065 + 0.095 * pow(0.5 + 0.5 * sin(vUv.y * 13.0 - uTime * 1.15), 2.0);
        float ptrEmeraldBoost = 1.0 + uPointerEnergy * 0.26;
        vec3 emeraldEnergy =
          vec3(0.02, 0.86, 0.42) *
          emeraldMask *
          (emWave * 0.62 + emTrail + idleSeamShimmer * ptrEmeraldBoost);

        // Subtle emerald canyon reflection spill across inner brushed chamfers
        float centerProximity = exp(-pow((vUv.x - 0.50) * 7.6, 2.0)) * smoothstep(0.24, 0.78, vUv.y);
        vec3 emeraldSpill =
          vec3(0.04, 0.74, 0.44) *
          silverMask *
          (1.0 - pedMask) *
          centerProximity *
          (0.045 + uPointerEnergy * 0.045 + emWave * 0.16);

        // Stage 4 (0.60 - 1.45s): Directional Brushed-Titanium Facets & Crisp Bevel Catchlights
        float diagCoord = clamp((vUv.x * 0.56 + vUv.y * 0.44 - 0.22) / 0.56, 0.0, 1.0);
        float diagSweep = exp(-pow((diagCoord - mix(-0.14, 1.14, uSilverSweepPos)) * 5.0, 2.0)) * uSilverReveal * 0.42;

        float broadTitanium = pow(ndoth, 4.2) * silverMask * brushedGrain * (0.24 + uPointerEnergy * 0.06);
        float sharpMonolithBevels = pow(ndoth, 18.0) * sculptBevel * (0.36 + uPointerEnergy * 0.26);
        vec3 titaniumSheen =
          vec3(0.62, 0.72, 0.71) * (broadTitanium + diagSweep * (silverMask * 0.88 + sculptBevel * 0.68)) +
          vec3(0.78, 0.88, 0.90) * sharpMonolithBevels;

        // Stage 5 (0.85 - 1.75s): Dual Offset Opposing Metallic Reflections Along Restored Ribbons
        // Permanent underlying ribbon visibility (base.a = 1.0); only specular lobes travel.
        vec2 dA = vUv - vec2(0.4912, 0.4858);
        float uA = dA.x * 0.94832 - dA.y * 0.31730;
        float vA = dA.x * 0.31730 + dA.y * 0.94832;
        float phiA = atan(vA / 0.1289, uA / 0.3135);

        float cwAngleA = phiA + uTime * 1.24 + uOrbitalPhaseBoost - uLightPos.x * 1.05;
        float lobeA1 = pow(max(0.0, cos(cwAngleA)), 5.0);
        float lobeA2 = pow(max(0.0, cos(cwAngleA + 2.85)), 8.0) * 0.42;
        float entA =
          pow(max(0.0, cos(phiA + uOrbitalSweepA * 6.28318)), 4.5) *
          step(0.002, uOrbitalSweepA) *
          (1.0 - smoothstep(0.86, 1.0, uOrbitalSweepA)) *
          0.60;

        vec2 dB = vUv - vec2(0.5093, 0.5288);
        float uB = dB.x * 0.87882 + dB.y * 0.47716;
        float vB = -dB.x * 0.47716 + dB.y * 0.87882;
        float phiB = atan(vB / 0.1250, uB / 0.3438);

        float ccwAngleB = phiB - uTime * 0.86 - uOrbitalPhaseBoost * 0.72 + uLightPos.y * 1.05 + 1.35;
        float lobeB1 = pow(max(0.0, cos(ccwAngleB)), 5.0);
        float lobeB2 = pow(max(0.0, cos(ccwAngleB - 2.95)), 8.0) * 0.40;
        float entB =
          pow(max(0.0, cos(phiB - uOrbitalSweepB * 6.28318 + 1.2)), 4.5) *
          step(0.002, uOrbitalSweepB) *
          (1.0 - smoothstep(0.86, 1.0, uOrbitalSweepB)) *
          0.60;

        float baseLum = dot(base.rgb, vec3(0.2126, 0.7152, 0.0722));
        float metallicCatch = 0.46 + 0.54 * smoothstep(0.02, 0.36, baseLum);
        float ptrBoost = 1.0 + uPointerEnergy * 0.38;

        vec2 rimDir = normalize(vUv - vec2(0.5) + vec2(1e-4));
        float ambientRim = 0.055 + 0.075 * max(0.0, dot(rimDir, normalize(L.xy + vec2(0.2, 0.35))));

        float strengthA = orbAMask * ((lobeA1 + lobeA2 + entA) * metallicCatch * ptrBoost + ambientRim * bevelMask);
        float strengthB = orbBMask * ((lobeB1 + lobeB2 + entB) * metallicCatch * ptrBoost + ambientRim * bevelMask);

        vec3 ribbonTintA = mix(vec3(0.56, 0.68, 0.70), vec3(0.86, 0.96, 0.98), bevelMask);
        vec3 ribbonTintB = mix(vec3(0.50, 0.66, 0.72), vec3(0.32, 0.84, 0.94), bevelMask);

        vec3 orbitalSheen =
          ribbonTintA * strengthA * (0.40 + bevelMask * 0.34) +
          ribbonTintB * strengthB * (0.38 + bevelMask * 0.34);

        // Stage 6 (1.15 - 1.95s): Concentrated Cyan V-Crown Accent & Independent Bevel Catchlight
        float crownEntranceSweep =
          exp(-pow((vUv.x - mix(0.34, 0.66, uCrownSweepPos)) * 11.5, 2.0)) * uCrownGlint * 0.58;
        vec3 N_crown = normalize(vec3(facetXY.x * 1.18, 0.42, 0.76));
        float crownPointerGlint = pow(max(0.0, dot(N_crown, H)), 14.0) * (0.28 + uPointerEnergy * 0.14);
        float crownIdleSweeper = exp(-pow((vUv.x - 0.50 - sin(uTime * 0.54) * 0.11) * 14.0, 2.0)) * 0.12;
        vec3 crownGlow =
          mix(vec3(0.72, 0.88, 0.92), vec3(0.18, 0.86, 0.94), bevelMask) *
          crownMask *
          (crownEntranceSweep + crownPointerGlint + crownIdleSweeper);

        vec3 finalLinear =
          color +
          pedSpec +
          emeraldEnergy +
          emeraldSpill +
          titaniumSheen +
          crownGlow +
          orbitalSheen;

        gl_FragColor = vec4(clamp(finalLinear, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  };
}

export function createTrophyParticleShaderConfig(
  isForeground: boolean
): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: 1 },
      uOpacity: { value: isForeground ? 0.56 : 0.4 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute vec3 aColor;
      attribute float aPhase;
      uniform float uPixelRatio;
      uniform float uTime;
      varying vec3 vColor;
      varying float vGlint;

      void main() {
        vColor = aColor;
        float drift = sin(uTime * 1.25 + aPhase);
        // Gentle breathing + occasional restrained metallic glint
        float sparkle = pow(max(0.0, sin(uTime * 0.92 + aPhase * 1.7)), 5.0);
        vGlint = clamp(0.45 + 0.35 * drift + 0.42 * sparkle, 0.0, 1.15);

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aScale * uPixelRatio / max(1.0, -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vGlint;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float glow = pow(1.0 - dist * 2.0, 2.0);
        gl_FragColor = vec4(vColor, glow * vGlint * uOpacity);
        #include <colorspace_fragment>
      }
    `,
  };
}
