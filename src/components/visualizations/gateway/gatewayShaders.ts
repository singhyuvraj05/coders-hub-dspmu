import * as THREE from 'three';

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

/**
 * Z-attenuated brushed-gunmetal recessed tunnel sidewall shader.
 * Illumination originates from the single dominant emerald threshold (z = -0.18)
 * and decays exponentially into dark obsidian-gunmetal with Fresnel rim catches
 * that reveal physical 3D depth under perspective parallax.
 */
export function createTunnelWallMaterial(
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
        float depthT = clamp((-0.16 - vWorldPos.z) / 1.56, 0.0, 1.0);
        float zFalloff = exp(-depthT * 3.65);

        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);

        vec3 archLightPos = vec3(uLightDir.x * 0.28, uLightDir.y * 0.22 + 0.06, -0.08);
        vec3 L = normalize(archLightPos - vWorldPos);
        float archFace = 0.2 + 0.8 * max(0.0, dot(N, L));

        float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.6);
        float facing = clamp(abs(dot(N, V)), 0.0, 1.0);
        float ao = mix(0.32, 1.0, smoothstep(0.0, 0.72, facing + zFalloff * 0.25));

        float brush = 0.86 + 0.14 * sin(vWorldPos.z * 74.0 + vWorldPos.y * 12.0);
        float seam = smoothstep(0.0, 0.025, abs(fract((vWorldPos.z + 0.18) * 3.8) - 0.5));
        float ribMask = mix(0.45, 1.0, seam);

        vec3 metal = uBaseColor * brush * ribMask * ao * (0.08 + 0.92 * zFalloff);

        float breath = 0.88 + 0.12 * sin(uTime * 1.05 - depthT * 2.4);
        vec3 bounce =
          vec3(0.008, 0.68, 0.38) *
          uBounceScale *
          zFalloff *
          archFace *
          brush *
          breath *
          (0.36 + uBoost * 0.34 + uCta * 0.28);

        vec3 specRim =
          vec3(0.36, 0.48, 0.47) *
          uSpecScale *
          fresnel *
          (0.1 + 0.9 * zFalloff) *
          ribMask *
          (0.35 + 0.65 * archFace);

        vec3 outColor = metal + bounce + specRim;
        vec3 fogCol = vec3(0.002, 0.007, 0.006);
        outColor = mix(fogCol, outColor, 1.0 - smoothstep(0.08, 1.0, depthT));

        gl_FragColor = vec4(clamp(outColor, 0.0, 1.0), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createArmourFrontMaterial(
  colorMap: THREE.Texture,
  masksMap: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    alphaTest: 0.04,
    toneMapped: false,
    uniforms: {
      uMap: { value: colorMap },
      uMasks: { value: masksMap },
      uTime: { value: 0 },
      uCyanSweep: { value: 1 },
      uArmorSweep: { value: 1 },
      uLight: { value: new THREE.Vector2(-0.35, 0.25) },
      uCta: { value: 0 },
    },
    vertexShader: SHARED_VERT,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform sampler2D uMasks;
      uniform float uTime;
      uniform float uCyanSweep;
      uniform float uArmorSweep;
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
        float idleCyan = (g1 * 0.26 + g2 * 0.18);

        vec3 cyanE = vec3(0.05, 0.78, 0.98) * cyanM * (sweepBand * 0.68 + idleCyan + uCta * 0.36);

        // Directional brushed-titanium studio catchlights tracking pointer perspective
        vec2 sd = c * 2.0 - uLight;
        float spot = exp(-dot(sd, sd) * 2.1);
        float tiltBalance = 0.78 + 0.28 * clamp(c.x * 2.2 * uLight.x + c.y * 1.2 * uLight.y, -1.0, 1.0);
        float entBand = exp(-pow((vUv.x * 0.72 + vUv.y * 0.48 - uArmorSweep * 1.25) * 7.2, 2.0)) *
          step(0.001, uArmorSweep) * (1.0 - smoothstep(0.92, 1.0, uArmorSweep));
        float grain = 0.82 + 0.18 * sin((vUv.x * 0.6 + vUv.y * 0.85) * 34.0);
        vec3 spec =
          vec3(0.62, 0.82, 0.8) *
          specM *
          grain *
          tiltBalance *
          (spot * (0.48 + uCta * 0.38) + entBand * 0.48);

        gl_FragColor = vec4(clamp(base.rgb + cyanE + spec, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createEmeraldArchMaterial(
  colorMap: THREE.Texture,
  masksMap: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    alphaTest: 0.04,
    toneMapped: false,
    uniforms: {
      uMap: { value: colorMap },
      uMasks: { value: masksMap },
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
        float flow = 0.5 + 0.5 * sin(ang * 2.0 - uTime * 1.05);
        float pulse = 0.5 + 0.5 * sin(uTime * 0.78 + r * 12.0);
        float wave = exp(-pow((r - mix(0.36, 0.15, uWave)) * 16.0, 2.0)) * uCta * 0.42;
        vec3 add = vec3(0.015, 0.88, 0.42) * em * (flow * 0.14 + pulse * 0.1 + uBoost * 0.48 + uCta * 0.3 + wave);
        gl_FragColor = vec4(clamp(base.rgb + add, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createTunnelBulkheadMaterial(
  colorMap: THREE.Texture,
  masksMap: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    alphaTest: 0.04,
    toneMapped: false,
    uniforms: {
      uMap: { value: colorMap },
      uMasks: { value: masksMap },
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
        // Subordinate dark recessed steel bulkhead — no competing bright inner shield
        float lum = dot(base.rgb, vec3(0.2126, 0.7152, 0.0722));
        float greenExcess = smoothstep(0.05, 0.38, base.g - max(base.r, base.b) * 1.15);
        vec3 steel = mix(base.rgb, vec3(lum * 0.48, lum * 0.58, lum * 0.56), 0.6);
        vec3 darkened = mix(steel * 0.38, steel * 0.16 + vec3(0.004, 0.03, 0.022), greenExcess);

        float em = smoothstep(0.2, 0.92, texture2D(uMasks, vUv).g);
        vec2 c = vUv - vec2(0.5, 0.47);
        float r = length(c);
        float shimmer = 0.5 + 0.5 * sin(uTime * 1.05 + r * 20.0);
        float wave = exp(-pow((r - mix(0.24, 0.08, uWave)) * 18.0, 2.0)) * uCta * 0.18;
        vec3 bounce = vec3(0.008, 0.52, 0.28) * em * (shimmer * 0.035 + uCascade * 0.18 + uCta * 0.08 + wave);

        gl_FragColor = vec4(clamp(darkened + bounce, 0.0, 1.0), base.a);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createVoidChamberMaterial(
  colorMap: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    toneMapped: false,
    uniforms: {
      uMap: { value: colorMap },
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
        // Deep obsidian cavern abyss fading rapidly from faint center mist to dark edges
        vec2 c = vUv - vec2(0.5, 0.46);
        float dist = length(c * vec2(1.25, 0.85));
        float coreVignette = 1.0 - smoothstep(0.0, 0.095, dist);
        float mist = exp(-dot(c, c) * 260.0);
        float cloud = 0.38 + 0.62 * sin(c.x * 46.0 + uTime * 0.48) * cos(c.y * 34.0 - uTime * 0.36);
        vec3 deepBase = base.rgb * mix(0.05, 0.38, coreVignette);
        vec3 nebula = vec3(0.004, 0.052, 0.034) * mist * cloud * (0.65 + uCta * 0.65);
        gl_FragColor = vec4(clamp(vec3(0.002, 0.006, 0.005) + deepBase + nebula, 0.0, 1.0), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createMistMaterial(
  tint: THREE.Color,
  opacity: number,
  freq: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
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
        float d = length(c * vec2(1.22, 0.96));
        float radial = exp(-d * d * 48.0) * (1.0 - smoothstep(0.08, 0.38, d));
        float wisp = 0.28 + 0.72 * (0.5 + 0.5 * sin(c.x * uFreq + uTime * 0.4) * cos(c.y * (uFreq * 0.7) - uTime * 0.3));
        float alpha = radial * wisp * (uOpacity + uCta * 0.03);
        gl_FragColor = vec4(uTint, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createGroundBackdropMaterial(
  colorMap: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uMap: { value: colorMap },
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
        float pulse = 0.8 + 0.2 * sin(uTime * 1.05);
        vec3 boost = vec3(0.02, 0.48, 0.6) * base.rgb * floorMask * (0.24 * pulse + uGround * 0.3 + uCta * 0.44);
        float a = base.a * smoothstep(0.0, 0.5, radial + floorMask * 0.6);
        gl_FragColor = vec4(clamp(base.rgb + boost, 0.0, 1.0), a);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createFloorPoolMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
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
        float breath = 0.78 + 0.22 * sin(uTime * 0.92);
        vec3 col = mix(vec3(0.0, 0.68, 0.84), vec3(0.0, 0.86, 0.54), 1.0 - smoothstep(0.0, 0.18, d));
        float alpha = pool * breath * (0.19 * uGround + uCta * 0.2);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createFilamentMaterial(isPrimary: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uCta: { value: 0 },
      uSweep: { value: 0 },
    },
    vertexShader: SHARED_VERT,
    fragmentShader: isPrimary
      ? /* glsl */ `
          uniform float uTime;
          uniform float uCta;
          uniform float uSweep;
          varying vec2 vUv;

          void main() {
            float glintA = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 - uTime * 1.2), 10.0);
            float glintB = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 - uTime * 0.72 + 2.6), 14.0);
            vec3 col = mix(vec3(0.13, 0.82, 0.93), vec3(0.0, 0.9, 0.6), glintA * 0.55);
            float alpha = 0.2 + glintA * 0.48 + glintB * 0.24 + uSweep * 0.28 + uCta * 0.16;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
            #include <colorspace_fragment>
          }
        `
      : /* glsl */ `
          uniform float uTime;
          uniform float uCta;
          uniform float uSweep;
          varying vec2 vUv;

          void main() {
            float glint = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 + uTime * 0.9 + 1.2), 12.0);
            vec3 col = mix(vec3(0.0, 0.9, 0.6), vec3(0.71, 1.0, 0.3), glint * 0.35);
            float alpha = 0.16 + glint * 0.44 + uSweep * 0.24 + uCta * 0.14;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.84));
            #include <colorspace_fragment>
          }
        `,
  });
}

export function createParticleMaterial(isOuter: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0.68 },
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
            ? 'vFade = 1.0 - smoothstep(0.45, 0.95, abs(position.y));'
            : 'float nz = clamp((position.z + 1.56) / 1.58, 0.0, 1.0); vFade = (1.0 - smoothstep(0.76, 1.0, nz)) * smoothstep(0.0, 0.42, nz);'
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
}
