import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { useMotionPreference } from './motionContext';

/**
 * Fine-pointer localized illumination hook updating CSS custom properties
 * (`--spot-x`, `--spot-y`, `--spot-opacity`) via rAF-throttled writes with
 * zero React state re-renders per pointer event. Inert on touch devices.
 */
export function usePointerSpotlight() {
  const { canAnimate } = useMotionPreference();
  const rafRef = useRef<number | null>(null);
  const activeElRef = useRef<HTMLElement | null>(null);
  const pendingCoordsRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const canTrackFinePointer = useCallback(() => {
    if (!canAnimate || typeof window === 'undefined') return false;
    if (typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }, [canAnimate]);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (!canTrackFinePointer()) return;

      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      activeElRef.current = target;
      pendingCoordsRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };

      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const el = activeElRef.current;
        const coords = pendingCoordsRef.current;
        if (!el || !coords) return;
        el.style.setProperty('--spot-x', `${Math.round(coords.x)}px`);
        el.style.setProperty('--spot-y', `${Math.round(coords.y)}px`);
        el.style.setProperty('--spot-opacity', '1');
      });
    },
    [canTrackFinePointer]
  );

  const handlePointerLeave = useCallback((event: PointerEvent<HTMLElement>) => {
    const target = event.currentTarget;
    if (activeElRef.current === target) {
      activeElRef.current = null;
      pendingCoordsRef.current = null;
    }
    target.style.setProperty('--spot-opacity', '0');
  }, []);

  return {
    handlePointerMove,
    handlePointerLeave,
  };
}
