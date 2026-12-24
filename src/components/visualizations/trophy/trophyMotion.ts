export interface TrophyEntranceState {
  /** 0.00 - 0.40s: Soft emerald floor bounce establishes the base */
  floorGlowBoot: number;
  /** 0.15 - 0.75s: Concentrated studio light sweep across pedestal & lower titanium faces */
  pedestalSweep: number;
  /** 0.35 - 1.15s: Upward emerald fissure pulse climbing toward V-crown */
  emeraldTravel: number;
  /** 0.60 - 1.45s: Diagonal brushed-silver facet reveal envelope & sweep progress */
  silverReveal: number;
  silverSweepPos: number;
  /** 0.85 - 1.62s & 0.98 - 1.75s: Offset opposing highlights along both orbital ribbons */
  orbitalSweepA: number;
  orbitalSweepB: number;
  /** 1.15 - 1.95s: Concentrated cyan-silver highlight across folded V-crown lips */
  crownGlint: number;
  crownSweepPos: number;
  /** 1.75 - 2.25s: Smooth exhibition idle transition */
  settleProgress: number;
  isSettled: boolean;
}

export const TROPHY_ENTRANCE_DURATION_SEC = 2.25;
export const TROPHY_CAM_FOV = 38;
export const TROPHY_CAM_Z = 5.0;

// Camera & pedestal remain physically grounded; pointer energy drives directional lighting & particle depth parallax.
export const MAX_TROPHY_PARTICLE_OFFSET_X = 0.14;
export const MAX_TROPHY_PARTICLE_OFFSET_Y = 0.085;

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

export function computeTrophyEntranceState(
  elapsedSec: number
): TrophyEntranceState {
  const t = Math.max(0, elapsedSec);

  // Stage 1 (0.00 - 0.40s): Subtle emerald floor reflection establishes the base
  const floorGlowBoot = smoothstep(0.0, 0.4, t);

  // Stage 2 (0.15 - 0.75s): Soft studio reflection sweeps across pedestal & lower surfaces
  const pedestalSweep = smoothstep(0.15, 0.75, t);

  // Stage 3 (0.35 - 1.15s): Emerald energy rises through internal fissures toward the crown
  const emeraldTravel = smoothstep(0.35, 1.15, t);

  // Stage 4 (0.60 - 1.45s): Directional silver reflection reveals brushed titanium depth
  const silverSweepPos = smoothstep(0.6, 1.45, t);
  const silverReveal =
    smoothstep(0.6, 0.85, t) * (1 - smoothstep(1.25, 1.52, t));

  // Stage 5 (0.85 - 1.75s): Opposing metallic highlights along both orbital ribbons with offset timing
  const orbitalSweepA = smoothstep(0.85, 1.62, t);
  const orbitalSweepB = smoothstep(0.98, 1.75, t);

  // Stage 6 (1.15 - 1.95s): Concentrated cyan highlight accents folded V-crown crest
  const crownSweepPos = smoothstep(1.15, 1.95, t);
  const crownGlint =
    smoothstep(1.15, 1.38, t) * (1 - smoothstep(1.72, 2.02, t));

  // Stage 7 (1.75 - 2.25s): Seamless settle into exhibition idle
  const settleProgress = smoothstep(1.75, TROPHY_ENTRANCE_DURATION_SEC, t);

  return {
    floorGlowBoot,
    pedestalSweep,
    emeraldTravel,
    silverReveal,
    silverSweepPos,
    orbitalSweepA,
    orbitalSweepB,
    crownGlint,
    crownSweepPos,
    settleProgress,
    isSettled: t >= TROPHY_ENTRANCE_DURATION_SEC,
  };
}

export function getSquareFrustumSize(layerZ: number): number {
  const dist = TROPHY_CAM_Z - layerZ;
  return 2 * dist * Math.tan(((TROPHY_CAM_FOV / 2) * Math.PI) / 180);
}

export function dampFactor(speed: number, delta: number): number {
  return 1 - Math.exp(-speed * Math.min(delta, 0.05));
}
