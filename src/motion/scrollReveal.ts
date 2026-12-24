/**
 * Pure scroll-reveal eligibility, viewport-line evaluation, phase resolution,
 * and authoritative timing contracts for homepage Phase E3.2 & E3.3 sections.
 *
 * Every timing constant below is the single source of truth shared by React
 * inline CSS custom properties, unit tests, and ANIMATIONS.md.
 */

export type RevealPhase = 'pending' | 'revealing' | 'revealed';

export type ViewportRevealState = 'wait' | 'reveal' | 'scrolled-past';

export const SCROLL_REVEAL_DEFAULTS = {
  /**
   * Default leading-edge activation line as a fraction of viewport height.
   * `0.84` triggers when an element's top edge rises into the upper 84% of the
   * viewport (16% above the bottom edge), well inside the 80–88% target band.
   */
  triggerLineRatio: 0.84,
  /** Derived percentage rootMargin fallback matching `triggerLineRatio`. */
  rootMargin: '0px 0px -16% 0px',
  /** Fire on initial leading-edge crossing regardless of tall-element ratio. */
  thresholds: [0] as number[],
} as const;

export function clampTriggerLineRatio(triggerLineRatio: number): number {
  return Math.min(0.88, Math.max(0.8, triggerLineRatio));
}

export function buildTriggerRootMargin(triggerLineRatio: number): string {
  const clamped = clampTriggerLineRatio(triggerLineRatio);
  const bottomInsetPct = Math.round((1 - clamped) * 100);
  return `0px 0px -${bottomInsetPct}% 0px`;
}

/**
 * Computes an explicit pixel bottom rootMargin from the current viewport height
 * so portrait, landscape, and resized viewports hit the exact target line.
 */
export function buildPixelRootMargin(
  viewportHeight: number,
  triggerLineRatio: number
): string {
  const vh = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 800;
  const clamped = clampTriggerLineRatio(triggerLineRatio);
  const bottomInsetPx = Math.round(vh * (1 - clamped));
  return `0px 0px -${bottomInsetPx}px 0px`;
}

/** Detects when scrolling is within `thresholdPx` of the bottom of the document. */
export function isNearDocumentBottom(input: {
  scrollY: number;
  viewportHeight: number;
  scrollHeight: number;
  thresholdPx?: number;
}): boolean {
  const threshold = input.thresholdPx ?? 24;
  if (input.scrollHeight <= 0 || input.viewportHeight <= 0) return false;
  return input.scrollY + input.viewportHeight >= input.scrollHeight - threshold;
}

/** Section 01A — Collective Introduction heading & narrative (`intro-header`) */
export const INTRO_SECTION_TIMING = {
  totalDesktopMs: 920,
  totalMobileMs: 680,
  triggerLineRatio: 0.85,
  markerMs: 360,
  headlineLine1DelayMs: 100,
  headlineLine2DelayMs: 210,
  headlineDurationMs: 520,
  narrativeDelayMs: 280,
  institutionDelayMs: 370,
  ledgerBorderDelayMs: 0,
  ledgerCellStartMs: 120,
  ledgerCellStaggerMs: 85,
} as const;

/**
 * Section 01B — Decoupled Statistics Ledger (`intro-ledger`).
 * Relative strictly to the ledger's own activation (`t = 0ms`).
 * Complete desktop sequence: max(375+240, 455+320, 490+280) = 775ms (target 650–850ms).
 */
export const INTRO_LEDGER_TIMING = {
  triggerLineRatio: 0.84,
  borderSignalDelayMs: 0,
  borderSignalDurationMs: 420,
  cellStartMs: 120,
  cellStaggerDesktopMs: 85,
  cellStaggerMobileMs: 55,
  barOffsetMs: 0,
  barDurationMs: 240,
  headOffsetMs: 50,
  headDurationMs: 240,
  iconSparkOffsetMs: 80,
  iconSparkDurationMs: 320,
  valueOffsetMs: 115,
  valueDurationMs: 280,
  totalDesktopMs: 775,
  totalMobileMs: 680,
} as const;

/** Section 02 — Disciplines header & per-card asymmetric modular assembly */
export const DISCIPLINES_SECTION_TIMING = {
  headerTriggerLineRatio: 0.85,
  cardTriggerLineRatio: 0.83,
  headerDurationMs: 380,
  cardRowDelaysDesktopMs: [0, 115, 40, 155] as const,
  cardWideDurationMs: 540,
  cardNarrowDurationMs: 480,
  bracketOffsetMs: 150,
  bracketDurationMs: 300,
  barOffsetMs: 120,
  barDurationMs: 300,
  iconOffsetMs: 110,
  iconDurationMs: 360,
  totalDesktopMs: 695,
  totalMobileMs: 540,
} as const;

/** Section 03 — Featured Events (`Scheduled Sequence Activation`) */
export const EVENTS_SECTION_TIMING = {
  headerTriggerLineRatio: 0.85,
  featuredTriggerLineRatio: 0.84,
  ledgerRowTriggerLineRatio: 0.83,
  headerSignalDurationMs: 420,
  headerTotalDesktopMs: 590,
  featuredTotalDesktopMs: 1020,
  featuredTotalMobileMs: 780,
  ledgerRowStaggerDesktopMs: 160,
  ledgerRowTotalDesktopMs: 920,
  ledgerRowTotalMobileMs: 640,
} as const;

/** Section 04 — Student Projects (`Engineering Assembly`) */
export const PROJECTS_SECTION_TIMING = {
  headerTriggerLineRatio: 0.85,
  flagshipTriggerLineRatio: 0.84,
  supportingTriggerLineRatio: 0.84,
  flagshipSweepDelayMs: 260,
  flagshipSweepDurationMs: 680,
  flagshipTechStartMs: 520,
  flagshipTechStaggerMs: 55,
  flagshipTotalDesktopMs: 1070,
  flagshipTotalMobileMs: 820,
  supportingAlphaSweepDelayMs: 180,
  supportingAlphaSweepDurationMs: 600,
  supportingBetaDesktopDelayMs: 140,
  supportingTechStaggerMs: 55,
  supportingTotalDesktopMs: 820,
  supportingTotalMobileMs: 660,
} as const;

/**
 * Section 05 — Interactive Developer Terminal (`Explore beyond the interface.`).
 * Phase E5 one-shot console activation (~980ms desktop / ~740ms mobile) and
 * crisp command execution feedback (~380ms total, non-blocking).
 */
export const TERMINAL_SECTION_TIMING = {
  triggerLineRatio: 0.84,
  railTraceStartMs: 0,
  railTraceDurationMs: 180,
  indicatorStartMs: 120,
  indicatorDurationMs: 230,
  bufferStartMs: 240,
  bufferDurationMs: 360,
  promptStartMs: 440,
  promptDurationMs: 360,
  activationTotalDesktopMs: 980,
  activationTotalMobileMs: 740,
  commandAckMs: 110,
  responseEnterMs: 220,
  responseLineStaggerMs: 32,
  commandSettleTotalMs: 380,
} as const;

/**
 * Section 06 — People behind the code (`Collective Formation`).
 * Complete 4-card desktop sequence: 240 + 350 + 320 = 910ms (target 750–950ms).
 */
export const TEAM_SECTION_TIMING = {
  headerTriggerLineRatio: 0.85,
  cardTriggerLineRatio: 0.83,
  cardStaggerDesktopMs: 80,
  cardDurationDesktopMs: 480,
  cardDurationMobileMs: 380,
  trackOffsetMs: 190,
  nameOffsetMs: 270,
  roleOffsetMs: 350,
  roleDurationMs: 320,
  totalDesktopMs: 910,
  totalMobileMs: 670,
  maxPortraitHoverScale: 1.022,
} as const;

/**
 * Section 07 — Milestones that matter (`Achievement Ledger`).
 * Complete 3-row desktop sequence: 220 + 240 + 320 = 780ms (target 650–900ms).
 */
export const ACHIEVEMENTS_SECTION_TIMING = {
  headerTriggerLineRatio: 0.85,
  rowTriggerLineRatio: 0.83,
  rowStaggerDesktopMs: 110,
  traceDurationMs: 360,
  yearOffsetMs: 0,
  categoryOffsetMs: 80,
  titleOffsetMs: 160,
  awardOffsetMs: 240,
  awardDurationMs: 320,
  totalDesktopMs: 780,
  totalMobileMs: 560,
} as const;

/**
 * Section 08 — Moments from campus (`Cinematic Photographic Reveal`).
 * Primary landscape frame: 1060ms desktop (target 900–1150ms).
 */
export const GALLERY_SECTION_TIMING = {
  headerTriggerLineRatio: 0.85,
  primaryTriggerLineRatio: 0.84,
  supportingTriggerLineRatio: 0.83,
  primaryApertureDelayMs: 160,
  primaryApertureDurationMs: 520,
  primaryCaptionDelayMs: 620,
  primaryIndexDelayMs: 740,
  primaryIndexDurationMs: 320,
  primaryTotalDesktopMs: 1060,
  primaryTotalMobileMs: 760,
  supportingDelaysDesktopMs: [90, 200] as const,
  supportingApertureOffsetMs: 140,
  supportingApertureDurationMs: 420,
  supportingTotalDesktopMs: 920,
  supportingTotalMobileMs: 680,
} as const;

/**
 * Section 09 — Ready to build with us? (`The Closing Signature`).
 * Phase E3.4A separates immediate content reveal from the shield lower-tip
 * decorative convergence trigger (1400–1800ms desktop / ~1100ms mobile).
 */
export const CLOSING_SECTION_TIMING = {
  /** Global content trigger stays inside 80–88% band */
  triggerLineRatio: 0.85,
  /** Comfortable inset (px) above bottom viewport edge for lower shield tip sentinel */
  shieldTipInsetDesktopPx: 28,
  shieldTipInsetShortPx: 16,
  atmosphereDurationMs: 540,
  crownOriginStartMs: 0,
  crownOriginDurationMs: 260,
  shieldCrownStartMs: 60,
  shieldCrownDurationMs: 500,
  shieldLowerStartMs: 540,
  shieldLowerDurationMs: 560,
  convergenceSparkStartMs: 1040,
  convergenceSparkDurationMs: 360,
  atmospherePulseStartMs: 920,
  atmospherePulseDurationMs: 540,
  eyebrowStartMs: 40,
  headlineStartMs: 100,
  headlineDurationMs: 480,
  copyStartMs: 240,
  copyDurationMs: 400,
  primaryCtaStartMs: 0,
  secondaryCtaStartMs: 60,
  ctaDurationMs: 320,
  primarySweepStartMs: 1120,
  primarySweepDurationMs: 560,
  totalDesktopMs: 1680,
  totalMobileMs: 1100,
} as const;

/** Phase E3.4A — Inner route authoritative timing contracts */
export const ABOUT_PAGE_TIMING = {
  heroTotalDesktopMs: 980,
  heroTotalMobileMs: 760,
  milestoneTriggerLineRatio: 0.83,
  milestoneSpineDurationMs: 460,
  milestoneTotalDesktopMs: 780,
  valuesStaggerDesktopMs: 75,
} as const;

export const EVENTS_PAGE_TIMING = {
  heroTotalDesktopMs: 960,
  protocolTotalDesktopMs: 1260,
  protocolTotalMobileMs: 920,
  spotlightTotalDesktopMs: 1040,
  cardStaggerDesktopMs: 85,
} as const;

export const PROJECTS_PAGE_TIMING = {
  heroTotalDesktopMs: 960,
  stackTotalDesktopMs: 1400,
  stackTotalMobileMs: 980,
  flagshipTotalDesktopMs: 1080,
  cardStaggerDesktopMs: 85,
} as const;

/** Phase E3.4B — Inner route authoritative timing contracts */
export const TEAM_PAGE_TIMING = {
  heroTotalDesktopMs: 1180,
  heroTotalMobileMs: 840,
  cardTriggerLineRatio: 0.83,
  cardStaggerDesktopMs: 65,
  cardDurationDesktopMs: 420,
  cardDurationMobileMs: 340,
  apertureDurationMs: 380,
  collabTotalDesktopMs: 920,
  collabTotalMobileMs: 680,
} as const;

export const ACHIEVEMENTS_PAGE_TIMING = {
  heroTotalDesktopMs: 1200,
  exhibitionTriggerLineRatio: 0.83,
  cardStaggerDesktopMs: 85,
  flagshipTotalDesktopMs: 980,
  ledgerRowStaggerDesktopMs: 90,
} as const;

export const GALLERY_PAGE_TIMING = {
  heroTotalDesktopMs: 1080,
  heroTotalMobileMs: 720,
  heroFrameStaggerDesktopMs: 90,
  itemTriggerLineRatio: 0.83,
  featuredShutterDurationMs: 540,
  featuredTotalDesktopMs: 1060,
  featuredTotalMobileMs: 760,
  thumbStaggerDesktopMs: 55,
  collectionStaggerDesktopMs: 85,
} as const;

export const JOIN_PAGE_TIMING = {
  heroTotalDesktopMs: 980,
  benefitTriggerLineRatio: 0.83,
  benefitStaggerDesktopMs: 75,
  onboardingTriggerLineRatio: 0.83,
  onboardingSpineDurationMs: 480,
  onboardingStepStaggerDesktopMs: 95,
  channelStaggerDesktopMs: 70,
  closingShieldTotalDesktopMs: 1280,
  closingShieldTotalMobileMs: 880,
} as const;

/**
 * Computes a geometry-aware pixel bottom rootMargin for sentinel triggers such as
 * the Homepage closing shield's lower tip `(200, 422)`.
 */
export function buildShieldTipRootMargin(viewportHeight: number): string {
  const vh = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 800;
  const insetPx =
    vh < 720
      ? CLOSING_SECTION_TIMING.shieldTipInsetShortPx
      : CLOSING_SECTION_TIMING.shieldTipInsetDesktopPx;
  return `0px 0px -${insetPx}px 0px`;
}

export interface RevealEligibilityInput {
  sectionId: string;
  hashTargets?: readonly string[];
  currentHash: string;
  alreadyRevealed: boolean;
  canAnimate: boolean;
  observerSupported: boolean;
}

export function matchesHashTarget(
  currentHash: string,
  sectionId: string,
  hashTargets?: readonly string[]
): boolean {
  if (!currentHash) return false;
  if (currentHash === `#${sectionId}`) return true;
  if (!hashTargets) return false;
  return hashTargets.some((target) => currentHash === `#${target}`);
}

export function shouldRevealImmediately(input: RevealEligibilityInput): boolean {
  if (!input.canAnimate) return true;
  if (input.alreadyRevealed) return true;
  if (!input.observerSupported) return true;
  if (matchesHashTarget(input.currentHash, input.sectionId, input.hashTargets)) {
    return true;
  }
  return false;
}

/**
 * Evaluates a reveal group's leading edge against the viewport trigger line.
 * When `allowBottomReveal` is true (Section 09 near document end), reaching
 * maximum scroll reveals the element as long as it is visibly onscreen above `vh`.
 */
export function evaluateViewportRevealState(input: {
  top: number;
  bottom: number;
  viewportHeight: number;
  triggerLineRatio?: number;
  allowBottomReveal?: boolean;
  nearDocumentBottom?: boolean;
}): ViewportRevealState {
  if (input.bottom <= 0) {
    return 'scrolled-past';
  }
  const vh = input.viewportHeight > 0 ? input.viewportHeight : 800;
  const ratio = clampTriggerLineRatio(
    input.triggerLineRatio ?? SCROLL_REVEAL_DEFAULTS.triggerLineRatio
  );
  if (input.top <= vh * ratio) {
    return 'reveal';
  }
  if (input.allowBottomReveal && input.nearDocumentBottom && input.top < vh) {
    return 'reveal';
  }
  return 'wait';
}

export function isMeaningfulViewportEntry(entry: {
  isIntersecting: boolean;
  intersectionRatio: number;
  boundingClientRect: { top: number; height: number; bottom?: number };
  viewportHeight: number;
  triggerLineRatio?: number;
}): boolean {
  if (!entry.isIntersecting) return false;
  const bottom =
    entry.boundingClientRect.bottom ??
    entry.boundingClientRect.top + entry.boundingClientRect.height;
  return (
    evaluateViewportRevealState({
      top: entry.boundingClientRect.top,
      bottom,
      viewportHeight: entry.viewportHeight,
      triggerLineRatio: entry.triggerLineRatio,
    }) === 'reveal'
  );
}

export function resolveEffectiveRevealPhase(
  localPhase: RevealPhase,
  canAnimate: boolean
): RevealPhase {
  if (!canAnimate) return 'revealed';
  return localPhase;
}

export function formatVerifiedStatValue(value: number | string | null): string {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}
