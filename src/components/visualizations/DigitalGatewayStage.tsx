import { lazy, useEffect, useRef } from 'react';
import { useMotionPreference } from '@/motion/motionContext';
import { SpatialStageShell } from './shared/SpatialStageShell';
import type { SpatialPointerOffset } from './shared/useSpatialPointer';

const LazyDigitalGatewayCanvas = lazy(() => import('./DigitalGatewayCanvas'));

const GATEWAY_ALT =
  "Dimensional three-dimensional digital gateway inspired by the Coder's Hub shield";

interface DigitalGatewayStageProps {
  isCtaEngaged?: boolean;
}

export function DigitalGatewayStage({
  isCtaEngaged = false,
}: DigitalGatewayStageProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const isCtaEngagedRef = useRef(isCtaEngaged);
  const heroPointerRef = useRef<SpatialPointerOffset>({
    x: 0,
    y: 0,
    isInteracting: false,
  });
  const { canAnimate } = useMotionPreference();

  useEffect(() => {
    isCtaEngagedRef.current = isCtaEngaged;
  }, [isCtaEngaged]);

  // Track pointer across the full enclosing /join hero section (ignoring touch & pause)
  useEffect(() => {
    const scope = wrapperRef.current?.closest('section');
    if (!scope) return;

    const resetPointer = () => {
      heroPointerRef.current.x = 0;
      heroPointerRef.current.y = 0;
      heroPointerRef.current.isInteracting = false;
    };

    if (!canAnimate) {
      resetPointer();
      return;
    }

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = scope.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      heroPointerRef.current.x = Math.max(-1, Math.min(1, nx));
      heroPointerRef.current.y = Math.max(-1, Math.min(1, ny));
      heroPointerRef.current.isInteracting = true;
    };

    scope.addEventListener('pointermove', handleMove, { passive: true });
    scope.addEventListener('pointerleave', resetPointer, { passive: true });
    return () => {
      scope.removeEventListener('pointermove', handleMove);
      scope.removeEventListener('pointerleave', resetPointer);
    };
  }, [canAnimate]);

  return (
    <div ref={wrapperRef} className="w-full flex items-center justify-center">
      <SpatialStageShell
        ariaLabel={GATEWAY_ALT}
        aspectClass="aspect-[1024/765]"
        className="max-w-lg"
        instantHandoff
        externalPointerRef={heroPointerRef}
        overlaySlot={() => (
          <svg
            aria-hidden="true"
            viewBox="0 0 560 440"
            className="pointer-events-none absolute inset-0 z-20 w-full h-full"
          >
            <path
              d="M 40 44 L 68 44 M 40 44 L 40 72"
              stroke="#324B40"
              strokeWidth="1.5"
              fill="none"
            />
            <path
              d="M 520 396 L 492 396 M 520 396 L 520 368"
              stroke="#00E599"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        )}
        fallback={
          <img
            src="/assets/gateway/gateway-poster.png"
            alt={GATEWAY_ALT}
            width={1024}
            height={765}
            className="w-full h-full object-contain select-none"
          />
        }
        renderCanvas={(slotProps) => (
          <LazyDigitalGatewayCanvas
            {...slotProps}
            isCtaEngagedRef={isCtaEngagedRef}
          />
        )}
      />
    </div>
  );
}
