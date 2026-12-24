import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface PrototypePointerState {
  x: number;
  y: number;
  isInteracting: boolean;
}

interface GatewaySceneProps {
  pointerRef: MutableRefObject<PrototypePointerState>;
  maxParallaxScale: number;
  onLoaded: () => void;
  onContextLost: () => void;
}

const ART_ASPECT = 1200 / 896;
const CAM_FOV = 38;
const CAM_Z = 5.0;

// Depth tiers preserving exact perspective alignment at (camera.x=0, camera.y=0)
const LAYER_Z = {
  A_ARMOUR: 0.0,
  H_GROUND: -0.02,
  B_EMERALD: -0.22,
  C_TUNNEL: -0.48,
  D_VOID: -0.82,
  STARS: -0.66,
  PARTICLES: 0.14,
} as const;

function getExactFrustumSize(layerZ: number): [number, number] {
  const distance = CAM_Z - layerZ;
  const h = 2 * distance * Math.tan(((CAM_FOV / 2) * Math.PI) / 180);
  const w = h * ART_ASPECT;
  return [w, h];
}

function createParticleDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(220, 255, 245, 1)');
    g.addColorStop(0.32, 'rgba(0, 229, 153, 0.78)');
    g.addColorStop(0.7, 'rgba(34, 211, 238, 0.18)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createBoundedPointCloud(
  count: number,
  seedOffset: number,
  xSpan: number,
  ySpan: number,
  zBase: number,
  zSpread: number,
  size: number,
  dotTexture: THREE.CanvasTexture,
  yShift = 0
): { geometry: THREE.BufferGeometry; material: THREE.PointsMaterial } {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const hash = (n: number) => {
    const x = Math.sin(n * 127.1 + seedOffset * 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  for (let i = 0; i < count; i++) {
    const angle = hash(i * 3 + 1) * Math.PI * 2;
    const radial = Math.sqrt(hash(i * 3 + 2));
    positions[i * 3] = Math.cos(angle) * radial * xSpan;
    positions[i * 3 + 1] = Math.sin(angle) * radial * ySpan + yShift;
    positions[i * 3 + 2] = zBase + (hash(i * 3 + 3) - 0.5) * zSpread;

    const isCyan = hash(i * 7 + 5) > 0.65;
    colors[i * 3] = isCyan ? 0.45 : 0.65;
    colors[i * 3 + 1] = isCyan ? 0.92 : 1.0;
    colors[i * 3 + 2] = isCyan ? 0.98 : 0.84;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size,
    map: dotTexture,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    sizeAttenuation: true,
  });

  return { geometry, material };
}

interface LoadedGatewayTextures {
  texA: THREE.Texture;
  texB: THREE.Texture;
  texC: THREE.Texture;
  texD: THREE.Texture;
  texH: THREE.Texture;
  texEmeraldMask: THREE.Texture;
}

function configureTexture(tex: THREE.Texture, isColor: boolean): THREE.Texture {
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function LayeredGatewayScene({
  pointerRef,
  maxParallaxScale,
  onLoaded,
  onContextLost,
}: GatewaySceneProps) {
  const pulseMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const starPointsRef = useRef<THREE.Points | null>(null);
  const ambientPointsRef = useRef<THREE.Points | null>(null);
  const onLoadedRef = useRef(onLoaded);
  const onContextLostRef = useRef(onContextLost);
  const clockRef = useRef(0);
  const [textures, setTextures] = useState<LoadedGatewayTextures | null>(null);

  const gl = useThree((state) => state.gl);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
    onContextLostRef.current = onContextLost;
  }, [onLoaded, onContextLost]);

  useEffect(() => {
    let active = true;
    const dom = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      if (active) {
        onContextLostRef.current();
      }
    };
    dom.addEventListener('webglcontextlost', handleLost, { passive: false });
    return () => {
      active = false;
      dom.removeEventListener('webglcontextlost', handleLost);
    };
  }, [gl]);

  const camera = useThree((state) => state.camera);
  const targetCamRef = useRef({ x: 0, y: 0 });
  const currentCamRef = useRef({ x: 0, y: 0 });

  const particles = useMemo(() => {
    const dotTexture = createParticleDotTexture();
    const stars = createBoundedPointCloud(
      38,
      1.3,
      0.34,
      0.38,
      LAYER_Z.STARS,
      0.14,
      0.036,
      dotTexture,
      -0.1
    );
    const mistParticles = createBoundedPointCloud(
      22,
      4.9,
      1.45,
      0.95,
      LAYER_Z.PARTICLES,
      0.12,
      0.032,
      dotTexture,
      -0.05
    );
    return { dotTexture, stars, mistParticles };
  }, []);

  useEffect(() => {
    return () => {
      particles.dotTexture.dispose();
      particles.stars.geometry.dispose();
      particles.stars.material.dispose();
      particles.mistParticles.geometry.dispose();
      particles.mistParticles.material.dispose();
    };
  }, [particles]);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();

    Promise.all([
      loader.loadAsync('/assets-src/gateway/output/A_outer_armour.png'),
      loader.loadAsync('/assets-src/gateway/output/B_primary_emerald_frame.png'),
      loader.loadAsync('/assets-src/gateway/output/C_recessed_tunnel_frames.png'),
      loader.loadAsync('/assets-src/gateway/output/D_interior_cleaned.png'),
      loader.loadAsync('/assets-src/gateway/output/H_ground_atmosphere.png'),
      loader.loadAsync('/assets-src/gateway/output/F_emerald_illumination_mask.png'),
    ]).then(([tA, tB, tC, tD, tH, tMask]) => {
      const loaded: LoadedGatewayTextures = {
        texA: configureTexture(tA, true),
        texB: configureTexture(tB, true),
        texC: configureTexture(tC, true),
        texD: configureTexture(tD, true),
        texH: configureTexture(tH, true),
        texEmeraldMask: configureTexture(tMask, false),
      };

      if (cancelled) {
        Object.values(loaded).forEach((t) => t.dispose());
        return;
      }

      setTextures(loaded);
      onLoadedRef.current();
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (!textures) return;
      textures.texA.dispose();
      textures.texB.dispose();
      textures.texC.dispose();
      textures.texD.dispose();
      textures.texH.dispose();
      textures.texEmeraldMask.dispose();
    };
  }, [textures]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clockRef.current += delta;

    // 1. Subtle camera-only inertial parallax: outer architecture remains stationary & grounded
    const { x: ptrX, y: ptrY, isInteracting } = pointerRef.current;
    const maxCamX = 0.24 * maxParallaxScale;
    const maxCamY = 0.14 * maxParallaxScale;

    targetCamRef.current.x = isInteracting ? ptrX * maxCamX : Math.sin(clockRef.current * 0.42) * 0.025;
    targetCamRef.current.y = isInteracting ? ptrY * maxCamY : Math.cos(clockRef.current * 0.35) * 0.015;

    const damp = 1 - Math.exp(-5.2 * delta);
    currentCamRef.current.x = THREE.MathUtils.lerp(currentCamRef.current.x, targetCamRef.current.x, damp);
    currentCamRef.current.y = THREE.MathUtils.lerp(currentCamRef.current.y, targetCamRef.current.y, damp);

    camera.position.set(currentCamRef.current.x, currentCamRef.current.y, CAM_Z);
    camera.lookAt(currentCamRef.current.x * 0.85, currentCamRef.current.y * 0.85, -1.0);

    // 2. Restrained emerald inner frame breathing pulse (subtle additive mask tint)
    if (pulseMatRef.current) {
      const wave = 0.5 + 0.5 * Math.sin(clockRef.current * 1.45);
      pulseMatRef.current.opacity = 0.04 + wave * 0.14;
    }

    // 3. Slow sanctuary drift on interior stars & subtle atmospheric specks
    if (starPointsRef.current) {
      starPointsRef.current.rotation.z = Math.sin(clockRef.current * 0.18) * 0.035;
      starPointsRef.current.position.y = Math.sin(clockRef.current * 0.3) * 0.018;
    }
    if (ambientPointsRef.current) {
      const posAttr = ambientPointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let ny = posAttr.getY(i) + delta * 0.03;
        if (ny > 0.95) ny = -1.0;
        posAttr.setY(i, ny);
      }
      posAttr.needsUpdate = true;
    }
  });

  if (!textures) {
    return null;
  }

  const sizeD = getExactFrustumSize(LAYER_Z.D_VOID);
  const sizeC = getExactFrustumSize(LAYER_Z.C_TUNNEL);
  const sizeB = getExactFrustumSize(LAYER_Z.B_EMERALD);
  const sizeH = getExactFrustumSize(LAYER_Z.H_GROUND);
  const sizeA = getExactFrustumSize(LAYER_Z.A_ARMOUR);

  return (
    <group>
      {/* D: Deepest Interior Sanctuary Mist */}
      <mesh position={[0, 0, LAYER_Z.D_VOID]} renderOrder={1}>
        <planeGeometry args={sizeD} />
        <meshBasicMaterial map={textures.texD} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Deep Interior Starfield (physically framed behind C & B) */}
      <points
        ref={starPointsRef}
        geometry={particles.stars.geometry}
        material={particles.stars.material}
        renderOrder={2}
      />

      {/* C: Secondary Recessed Tunnel Frames */}
      <mesh position={[0, 0, LAYER_Z.C_TUNNEL]} renderOrder={3}>
        <planeGeometry args={sizeC} />
        <meshBasicMaterial map={textures.texC} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* B: Primary Emerald Illuminated Frame + Restrained Additive Pulse Layer */}
      <mesh position={[0, 0, LAYER_Z.B_EMERALD]} renderOrder={4}>
        <planeGeometry args={sizeB} />
        <meshBasicMaterial map={textures.texB} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, LAYER_Z.B_EMERALD + 0.004]} renderOrder={5}>
        <planeGeometry args={sizeB} />
        <meshBasicMaterial
          ref={pulseMatRef}
          map={textures.texEmeraldMask}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* H: Grounded Floor Reflection & Atmospheric Backdrop */}
      <mesh position={[0, 0, LAYER_Z.H_GROUND]} renderOrder={6}>
        <planeGeometry args={sizeH} />
        <meshBasicMaterial map={textures.texH} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* A: Foreground Outer Metallic Armour & Cyan Perimeter (stationary grounded anchor) */}
      <mesh position={[0, 0, LAYER_Z.A_ARMOUR]} renderOrder={7}>
        <planeGeometry args={sizeA} />
        <meshBasicMaterial map={textures.texA} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Small number of foreground atmospheric particles */}
      <points
        ref={ambientPointsRef}
        geometry={particles.mistParticles.geometry}
        material={particles.mistParticles.material}
        renderOrder={8}
      />
    </group>
  );
}

interface GatewayPrototypeCanvasProps {
  isActive: boolean;
  pointerRef: MutableRefObject<PrototypePointerState>;
  maxParallaxScale: number;
  onReady: () => void;
  onContextLost: () => void;
}

export function GatewayPrototypeCanvas({
  isActive,
  pointerRef,
  maxParallaxScale,
  onReady,
  onContextLost,
}: GatewayPrototypeCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isActive ? 'always' : 'demand'}
      camera={{ position: [0, 0, CAM_Z], fov: CAM_FOV, near: 0.1, far: 30 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'default',
        toneMapping: THREE.NoToneMapping,
      }}
      style={{ width: '100%', height: '100%', display: 'block', background: 'transparent' }}
    >
      <LayeredGatewayScene
        pointerRef={pointerRef}
        maxParallaxScale={maxParallaxScale}
        onLoaded={onReady}
        onContextLost={onContextLost}
      />
    </Canvas>
  );
}
