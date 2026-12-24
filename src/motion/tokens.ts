/**
 * Centralized motion tokens and pure preference utilities for Coder's Hub DSPMU.
 * Mirrors the CSS custom properties defined in `src/styles/tokens.css` so
 * CSS keyframes, SVG choreography, and future motion/react transitions share
 * one authoritative timing contract.
 */

export const MOTION_STORAGE_KEY = 'coders-hub-dspmu:motion-preference';

export type StoredMotionPreference = 'auto' | 'paused';
export type MotionDisplayMode = 'active' | 'paused' | 'reduced';
export type MotionIntensity = 'subtle' | 'standard' | 'cinematic';

export const MOTION_DURATIONS_MS = {
  /** Micro state changes: button/link/chip hover, focus rings */
  stateChange: 120,
  /** Compact UI feedback: drawer, filter underline, badge transitions */
  uiFeedback: 180,
  /** Section/card entrance baseline (aligned with Stitch surface-enter token) */
  surfaceEnter: 400,
  /** Simplified coordinated mobile hero entrance */
  architecturalMobile: 920,
  /** Coordinated desktop hero entrance + energy trace + shield sheen */
  architecturalDesktop: 1550,
  /** Slow ambient orbital drift token from Stitch */
  orbitalDrift: 12000,
} as const;

export const MOTION_EASING = {
  /** Crisp hover/focus color and border changes */
  stateChange: 'cubic-bezier(0.2, 0, 0, 1)',
  /** Architectural deceleration into rest (matches Stitch surface-enter) */
  surfaceEnter: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** Controlled mechanical travel with clean landing */
  signalTravel: 'cubic-bezier(0.22, 1, 0.36, 1)',
  /** Smooth ambient response */
  orbitalDrift: 'linear',
} as const;

export const MOTION_STAGGER_MS = {
  tight: 45,
  normal: 75,
  editorial: 110,
} as const;

/** Phase E7 shared micro-interaction timing contracts (ms). */
export const INTERACTION_TIMING = {
  pressMs: 90,
  hoverMs: 180,
  cardHoverMs: 220,
  dialogEnterMs: 220,
  dialogExitMs: 150,
  accordionMs: 210,
} as const;

export const MOTION_INTENSITY = {
  subtle: {
    distancePx: 8,
    scaleDelta: 0.01,
    opacityStart: 0.85,
  },
  standard: {
    distancePx: 14,
    scaleDelta: 0.02,
    opacityStart: 0.0,
  },
  cinematic: {
    distancePx: 22,
    scaleDelta: 0.03,
    opacityStart: 0.0,
  },
} as const;

/**
 * Shared Phase E2 coordinated homepage entrance timeline (ms).
 * Builds directly on Phase E1 architectural energy trace so rail pulses,
 * staggered headline settle, Conquer. punctuation spark, and WebGL shield
 * studio sheen run off one clock.
 */
export const HERO_ENERGY_TRACE_TIMING = {
  leftRailStartMs: 0,
  leftRailDurationMs: 380,
  emeraldEndpointPeakMs: 380,
  anticipationGapMs: 120, // 0.38s -> 0.50s quiet anticipation across empty architectural gap
  cyanEndpointStartMs: 500,
  rightRailStartMs: 520,
  rightRailDurationMs: 430,
  settleDurationMs: 120,
  totalDesktopMs: 1550,
  totalMobileMs: 920,
} as const;

export const HERO_ENTRANCE_SHIELD_SHEEN = {
  startSec: 0.65,
  endSec: 1.38,
  maxIntensity: 2.35,
} as const;

/**
 * Pure deterministic studio sheen envelope (0 -> 1 -> 0) aligned to the shared
 * homepage entrance clock. If WebGL initializes after `endSec`, returns 0 so
 * late WebGL readiness never triggers a disconnected second entrance.
 */
export function computeShieldEntranceSheen(elapsedSec: number): {
  active: boolean;
  progress: number;
  intensity: number;
  lightX: number;
} {
  const { startSec, endSec, maxIntensity } = HERO_ENTRANCE_SHIELD_SHEEN;
  if (!Number.isFinite(elapsedSec) || elapsedSec < startSec || elapsedSec >= endSec) {
    return { active: false, progress: elapsedSec >= endSec ? 1 : 0, intensity: 0, lightX: 4.2 };
  }
  const progress = (elapsedSec - startSec) / (endSec - startSec);
  const rise = Math.min(1, progress / 0.32);
  const fall = Math.min(1, (1 - progress) / 0.36);
  const smooth = (v: number) => v * v * (3 - 2 * v);
  const intensity = smooth(rise) * smooth(fall) * maxIntensity;
  const lightX = -4.2 + progress * 8.4;
  return { active: true, progress, intensity, lightX };
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface MotionResolution {
  /** True when the OS requests reduced motion (`prefers-reduced-motion: reduce`). */
  isReducedByOs: boolean;
  /** True when the user explicitly paused motion via the shared toggle. */
  isPausedByUser: boolean;
  /** True when the browser tab/document is currently hidden. */
  isTabHidden: boolean;
  /** Effective UI label mode (tab visibility suspends execution without rewriting user preference). */
  mode: MotionDisplayMode;
  /** True when continuous or choreographed animations may actively run. */
  canAnimate: boolean;
  /** True when reduced-motion static fallbacks must replace WebGL or complex reveals. */
  prefersStaticFallback: boolean;
}

export function normalizeStoredPreference(
  raw: string | null | undefined
): StoredMotionPreference {
  return raw === 'paused' ? 'paused' : 'auto';
}

export function readStoredMotionPreference(
  storage?: StorageLike | null
): StoredMotionPreference {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? safeGetLocalStorage()
        : null;

  if (!target) return 'auto';
  try {
    return normalizeStoredPreference(target.getItem(MOTION_STORAGE_KEY));
  } catch {
    return 'auto';
  }
}

export function writeStoredMotionPreference(
  preference: StoredMotionPreference,
  storage?: StorageLike | null
): boolean {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? safeGetLocalStorage()
        : null;

  if (!target) return false;
  try {
    target.setItem(MOTION_STORAGE_KEY, preference);
    return true;
  } catch {
    return false;
  }
}

function safeGetLocalStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function resolveMotionState(input: {
  isReducedByOs: boolean;
  storedPreference: StoredMotionPreference;
  isTabHidden: boolean;
}): MotionResolution {
  const isPausedByUser = input.storedPreference === 'paused';
  const mode: MotionDisplayMode = input.isReducedByOs
    ? 'reduced'
    : isPausedByUser
      ? 'paused'
      : 'active';

  return {
    isReducedByOs: input.isReducedByOs,
    isPausedByUser,
    isTabHidden: input.isTabHidden,
    mode,
    canAnimate: mode === 'active' && !input.isTabHidden,
    prefersStaticFallback: input.isReducedByOs,
  };
}

export interface HeroTraceEligibilityInput {
  pathname: string;
  hash: string;
  alreadyConsumed: boolean;
  canAnimate: boolean;
}

export function shouldPlayHeroEnergyTrace(
  input: HeroTraceEligibilityInput
): boolean {
  if (input.alreadyConsumed) return false;
  if (input.pathname !== '/') return false;
  if (input.hash.length > 0) return false;
  return input.canAnimate;
}
