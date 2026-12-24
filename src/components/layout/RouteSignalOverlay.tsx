import type { CSSProperties } from 'react';
import {
  ROUTE_TRANSITION_TIMING,
  type TransitionDirection,
} from '@/routing/routeDirection';

interface RouteSignalOverlayProps {
  signalId: number;
  direction: TransitionDirection;
  onComplete: (id: number) => void;
}

/**
 * Transient GPU-only "Architectural Signal Transfer" traveling along the
 * existing Navbar lower hairline seam. Never wraps page content or WebGL
 * stages, never blocks pointer events, and self-clears via `onAnimationEnd`.
 */
export function RouteSignalOverlay({
  signalId,
  direction,
  onComplete,
}: RouteSignalOverlayProps) {
  const vars = {
    '--rt-ack-ms': `${ROUTE_TRANSITION_TIMING.desktopAckDurationMs}ms`,
    '--rt-em-delay-ms': `${ROUTE_TRANSITION_TIMING.desktopEmeraldStartMs}ms`,
    '--rt-em-ms': `${ROUTE_TRANSITION_TIMING.desktopEmeraldDurationMs}ms`,
    '--rt-cy-delay-ms': `${ROUTE_TRANSITION_TIMING.desktopCyanStartMs}ms`,
    '--rt-cy-ms': `${ROUTE_TRANSITION_TIMING.desktopCyanDurationMs}ms`,
    '--rt-mob-em-ms': `${ROUTE_TRANSITION_TIMING.mobileEmeraldDurationMs}ms`,
    '--rt-mob-cy-delay-ms': `${ROUTE_TRANSITION_TIMING.mobileCyanStartMs}ms`,
    '--rt-mob-cy-ms': `${ROUTE_TRANSITION_TIMING.mobileCyanDurationMs}ms`,
  } as CSSProperties;

  return (
    <div
      key={signalId}
      aria-hidden="true"
      data-transition-signal="active"
      data-transition-direction={direction}
      style={vars}
      className="e4-signal-track pointer-events-none absolute inset-x-0 -bottom-px h-[2px] overflow-hidden z-40"
    >
      <span className="e4-signal-ack block absolute top-0 w-10 h-full" />
      <span className="e4-signal-emerald block absolute inset-0" />
      <span
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) {
            onComplete(signalId);
          }
        }}
        className="e4-signal-cyan block absolute bottom-0 inset-x-0 h-px"
      />
    </div>
  );
}
