/**
 * Pure route-transition direction, eligibility, and timing contracts for Phase E4
 * ("Architectural Signal Transfer").
 *
 * Keeps route navigation immediate with zero exit-animation blocking and zero
 * whole-page transforms affecting WebGL stages.
 */

export type TransitionDirection = 'forward' | 'backward';

export type RouterNavigationType = 'PUSH' | 'REPLACE' | 'POP';

/** Canonical spatial order matching the primary Navbar layout. */
export const ROUTE_ORDER: Record<string, number> = {
  '/': 0,
  '/about': 1,
  '/events': 2,
  '/projects': 3,
  '/team': 4,
  '/achievements': 5,
  '/gallery': 6,
  '/join': 7,
};

/**
 * Authoritative single-source-of-truth timing envelope (ms) mirrored by CSS
 * custom properties in `src/styles/surfaces.css`.
 */
export const ROUTE_TRANSITION_TIMING = {
  desktopAckStartMs: 0,
  desktopAckDurationMs: 95,
  desktopEmeraldStartMs: 35,
  desktopEmeraldDurationMs: 250,
  desktopCyanStartMs: 120,
  desktopCyanDurationMs: 240,
  desktopSettleEndMs: 420,
  mobileEmeraldDurationMs: 190,
  mobileCyanStartMs: 70,
  mobileCyanDurationMs: 170,
  mobileSettleEndMs: 260,
  navIndicatorDurationMs: 200,
} as const;

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed || '/';
}

export function getRouteDirection(
  fromPathname: string,
  toPathname: string
): TransitionDirection {
  const from = ROUTE_ORDER[normalizePathname(fromPathname)];
  const to = ROUTE_ORDER[normalizePathname(toPathname)];
  if (from === undefined || to === undefined) return 'forward';
  return to >= from ? 'forward' : 'backward';
}

export interface RouteTransitionEligibilityInput {
  isInitialMount: boolean;
  previousPathname: string | null;
  nextPathname: string;
  navigationType: RouterNavigationType;
  canAnimate: boolean;
}

/**
 * Determines whether the Architectural Signal Transfer should fire.
 * Never fires on initial load, browser refresh, same-path hash anchors,
 * identical destination clicks, browser Back/Forward (`POP`), or when
 * motion is paused/reduced/tab-hidden.
 */
export function shouldTriggerRouteTransition(
  input: RouteTransitionEligibilityInput
): boolean {
  if (input.isInitialMount) return false;
  if (!input.canAnimate) return false;
  if (input.navigationType === 'POP') return false;
  if (input.previousPathname === null) return false;
  return (
    normalizePathname(input.previousPathname) !==
    normalizePathname(input.nextPathname)
  );
}
