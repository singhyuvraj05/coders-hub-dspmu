import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const MAX_LAZY_ANCHOR_WAIT_MS = 3000;

/**
 * Coordinates scroll restoration, hash-anchor scrolling, and predictable
 * keyboard focus destination across eager and lazily loaded routes:
 * - Hash present and already mounted -> scrolls immediately.
 * - Hash present on a lazy route still mounting -> observes `#main-content`
 *   with a bounded safety timeout, scrolls once when the target mounts, and
 *   disconnects immediately (cancelled cleanly on subsequent navigations).
 * - Browser Back/Forward (`POP`) with no hash -> preserves browser scroll
 *   restoration instead of forcing top `y = 0` or moving focus.
 * - Genuine internal SPA pathname transitions (non-initial, non-POP, no hash)
 *   -> moves focus to `#main-content` (`preventScroll: true`) for screen-reader
 *   and keyboard predictability without flashing an outline around the page.
 */
export function ScrollManager() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const previousPathRef = useRef<string | null>(null);

  useEffect(() => {
    const isRouteTransition =
      previousPathRef.current !== null && previousPathRef.current !== pathname;
    previousPathRef.current = pathname;

    const scrollToHash = (rawHash: string): (() => void) | undefined => {
      const targetId = rawHash.slice(1);
      if (!targetId) return undefined;

      const immediateTarget = document.getElementById(targetId);
      if (immediateTarget) {
        immediateTarget.scrollIntoView({ behavior: 'auto' });
        return undefined;
      }

      const root = document.getElementById('main-content') ?? document.body;
      let cancelled = false;
      let timeoutId: number | null = null;

      const observer = new MutationObserver(() => {
        if (cancelled) return;
        const mountedTarget = document.getElementById(targetId);
        if (mountedTarget) {
          cancelled = true;
          observer.disconnect();
          if (timeoutId !== null) window.clearTimeout(timeoutId);
          mountedTarget.scrollIntoView({ behavior: 'auto' });
        }
      });

      observer.observe(root, { childList: true, subtree: true });
      timeoutId = window.setTimeout(() => {
        cancelled = true;
        observer.disconnect();
      }, MAX_LAZY_ANCHOR_WAIT_MS);

      return () => {
        cancelled = true;
        observer.disconnect();
        if (timeoutId !== null) window.clearTimeout(timeoutId);
      };
    };

    let cleanupObserver: (() => void) | undefined;
    let focusRaf: number | null = null;
    if (hash) {
      cleanupObserver = scrollToHash(hash);
    } else if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      if (isRouteTransition) {
        focusRaf = requestAnimationFrame(() => {
          document.getElementById('main-content')?.focus({ preventScroll: true });
        });
      }
    }

    const handleHashChange = () => {
      cleanupObserver?.();
      cleanupObserver = window.location.hash
        ? scrollToHash(window.location.hash)
        : undefined;
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      if (focusRaf !== null) cancelAnimationFrame(focusRaf);
      window.removeEventListener('hashchange', handleHashChange);
      cleanupObserver?.();
    };
  }, [pathname, hash, navigationType]);

  return null;
}
