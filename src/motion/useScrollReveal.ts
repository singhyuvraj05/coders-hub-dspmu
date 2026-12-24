import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMotionPreference } from './motionContext';
import {
  buildPixelRootMargin,
  evaluateViewportRevealState,
  isNearDocumentBottom,
  matchesHashTarget,
  resolveEffectiveRevealPhase,
  SCROLL_REVEAL_DEFAULTS,
  shouldRevealImmediately,
  type RevealPhase,
} from './scrollReveal';

interface UseScrollRevealOptions {
  sectionId: string;
  /** Parent section IDs whose direct hash navigation should reveal this group immediately. */
  hashTargets?: readonly string[];
  /** Leading-edge viewport height trigger ratio (clamped to 0.80–0.88). */
  triggerLineRatio?: number;
  /** Guarantees reveal at max document scroll for bottom-of-page sections (e.g. Closing CTA). */
  allowBottomReveal?: boolean;
  /** Optional explicit bottom viewport inset resolver (e.g. closing shield lower-tip sentinel). */
  getRootMargin?: (viewportHeight: number) => string;
  /** Optional custom viewport-line ratio matching `getRootMargin` for manual scroll checks. */
  customTriggerCheck?: (input: {
    top: number;
    bottom: number;
    viewportHeight: number;
    nearDocumentBottom: boolean;
  }) => 'wait' | 'reveal' | 'scrolled-past';
}

export function useScrollReveal<T extends HTMLElement = HTMLElement>({
  sectionId,
  hashTargets,
  triggerLineRatio = SCROLL_REVEAL_DEFAULTS.triggerLineRatio,
  allowBottomReveal = false,
  getRootMargin,
  customTriggerCheck,
}: UseScrollRevealOptions) {
  const { hash } = useLocation();
  const { canAnimate, hasSectionRevealed, markSectionRevealed } =
    useMotionPreference();
  const ref = useRef<T | null>(null);

  const observerSupported =
    typeof window !== 'undefined' &&
    typeof window.IntersectionObserver === 'function';

  const hashMatched = matchesHashTarget(hash, sectionId, hashTargets);

  const [localPhase, setLocalPhase] = useState<RevealPhase>(() =>
    shouldRevealImmediately({
      sectionId,
      hashTargets,
      currentHash: hash,
      alreadyRevealed: hasSectionRevealed(sectionId),
      canAnimate,
      observerSupported,
    })
      ? 'revealed'
      : 'pending'
  );

  // If motion pauses/reduces mid-sequence or user jumps via hash, latch straight to revealed.
  if (localPhase !== 'revealed' && (!canAnimate || hashMatched)) {
    setLocalPhase('revealed');
  }

  const revealNow = useCallback(() => {
    markSectionRevealed(sectionId);
    setLocalPhase('revealed');
  }, [markSectionRevealed, sectionId]);

  const startReveal = useCallback(() => {
    markSectionRevealed(sectionId);
    setLocalPhase((prev) => (prev === 'pending' ? 'revealing' : prev));
  }, [markSectionRevealed, sectionId]);

  useEffect(() => {
    if (localPhase === 'revealed') {
      markSectionRevealed(sectionId);
    }
  }, [localPhase, markSectionRevealed, sectionId]);

  // Explicit pixel rootMargin tied to viewport height, rebuilt cleanly on debounced resize.
  // Lightweight settled-scroll + scrollend fallback handles instant jumps and bottom-of-page reveals
  // with zero continuous polling.
  useEffect(() => {
    if (localPhase !== 'pending' || !canAnimate) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver !== 'function') return;

    let done = false;
    let settleTimer: number | null = null;
    let resizeTimer: number | null = null;
    let observer: IntersectionObserver | null = null;

    const getNearBottom = () =>
      allowBottomReveal &&
      isNearDocumentBottom({
        scrollY: window.scrollY || window.pageYOffset || 0,
        viewportHeight: window.innerHeight || 800,
        scrollHeight: document.documentElement.scrollHeight || 0,
      });

    const handleState = (rect: DOMRectReadOnly) => {
      if (done) return;
      const vh = window.innerHeight || 800;
      const nearDocumentBottom = getNearBottom();
      const state = customTriggerCheck
        ? customTriggerCheck({
            top: rect.top,
            bottom: rect.bottom,
            viewportHeight: vh,
            nearDocumentBottom,
          })
        : evaluateViewportRevealState({
            top: rect.top,
            bottom: rect.bottom,
            viewportHeight: vh,
            triggerLineRatio,
            allowBottomReveal,
            nearDocumentBottom,
          });

      if (state === 'scrolled-past') {
        done = true;
        cleanup();
        revealNow();
      } else if (state === 'reveal') {
        done = true;
        cleanup();
        startReveal();
      }
    };

    const evaluateNode = () => {
      if (done) return;
      handleState(node.getBoundingClientRect());
    };

    const createObserver = () => {
      if (observer) {
        observer.disconnect();
      }
      const vh = window.innerHeight || 800;
      const rootMargin = getRootMargin
        ? getRootMargin(vh)
        : buildPixelRootMargin(vh, triggerLineRatio);
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          handleState(entry.boundingClientRect);
        },
        {
          rootMargin,
          threshold: SCROLL_REVEAL_DEFAULTS.thresholds,
        }
      );
      observer.observe(node);
    };

    const onScrollSettled = () => {
      if (done) return;
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
      }
      settleTimer = window.setTimeout(evaluateNode, 60);
    };

    const onScrollEnd = () => {
      if (done) return;
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      evaluateNode();
    };

    const onResize = () => {
      if (done) return;
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        if (!done) {
          createObserver();
          evaluateNode();
        }
      }, 150);
    };

    function cleanup() {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      window.removeEventListener('scroll', onScrollSettled);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('resize', onResize);
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
        resizeTimer = null;
      }
    }

    createObserver();
    window.addEventListener('scroll', onScrollSettled, { passive: true });
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return cleanup;
  }, [
    localPhase,
    canAnimate,
    triggerLineRatio,
    allowBottomReveal,
    getRootMargin,
    customTriggerCheck,
    revealNow,
    startReveal,
  ]);

  const onFocusCapture = useCallback(() => {
    if (localPhase !== 'revealed') {
      revealNow();
    }
  }, [localPhase, revealNow]);

  const onRevealComplete = useCallback(() => {
    markSectionRevealed(sectionId);
    setLocalPhase('revealed');
  }, [markSectionRevealed, sectionId]);

  const effectivePhase = resolveEffectiveRevealPhase(localPhase, canAnimate);

  return {
    ref,
    phase: effectivePhase,
    onFocusCapture,
    onRevealComplete,
  };
}
