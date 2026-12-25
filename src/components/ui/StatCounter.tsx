import { useLayoutEffect, useRef } from 'react';
import { useMotionPreference } from '@/motion/motionContext';
import { COUNT_DURATION_MS, statAtTime, statRange } from '@/motion/statCounter';

interface StatCounterProps {
  id: string;
  value: string;
  ready: boolean;
}

export function StatCounter({ id, value, ready }: StatCounterProps) {
  const visual = useRef<HTMLSpanElement>(null);
  const { canAnimate, hasSectionRevealed, markSectionRevealed } = useMotionPreference();

  useLayoutEffect(() => {
    const node = visual.current;
    if (!node) return;
    const key = `intro-count-${id}-${value}`;
    const range = statRange(value, id === 'established');
    if (
      !canAnimate || !range || hasSectionRevealed(key) ||
      typeof IntersectionObserver !== 'function'
    ) {
      node.textContent = value;
      return;
    }

    node.textContent = String(range.start);
    if (!ready) return;

    // The ledger can reveal all four cards while the last ones are still below
    // the fold on a phone. Start each number only when it comes into view.
    let frame = 0;
    let disposed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (disposed || !entry?.isIntersecting || entry.intersectionRatio < 0.5) return;
      observer.disconnect();
      markSectionRevealed(key);
      // Give the existing staggered card entrance a head start.
      const startTime = performance.now() + 300;
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const next = String(statAtTime(range.start, range.end, elapsed));
        if (node.textContent !== next) node.textContent = next;
        if (elapsed < COUNT_DURATION_MS) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      node.textContent = value;
    };
  }, [id, value, ready, canAnimate, hasSectionRevealed, markSectionRevealed]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" data-stat-counter={id} ref={visual}>{value}</span>
    </>
  );
}
