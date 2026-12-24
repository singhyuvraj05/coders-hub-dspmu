/**
 * Phase E6 — Atmospheric Depth and Architectural Background Motion.
 *
 * Pure route profiles, 64px blueprint-lattice signal specifications,
 * ambient illumination timing contracts, and fine-pointer helpers.
 * Zero DOM globals required at module evaluation time so unit tests run
 * directly under `node --experimental-strip-types`.
 */

export type AtmosphereRoute =
  | 'home'
  | 'about'
  | 'events'
  | 'projects'
  | 'team'
  | 'achievements'
  | 'gallery'
  | 'join';

export type AtmosphereIntensity = 'quiet' | 'restrained' | 'signature';

export type AtmosphereTone = 'emerald' | 'cyan';

/**
 * Pixel cell size matching `.technical-blueprint-grid` (`background-size: 64px 64px`)
 * in `src/styles/surfaces.css`.
 */
export const BLUEPRINT_GRID_CELL_PX = 64;

export interface AmbientDriftSpec {
  id: string;
  tone: AtmosphereTone;
  /** CSS width/height bounds for localized radial wash (never full-document). */
  widthPx: number;
  heightPx: number;
  topPercent: string;
  leftPercent: string;
  peakOpacity: number;
  durationSec: number;
  delaySec: number;
  variant: 'a' | 'b' | 'c';
  /** Keep secondary ambient layers desktop-only for mid-range mobile efficiency. */
  desktopOnly?: boolean;
}

export interface GridSignalSpec {
  id: string;
  axis: 'h' | 'v';
  tone: AtmosphereTone;
  /** Lattice index multiplied by `BLUEPRINT_GRID_CELL_PX` (`64px`). */
  latticeIndex: number;
  /** Anchor edge for horizontal segments; vertical segments always anchor left for exact lattice alignment. */
  anchorEdge: 'left' | 'right';
  /** Track length along the active axis (`px`). */
  spanPx: number;
  /** Optional cross-axis offset from `anchorEdge` for horizontal segments (`px`), keeping 64px grid multiples. */
  crossOffsetPx?: number;
  /** Full loop duration in seconds; active sweep uses ~15% (`~1.6–2.9s`), leaving ~85% quiet. */
  cycleSec: number;
  delaySec: number;
  /** Optional tiny intersection pulse anchored on an exact left-measured `64px` lattice corner. */
  nodeLatticeLeft?: number;
  nodeLatticeTop?: number;
}

export interface RouteAtmosphereProfile {
  route: AtmosphereRoute;
  intensity: AtmosphereIntensity;
  /** Existing route-specific static wash class from `src/styles/surfaces.css`. */
  staticAtmosphereClass: string;
  /** Restrained fine-pointer studio wash (disabled on touch, reduced motion, and 3D-dominated routes). */
  pointerEnabled: boolean;
  /** Peak opacity of the localized pointer-responsive background light (`0–0.06`). */
  pointerPeakOpacity: number;
  /** Maximum damped pointer travel distance (`px`). */
  pointerMaxOffsetPx: number;
  /** Low-amplitude localized ambient illumination layers (18–35s cycles). */
  ambientDrifts: readonly AmbientDriftSpec[];
  /** Sparse, pixel-aligned 64px blueprint grid signals (`>= 768px` only). */
  gridSignals: readonly GridSignalSpec[];
}

export const ATMOSPHERE_TIMING = {
  minDriftSec: 18,
  maxDriftSec: 36,
  heroRimDriftSec: 28,
  minSignalVisibleSec: 1.4,
  maxSignalVisibleSec: 3.0,
  signalActiveFraction: 0.16,
  pointerDampAlpha: 0.08,
  pointerSettleEpsilonPx: 0.18,
  offscreenRootMargin: '120px 0px',
} as const;

export const ROUTE_ATMOSPHERE_PROFILES: Record<
  AtmosphereRoute,
  RouteAtmosphereProfile
> = {
  home: {
    route: 'home',
    intensity: 'signature',
    staticAtmosphereClass: 'ambient-emerald-wash',
    pointerEnabled: true,
    pointerPeakOpacity: 0.055,
    pointerMaxOffsetPx: 42,
    ambientDrifts: [
      {
        id: 'home-pine-upper',
        tone: 'emerald',
        widthPx: 680,
        heightPx: 540,
        topPercent: '6%',
        leftPercent: '62%',
        peakOpacity: 0.075,
        durationSec: 24,
        delaySec: 0,
        variant: 'a',
      },
      {
        id: 'home-cyan-mid',
        tone: 'cyan',
        widthPx: 620,
        heightPx: 520,
        topPercent: '40%',
        leftPercent: '6%',
        peakOpacity: 0.055,
        durationSec: 31,
        delaySec: -9,
        variant: 'b',
        desktopOnly: true,
      },
      {
        id: 'home-emerald-lower',
        tone: 'emerald',
        widthPx: 720,
        heightPx: 560,
        topPercent: '72%',
        leftPercent: '56%',
        peakOpacity: 0.06,
        durationSec: 27,
        delaySec: -14,
        variant: 'c',
        desktopOnly: true,
      },
    ],
    gridSignals: [
      {
        id: 'home-sig-h-upper',
        axis: 'h',
        tone: 'emerald',
        latticeIndex: 10, // y = 640px (between intro and disciplines)
        anchorEdge: 'right',
        spanPx: 320,
        crossOffsetPx: 0,
        cycleSec: 13.5, // ~2.16s visible sweep
        delaySec: 1.2,
      },
      {
        id: 'home-sig-v-left',
        axis: 'v',
        tone: 'cyan',
        latticeIndex: 1, // x = 64px (aligned with xl page margin gutter)
        anchorEdge: 'left',
        spanPx: 256,
        crossOffsetPx: 14 * BLUEPRINT_GRID_CELL_PX, // y = 896px
        cycleSec: 17.5, // ~2.80s visible sweep
        delaySec: 5.5,
        nodeLatticeLeft: 1,
        nodeLatticeTop: 14,
      },
      {
        id: 'home-sig-h-lower',
        axis: 'h',
        tone: 'emerald',
        latticeIndex: 42, // y = 2688px (well clear of terminal viewport center)
        anchorEdge: 'left',
        spanPx: 256,
        crossOffsetPx: 0,
        cycleSec: 16.0, // ~2.56s visible sweep
        delaySec: 9.0,
        nodeLatticeLeft: 2,
        nodeLatticeTop: 42,
      },
    ],
  },
  about: {
    route: 'about',
    intensity: 'quiet',
    staticAtmosphereClass: 'about-atmosphere',
    pointerEnabled: false,
    pointerPeakOpacity: 0,
    pointerMaxOffsetPx: 0,
    ambientDrifts: [
      {
        id: 'about-pine-drift',
        tone: 'emerald',
        widthPx: 620,
        heightPx: 500,
        topPercent: '12%',
        leftPercent: '58%',
        peakOpacity: 0.055,
        durationSec: 32,
        delaySec: -4,
        variant: 'a',
      },
    ],
    gridSignals: [
      {
        id: 'about-sig-v-margin',
        axis: 'v',
        tone: 'emerald',
        latticeIndex: 1, // x = 64px margin rail
        anchorEdge: 'left',
        spanPx: 192,
        crossOffsetPx: 9 * BLUEPRINT_GRID_CELL_PX,
        cycleSec: 18.0,
        delaySec: 3.0,
      },
    ],
  },
  events: {
    route: 'events',
    intensity: 'restrained',
    staticAtmosphereClass: 'events-atmosphere',
    pointerEnabled: true,
    pointerPeakOpacity: 0.045,
    pointerMaxOffsetPx: 36,
    ambientDrifts: [
      {
        id: 'events-emerald-upper',
        tone: 'emerald',
        widthPx: 640,
        heightPx: 520,
        topPercent: '8%',
        leftPercent: '60%',
        peakOpacity: 0.065,
        durationSec: 26,
        delaySec: -2,
        variant: 'a',
      },
      {
        id: 'events-cyan-lower',
        tone: 'cyan',
        widthPx: 560,
        heightPx: 460,
        topPercent: '58%',
        leftPercent: '10%',
        peakOpacity: 0.045,
        durationSec: 32,
        delaySec: -11,
        variant: 'b',
        desktopOnly: true,
      },
    ],
    gridSignals: [
      {
        id: 'events-sig-h-top',
        axis: 'h',
        tone: 'emerald',
        latticeIndex: 11, // y = 704px
        anchorEdge: 'right',
        spanPx: 256,
        crossOffsetPx: 0,
        cycleSec: 14.0,
        delaySec: 2.0,
      },
      {
        id: 'events-sig-v-margin',
        axis: 'v',
        tone: 'cyan',
        latticeIndex: 1, // x = 64px
        anchorEdge: 'left',
        spanPx: 192,
        crossOffsetPx: 15 * BLUEPRINT_GRID_CELL_PX,
        cycleSec: 18.5,
        delaySec: 8.5,
        nodeLatticeLeft: 1,
        nodeLatticeTop: 15,
      },
    ],
  },
  projects: {
    route: 'projects',
    intensity: 'restrained',
    staticAtmosphereClass: 'projects-atmosphere',
    pointerEnabled: true,
    pointerPeakOpacity: 0.045,
    pointerMaxOffsetPx: 36,
    ambientDrifts: [
      {
        id: 'projects-emerald-upper',
        tone: 'emerald',
        widthPx: 640,
        heightPx: 520,
        topPercent: '10%',
        leftPercent: '62%',
        peakOpacity: 0.065,
        durationSec: 24,
        delaySec: -5,
        variant: 'b',
      },
      {
        id: 'projects-cyan-lower',
        tone: 'cyan',
        widthPx: 580,
        heightPx: 480,
        topPercent: '64%',
        leftPercent: '24%',
        peakOpacity: 0.048,
        durationSec: 30,
        delaySec: -12,
        variant: 'c',
        desktopOnly: true,
      },
    ],
    gridSignals: [
      {
        id: 'projects-sig-v-margin',
        axis: 'v',
        tone: 'cyan',
        latticeIndex: 1, // x = 64px
        anchorEdge: 'left',
        spanPx: 256,
        crossOffsetPx: 10 * BLUEPRINT_GRID_CELL_PX,
        cycleSec: 15.0,
        delaySec: 1.5,
        nodeLatticeLeft: 1,
        nodeLatticeTop: 10,
      },
      {
        id: 'projects-sig-h-mid',
        axis: 'h',
        tone: 'emerald',
        latticeIndex: 20, // y = 1280px
        anchorEdge: 'right',
        spanPx: 320,
        crossOffsetPx: 0,
        cycleSec: 17.0,
        delaySec: 7.5,
      },
    ],
  },
  team: {
    route: 'team',
    intensity: 'quiet',
    staticAtmosphereClass: 'team-atmosphere',
    pointerEnabled: false,
    pointerPeakOpacity: 0,
    pointerMaxOffsetPx: 0,
    ambientDrifts: [
      {
        id: 'team-pine-drift',
        tone: 'emerald',
        widthPx: 600,
        heightPx: 480,
        topPercent: '14%',
        leftPercent: '56%',
        peakOpacity: 0.055,
        durationSec: 29,
        delaySec: -6,
        variant: 'c',
      },
    ],
    gridSignals: [
      {
        id: 'team-sig-h-perimeter',
        axis: 'h',
        tone: 'cyan',
        latticeIndex: 12, // y = 768px (well clear of topology SVG connections)
        anchorEdge: 'left',
        spanPx: 256,
        crossOffsetPx: 0,
        cycleSec: 18.5,
        delaySec: 4.0,
        nodeLatticeLeft: 1,
        nodeLatticeTop: 12,
      },
    ],
  },
  achievements: {
    route: 'achievements',
    intensity: 'quiet',
    staticAtmosphereClass: 'achievements-atmosphere',
    pointerEnabled: false,
    pointerPeakOpacity: 0,
    pointerMaxOffsetPx: 0,
    ambientDrifts: [
      {
        id: 'achievements-exhibition-drift',
        tone: 'emerald',
        widthPx: 580,
        heightPx: 480,
        topPercent: '52%',
        leftPercent: '8%',
        peakOpacity: 0.05,
        durationSec: 30,
        delaySec: -8,
        variant: 'a',
      },
    ],
    gridSignals: [
      {
        id: 'achievements-sig-h-archive',
        axis: 'h',
        tone: 'emerald',
        latticeIndex: 22, // y = 1408px (lower archive only, never behind Trophy)
        anchorEdge: 'right',
        spanPx: 256,
        crossOffsetPx: 0,
        cycleSec: 18.0,
        delaySec: 5.0,
      },
    ],
  },
  gallery: {
    route: 'gallery',
    intensity: 'quiet',
    staticAtmosphereClass: 'gallery-atmosphere',
    pointerEnabled: false,
    pointerPeakOpacity: 0,
    pointerMaxOffsetPx: 0,
    ambientDrifts: [
      {
        id: 'gallery-edge-drift',
        tone: 'emerald',
        widthPx: 540,
        heightPx: 440,
        topPercent: '6%',
        leftPercent: '42%',
        peakOpacity: 0.04,
        durationSec: 34,
        delaySec: -3,
        variant: 'b',
        desktopOnly: true,
      },
    ],
    gridSignals: [],
  },
  join: {
    route: 'join',
    intensity: 'restrained',
    staticAtmosphereClass: 'join-atmosphere',
    pointerEnabled: false,
    pointerPeakOpacity: 0,
    pointerMaxOffsetPx: 0,
    ambientDrifts: [
      {
        id: 'join-lower-drift',
        tone: 'emerald',
        widthPx: 620,
        heightPx: 500,
        topPercent: '58%',
        leftPercent: '12%',
        peakOpacity: 0.055,
        durationSec: 28,
        delaySec: -7,
        variant: 'c',
      },
    ],
    gridSignals: [
      {
        id: 'join-sig-h-lower',
        axis: 'h',
        tone: 'emerald',
        latticeIndex: 18, // y = 1152px (below Digital Gateway hero)
        anchorEdge: 'left',
        spanPx: 256,
        crossOffsetPx: 0,
        cycleSec: 17.0,
        delaySec: 3.5,
        nodeLatticeLeft: 2,
        nodeLatticeTop: 18,
      },
    ],
  },
};

export function supportsFinePointerAtmosphere(input: {
  pointerEnabled: boolean;
  canAnimate: boolean;
  isDesktopWidth: boolean;
  hasFinePointer: boolean;
  canHover: boolean;
}): boolean {
  return (
    input.pointerEnabled &&
    input.canAnimate &&
    input.isDesktopWidth &&
    input.hasFinePointer &&
    input.canHover
  );
}

export function clampAtmosphereOffset(
  normalized: number,
  maxOffsetPx: number
): number {
  if (!Number.isFinite(normalized) || maxOffsetPx <= 0) return 0;
  const clamped = Math.max(-1, Math.min(1, normalized));
  return clamped * maxOffsetPx;
}

export function dampAtmosphereValue(
  current: number,
  target: number,
  alpha: number
): number {
  if (!Number.isFinite(current) || !Number.isFinite(target)) return 0;
  const clampedAlpha = Math.max(0.01, Math.min(1, alpha));
  return current + (target - current) * clampedAlpha;
}
