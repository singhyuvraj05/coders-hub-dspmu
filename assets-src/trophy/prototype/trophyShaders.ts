import * as THREE from 'three';

const SHARED_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function createTrophyShaderConfig(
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
      uBaseLift: { value: 1 },
      uPedestalSweep: { value: 0 },
      uEmeraldTravel: { value: 0 },
      uSilverReveal: { value: 0 },
      uSilverSweepPos: { value: 0 },
      uCrownGlint: { value: 0 },
      uCrownSweepPos: { value: 0 },
      uOrbitalSweep: { value: 0 },
      uLightPos: { value: new THREE.Vector2(0.18, 0.28) },
      uPointerEnergy: { value: 0 },
      uMotionVariant: { value: 0 },
    },
    vertexShader: SHARED_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform sampler2D uZoneMap;
      uniform sampler2D uOrbsMap;
      uniform sampler2D uNormalsMap;
      uniform float uTime;
      uniform float uBaseLift;
      uniform float uPedestalSweep;
      uniform float uEmeraldTravel;
      uniform float uSilverReveal;
      uniform float uSilverSweepPos;
      uniform float uCrownGlint;
      uniform float uCrownSweepPos;
      uniform float uOrbitalSweep;
      uniform vec2 uLightPos;
      uniform float uPointerEnergy;
      uniform float uMotionVariant;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(uColorMap, vUv);
        if (base.a <= 0.002) discard;

        // Zone masks: R = Pedestal, G = Emerald seams, B = Folded V-Crown & cyan crest
        vec3 zone = texture2D(uZoneMap, vUv).rgb;
        // Orbs/Edge masks: R = Orbital Band A, G = Orbital Band B, B = Sharp Bevel Gradient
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

        // Preserve exact sRGB->Linear reference contrast/brightness from Frame 0
        vec3 color = base.rgb * uBaseLift;

        // Optional D4.1 Baseline Mode for direct side-by-side motion audit
        if (uMotionVariant > 0.5) {
          float pedTravel0 = smoothstep(0.28, 0.72, vUv.x);
          float pedSpot0 = exp(-pow((pedTravel0 - mix(-0.2, 1.1, uPedestalSweep)) * 4.5, 2.0)) * (1.0 - smoothstep(0.85, 1.0, uPedestalSweep));
          vec3 pedSpec0 = vec3(0.42, 0.52, 0.5) * pedMask * (pedSpot0 * 0.28 + exp(-pow((vUv.x - 0.5 - uLightPos.x * 0.28) * 3.8, 2.0)) * 0.09);

          float fY0 = (vUv.y - 0.26) / 0.58;
          float up0 = exp(-pow((fY0 - mix(-0.1, 1.1, uEmeraldTravel)) * 5.2, 2.0)) * step(0.005, uEmeraldTravel) * (1.0 - smoothstep(0.85, 1.0, uEmeraldTravel));
          vec3 em0 = vec3(0.01, 0.8, 0.36) * emeraldMask * (up0 * 0.45 + (0.5 + 0.5 * sin(vUv.y * 10.0 - uTime * 0.86)) * 0.1);

          vec2 ld0 = (vUv - vec2(0.5, 0.54)) * 2.0 - uLightPos;
          float ad0 = dot(ld0, vec2(0.82, 0.57));
          float ac0 = dot(ld0, vec2(-0.57, 0.82));
          float aniso0 = exp(-(ad0 * ad0 * 3.4 + ac0 * ac0 * 1.15));
          float diag0 = smoothstep(0.28, 0.72, (vUv.x + vUv.y) * 0.5);
          vec3 sil0 = vec3(0.46, 0.56, 0.54) * silverMask * (aniso0 * 0.18 + exp(-pow((diag0 - uSilverSweepPos) * 4.5, 2.0)) * uSilverReveal * 0.32);

          float cr0 = exp(-pow((vUv.x - 0.5 - sin(uTime * 0.44 + uLightPos.x * 1.4) * 0.16) * 8.0, 2.0));
          vec3 crown0 = vec3(0.22, 0.76, 0.86) * crownMask * (uCrownGlint * 0.34 + cr0 * 0.1);

          vec2 oc0 = vUv - vec2(0.5, 0.49);
          float th0 = atan(oc0.y, oc0.x);
          float wA0 = pow(max(0.0, sin(th0 - uTime * 0.72 + uLightPos.x * 1.6)), 6.0);
          float wB0 = pow(max(0.0, cos(th0 + uTime * 0.51 - uLightPos.y * 1.4 + 1.2)), 6.0);
          vec3 orb0 = vec3(0.54, 0.72, 0.74) * orbUnion * (wA0 * 0.28 + wB0 * 0.22);

          gl_FragColor = vec4(clamp(color + pedSpec0 + em0 + sil0 + crown0 + orb0, 0.0, 1.0), base.a);
          #include <colorspace_fragment>
          return;
        }

        // =========================================================================
        // D4.1B REFINED SHADER PIPELINE
        // =========================================================================

        // A. Facet-Orientation Studio Lighting (Left wing vs Center canyon vs Right blade)
        vec2 facetXY = (normTex.rg - vec2(0.5)) * 2.0;
        vec3 N = normalize(vec3(facetXY.x, facetXY.y, 0.66));
        vec3 L = normalize(vec3(uLightPos.x * 1.25, uLightPos.y * 0.90 + 0.24, 0.78));
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 H = normalize(L + V);

        float ndotl = dot(N, L);
        float ndoth = max(0.0, dot(N, H));

        // Controlled graphite shadow contrast vs illuminated silver planes (no crushed blacks, no grey wash)
        float facetContrast = mix(0.85, 1.16, smoothstep(-0.62, 0.82, ndotl));
        color *= mix(1.0, facetContrast, monolithBody * (1.0 - pedMask * 0.45) * 0.76);

        // Directional brushed titanium grain along main vertical-diagonal striation
        float brushedGrain = 0.85 + 0.15 * sin((vUv.x * 1.38 + vUv.y * 0.44) * 116.0);

        // 1. Stage 1 (0.00 - 0.42s) & Grounded Split Pedestal Reflection
        float pedEntranceSpot =
          exp(-pow((vUv.x - mix(0.27, 0.73, uPedestalSweep)) * 9.0, 2.0)) *
          step(0.002, uPedestalSweep) *
          (1.0 - smoothstep(0.86, 1.0, uPedestalSweep));
        float pedFacetSpec = pow(ndoth, 8.0) * 0.16 + pow(ndoth, 20.0) * sculptBevel * 0.26;
        vec3 pedSpec = vec3(0.52, 0.62, 0.60) * pedMask * (pedEntranceSpot * 0.36 + pedFacetSpec);

        // 2. Stage 2 (0.25 - 0.95s) Upward Emerald Fissure Activation + Reflected Emerald Bounce
        float fissureY = clamp((vUv.y - 0.24) / 0.57, 0.0, 1.0);
        float emHead = mix(-0.08, 1.08, uEmeraldTravel);
        float emWave =
          exp(-pow((fissureY - emHead) * 6.4, 2.0)) *
          step(0.002, uEmeraldTravel) *
          (1.0 - smoothstep(0.88, 1.0, uEmeraldTravel));
        float emTrail =
          smoothstep(emHead + 0.03, emHead - 0.28, fissureY) *
          step(0.002, uEmeraldTravel) *
          (1.0 - smoothstep(0.86, 1.0, uEmeraldTravel)) *
          0.35;
        float idleSeamShimmer = 0.06 + 0.085 * pow(0.5 + 0.5 * sin(vUv.y * 13.0 - uTime * 1.15), 2.0);
        vec3 emeraldEnergy = vec3(0.02, 0.86, 0.42) * emeraldMask * (emWave * 0.58 + emTrail + idleSeamShimmer);

        // Subtle emerald canyon bounce reflected onto adjacent brushed inner chamfers
        float centerProximity = exp(-pow((vUv.x - 0.50) * 7.8, 2.0)) * smoothstep(0.24, 0.78, vUv.y);
        vec3 emeraldSpill = vec3(0.04, 0.74, 0.44) * silverMask * (1.0 - pedMask) * centerProximity * (0.045 + emWave * 0.14);

        // 3. Stage 3 (0.55 - 1.35s) & Directional Brushed-Titanium Facets + Crisp Bevels
        float diagCoord = clamp((vUv.x * 0.56 + vUv.y * 0.44 - 0.22) / 0.56, 0.0, 1.0);
        float diagSweep = exp(-pow((diagCoord - mix(-0.14, 1.14, uSilverSweepPos)) * 5.2, 2.0)) * uSilverReveal * 0.36;

        float broadTitanium = pow(ndoth, 4.4) * silverMask * brushedGrain * 0.24;
        float sharpMonolithBevels = pow(ndoth, 18.0) * sculptBevel * (0.34 + 0.20 * uPointerEnergy);
        vec3 titaniumSheen =
          vec3(0.60, 0.70, 0.69) * (broadTitanium + diagSweep * (silverMask * 0.85 + sculptBevel * 0.65)) +
          vec3(0.76, 0.86, 0.88) * sharpMonolithBevels;

        // 4. Stage 4 (1.00 - 1.65s) Folded V-Crown Crisp Silver-Cyan Catchlight
        float crownEntranceSweep =
          exp(-pow((vUv.x - mix(0.34, 0.66, uCrownSweepPos)) * 11.5, 2.0)) * uCrownGlint * 0.52;
        vec3 N_crown = normalize(vec3(facetXY.x * 1.15, 0.42, 0.78));
        float crownPointerGlint = pow(max(0.0, dot(N_crown, H)), 14.0) * 0.26;
        float crownIdleSweeper = exp(-pow((vUv.x - 0.50 - sin(uTime * 0.54) * 0.11) * 14.0, 2.0)) * 0.12;
        vec3 crownGlow =
          mix(vec3(0.72, 0.88, 0.92), vec3(0.18, 0.84, 0.92), bevelMask) *
          crownMask *
          (crownEntranceSweep + crownPointerGlint + crownIdleSweeper);

        // 5. Stage 5 (1.20 - 2.10s) & Exhibition Dual Opposing Elliptical Orbital Bands
        // Permanent metallic ribbon visibility (alpha = base.a) separated cleanly from travelling highlights.
        // Band A: fitted centroid (0.4912, 0.4858), rx=0.3135, ry=0.1289, tilt=-18.5 deg (Clockwise: -phi)
        vec2 dA = vUv - vec2(0.4912, 0.4858);
        float uA = dA.x * 0.94832 - dA.y * 0.31730;
        float vA = dA.x * 0.31730 + dA.y * 0.94832;
        float phiA = atan(vA / 0.1289, uA / 0.3135);

        float cwAngleA = phiA + uTime * 1.24 - uLightPos.x * 1.05;
        float lobeA1 = pow(max(0.0, cos(cwAngleA)), 5.0);
        float lobeA2 = pow(max(0.0, cos(cwAngleA + 2.85)), 8.0) * 0.42;
        float entA = pow(max(0.0, cos(phiA + uOrbitalSweep * 6.28318)), 4.5) * uOrbitalSweep * (1.0 - smoothstep(0.86, 1.0, uOrbitalSweep)) * 0.55;

        // Band B: fitted centroid (0.5093, 0.5288), rx=0.3438, ry=0.1250, tilt=+28.5 deg (Counter-Clockwise: +phi)
        vec2 dB = vUv - vec2(0.5093, 0.5288);
        float uB = dB.x * 0.87882 + dB.y * 0.47716;
        float vB = -dB.x * 0.47716 + dB.y * 0.87882;
        float phiB = atan(vB / 0.1250, uB / 0.3438);

        float ccwAngleB = phiB - uTime * 0.86 + uLightPos.y * 1.05 + 1.35;
        float lobeB1 = pow(max(0.0, cos(ccwAngleB)), 5.0);
        float lobeB2 = pow(max(0.0, cos(ccwAngleB - 2.95)), 8.0) * 0.40;
        float entB = pow(max(0.0, cos(phiB - uOrbitalSweep * 6.28318 + 1.2)), 4.5) * uOrbitalSweep * (1.0 - smoothstep(0.86, 1.0, uOrbitalSweep)) * 0.55;

        // Preserve underlying dark gunmetal & silver surfaces independently while driving restrained reflections
        float baseLum = dot(base.rgb, vec3(0.2126, 0.7152, 0.0722));
        float metallicCatch = 0.46 + 0.54 * smoothstep(0.02, 0.36, baseLum);
        float ptrBoost = 1.0 + uPointerEnergy * 0.32;

        // Subtle continuous ambient edge response so shadowed metal edges stay crisp between moving specular lobes
        vec2 rimDir = normalize(vUv - vec2(0.5, 0.5) + vec2(1e-4));
        float ambientRim = 0.055 + 0.075 * max(0.0, dot(rimDir, normalize(L.xy + vec2(0.2, 0.35))));

        float strengthA = orbAMask * ((lobeA1 + lobeA2 + entA) * metallicCatch * ptrBoost + ambientRim * bevelMask);
        float strengthB = orbBMask * ((lobeB1 + lobeB2 + entB) * metallicCatch * ptrBoost + ambientRim * bevelMask);

        vec3 ribbonTintA = mix(vec3(0.56, 0.68, 0.70), vec3(0.86, 0.96, 0.98), bevelMask);
        vec3 ribbonTintB = mix(vec3(0.50, 0.66, 0.72), vec3(0.32, 0.84, 0.94), bevelMask);

        vec3 orbitalSheen =
          ribbonTintA * strengthA * (0.40 + bevelMask * 0.34) +
          ribbonTintB * strengthB * (0.38 + bevelMask * 0.34);

        vec3 finalLinear = color + pedSpec + emeraldEnergy + emeraldSpill + titaniumSheen + crownGlow + orbitalSheen;
        gl_FragColor = vec4(clamp(finalLinear, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  };
}

export function createParticleShaderConfig(isForeground: boolean): THREE.ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: 1 },
      uOpacity: { value: isForeground ? 0.62 : 0.45 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute vec3 aColor;
      attribute float aPhase;
      uniform float uPixelRatio;
      uniform float uTime;
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = aColor;
        vTwinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aScale * uPixelRatio / max(1.0, -mvPosition.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float glow = pow(1.0 - dist * 2.0, 1.9);
        gl_FragColor = vec4(vColor, glow * vTwinkle * uOpacity);
        #include <colorspace_fragment>
      }
    `,
  };
}
