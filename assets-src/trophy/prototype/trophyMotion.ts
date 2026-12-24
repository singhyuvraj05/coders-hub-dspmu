export interface TrophyUnveilingState {
  /** Stage 1 (0.00 - 0.42s): Concentrated studio sweep across split pedestal */
  pedestalSweep: number;
  /** Stage 2 (0.25 - 0.95s): Upward emerald energy travel along internal fissures */
  emeraldTravel: number;
  /** Stage 3 (0.55 - 1.35s): Diagonal studio reflection envelope & linear progress across brushed faces */
  silverReveal: number;
  silverSweepPos: number;
  /** Stage 4 (1.00 - 1.65s): Folded V-crown catchlight envelope & sweep progress */
  crownGlint: number;
  crownSweepPos: number;
  /** Stage 5 (1.20 - 2.10s): Opposing travelling orbital band reflections settling into exhibition idle */
  orbitalSweep: number;
  /** Immediate silhouette presence (0.94 -> 1.00 over 0.55s; zero dark load flash) */
  baseLift: number;
  isSettled: boolean;
}

export const TROPHY_UNVEILING_DURATION = 2.1;
export const TROPHY_CAM_FOV = 38;
export const TROPHY_CAM_Z = 5.0;

// D4.1B: Pedestal remains physically anchored (zero whole-sculpture pointer translation);
// cursor depth parallax drives multi-plane 3D particles & facet-normal studio reflections.
export const MAX_TROPHY_CAM_X = 0.0;
export const MAX_TROPHY_CAM_Y = 0.0;

// Preserved baseline camera bounds only for optional D4.1 vs D4.1B comparison mode
export const LEGACY_MAX_TROPHY_CAM_X = 0.14;
export const LEGACY_MAX_TROPHY_CAM_Y = 0.085;

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function clampUnit(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(-1, Math.min(1, v));
}

export function computeTrophyUnveiling(elapsedSec: number): TrophyUnveilingState {
  const t = Math.max(0, elapsedSec);

  // 0.00 - 0.42s: Concentrated pedestal reflection sweep
  const pedestalSweep = smoothstep(0.0, 0.42, t);

  // 0.25 - 0.95s: Upward emerald fissure pulse (base -> crown)
  const emeraldTravel = smoothstep(0.25, 0.95, t);

  // 0.55 - 1.35s: Broad diagonal studio reflection across brushed titanium faces
  const silverSweepPos = smoothstep(0.55, 1.35, t);
  const silverEnvelope = smoothstep(0.55, 0.78, t) * (1 - smoothstep(1.18, 1.42, t));
  const silverReveal = silverEnvelope;

  // 1.00 - 1.65s: Precision silver-cyan catchlight across folded V-crown
  const crownSweepPos = smoothstep(1.0, 1.65, t);
  const crownEnvelope = smoothstep(1.0, 1.22, t) * (1 - smoothstep(1.48, 1.72, t));
  const crownGlint = crownEnvelope;

  // 1.20 - 2.10s: Opposing orbital reflection arcs settling smoothly into idle
  const orbitalSweep = smoothstep(1.2, TROPHY_UNVEILING_DURATION, t);

  // Immediate silhouette visibility from frame 0
  const baseLift = 0.94 + 0.06 * smoothstep(0.0, 0.55, t);

  return {
    pedestalSweep,
    emeraldTravel,
    silverReveal,
    silverSweepPos,
    crownGlint,
    crownSweepPos,
    orbitalSweep,
    baseLift,
    isSettled: t >= TROPHY_UNVEILING_DURATION,
  };
}

export function getSquareFrustumSize(layerZ: number): number {
  const dist = TROPHY_CAM_Z - layerZ;
  return 2 * dist * Math.tan(((TROPHY_CAM_FOV / 2) * Math.PI) / 180);
}

export function dampFactor(speed: number, delta: number): number {
  return 1 - Math.exp(-speed * Math.min(delta, 0.05));
}
