export interface GatewayParallaxTarget {
  camX: number;
  camY: number;
  lookX: number;
  lookY: number;
}

export interface EntranceStageValues {
  /** Stage 1 (0.00s - 0.58s): Cyan perimeter sweep travel 0 -> 1 */
  awakenSweep: number;
  /** Stage 2 (0.22s - 0.92s): Primary emerald archway surge envelope */
  stage2Boost: number;
  /** Stage 3 (0.42s - 1.18s): Recessed tunnel inward cascade envelope */
  stage3Tunnel: number;
  /** Stage 4 (0.62s - 1.38s): Interior particle emergence opacity 0 -> 1 */
  stage4Particles: number;
  /** Stage 5 (0.10s - 1.55s): Synchronized floor reflection intensity */
  groundSync: number;
  /** True once full 1.55s activation sequence has completed */
  isSettled: boolean;
}

export const GATEWAY_ART_ASPECT = 1024 / 765;
export const GATEWAY_CAM_FOV = 38;
export const GATEWAY_CAM_Z = 5.0;

/**
 * Validated D3.1 depth tiers keeping <= 3px separation between B and C
 * so baked orbital hairlines show zero visible seam stepping at max parallax.
 */
export const GATEWAY_LAYER_Z = {
  D_VOID: -0.82,
  PARTICLES_INNER_MAX: -0.52,
  PARTICLES_INNER_MIN: -0.9,
  C_TUNNEL: -0.46,
  B_EMERALD: -0.22,
  H_GROUND: -0.02,
  A_ARMOUR: 0.0,
  PARTICLES_OUTER: 0.14,
} as const;

/** Safe D3.1-verified camera parallax bounds (keeps floor & outer filaments grounded). */
export const MAX_PARALLAX_CAM_X = 0.2;
export const MAX_PARALLAX_CAM_Y = 0.11;

export const ENTRANCE_DURATION_SEC = 1.55;

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

export function computeParallaxTarget(
  pointerX: number,
  pointerY: number,
  isInteracting: boolean,
  idleTimeSec: number
): GatewayParallaxTarget {
  const clampedX = clampUnit(pointerX);
  const clampedY = clampUnit(pointerY);

  // Autonomous low-amplitude drift on touch or unhovered desktop idle
  const idleX = Math.sin(idleTimeSec * 0.34) * 0.022;
  const idleY = Math.cos(idleTimeSec * 0.27) * 0.012;

  const camX = isInteracting ? clampedX * MAX_PARALLAX_CAM_X : idleX;
  const camY = isInteracting ? clampedY * MAX_PARALLAX_CAM_Y : idleY;

  return {
    camX,
    camY,
    lookX: camX * 0.86,
    lookY: camY * 0.86,
  };
}

/**
 * Evaluates overlapping 5-stage 1.55s activation choreography cleanly eased
 * so Frame 0 preserves resting silhouette/brightness without dark flashes.
 */
export function computeEntranceStages(elapsedSec: number): EntranceStageValues {
  const t = Math.max(0, elapsedSec);

  // Stage 1: Awakening cyan perimeter sweep (0.00 -> 0.58s)
  const awakenSweep = smoothstep(0.0, 0.58, t);

  // Stage 2: Energy transmission on primary emerald frame (0.20 -> 1.15s)
  const s2Rise = smoothstep(0.2, 0.58, t);
  const s2Settle = 1 - smoothstep(0.65, 1.35, t);
  const stage2Boost = s2Rise * (0.35 + 0.65 * s2Settle);

  // Stage 3: Dimensional activation cascading into recessed tunnel (0.40 -> 1.25s)
  const s3Rise = smoothstep(0.4, 0.78, t);
  const s3Settle = 1 - smoothstep(0.84, 1.45, t);
  const stage3Tunnel = s3Rise * (0.28 + 0.72 * s3Settle);

  // Stage 4: Interior depth particles start visibly poised (0.55) and smoothly emerge to full flow (1.0)
  const stage4Particles = 0.55 + 0.45 * smoothstep(0.42, 1.3, t);

  // Stage 5: Ground reflection synchronizes smoothly with energy peak then settles
  const groundRise = smoothstep(0.12, 0.65, t);
  const groundSettle = 1 - smoothstep(0.75, 1.52, t);
  const groundSync = groundRise * groundSettle * 0.36;

  return {
    awakenSweep,
    stage2Boost,
    stage3Tunnel,
    stage4Particles,
    groundSync,
    isSettled: t >= ENTRANCE_DURATION_SEC,
  };
}

export function getExactFrustumSize(layerZ: number): [number, number] {
  const distance = GATEWAY_CAM_Z - layerZ;
  const height = 2 * distance * Math.tan(((GATEWAY_CAM_FOV / 2) * Math.PI) / 180);
  const width = height * GATEWAY_ART_ASPECT;
  return [width, height];
}

export function dampFactor(speed: number, delta: number): number {
  return 1 - Math.exp(-speed * Math.min(delta, 0.05));
}
