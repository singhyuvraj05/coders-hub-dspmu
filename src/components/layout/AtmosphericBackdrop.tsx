import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ATMOSPHERE_TIMING,
  BLUEPRINT_GRID_CELL_PX,
  clampAtmosphereOffset,
  dampAtmosphereValue,
  ROUTE_ATMOSPHERE_PROFILES,
  supportsFinePointerAtmosphere,
  type AmbientDriftSpec,
  type AtmosphereRoute,
  type GridSignalSpec,
} from '@/motion/atmosphere';
import { useMotionPreference } from '@/motion/motionContext';
import { cn } from '@/utils/cn';

interface AtmosphericBackdropProps {
  route: AtmosphereRoute;
}

function AmbientDriftLayer({ drift }: { drift: AmbientDriftSpec }) {
  const style = {
    width: `${drift.widthPx}px`,
    height: `${drift.heightPx}px`,
    top: drift.topPercent,
    left: drift.leftPercent,
    '--atmo-peak': String(drift.peakOpacity),
    '--atmo-dur': `${drift.durationSec}s`,
    '--atmo-delay': `${drift.delaySec}s`,
  } as CSSProperties;

  return (
    <div
      data-atmo-drift={drift.id}
      style={style}
      className={cn(
        'e6-atmo-drift pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full',
        drift.tone === 'cyan' ? 'e6-atmo-drift--cyan' : 'e6-atmo-drift--emerald',
        `e6-atmo-drift--${drift.variant}`,
        drift.desktopOnly ? 'hidden lg:block' : 'hidden md:block'
      )}
    />
  );
}

function GridSignalItem({
  signal,
  active,
}: {
  signal: GridSignalSpec;
  active: boolean;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isSignalInView, setIsSignalInView] = useState(true);

  useEffect(() => {
    const node = trackRef.current;
    if (!node || typeof IntersectionObserver !== 'function') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsSignalInView(entry.isIntersecting);
        }
      },
      { rootMargin: '80px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const isRunning = active && isSignalInView;

  const trackStyle: CSSProperties =
    signal.axis === 'h'
      ? {
          top: `${signal.latticeIndex * BLUEPRINT_GRID_CELL_PX}px`,
          [signal.anchorEdge]: `${signal.crossOffsetPx ?? 0}px`,
          width: `${signal.spanPx}px`,
          height: '1px',
        }
      : {
          left: `${signal.latticeIndex * BLUEPRINT_GRID_CELL_PX}px`,
          top: `${signal.crossOffsetPx ?? 0}px`,
          width: '1px',
          height: `${signal.spanPx}px`,
        };

  const beamStyle = {
    '--sig-dur': `${signal.cycleSec}s`,
    '--sig-delay': `${signal.delaySec}s`,
  } as CSSProperties;

  const nodeStyle: CSSProperties | undefined =
    signal.nodeLatticeLeft !== undefined && signal.nodeLatticeTop !== undefined
      ? {
          left: `${signal.nodeLatticeLeft * BLUEPRINT_GRID_CELL_PX - 2}px`,
          top: `${signal.nodeLatticeTop * BLUEPRINT_GRID_CELL_PX - 2}px`,
          '--sig-dur': `${signal.cycleSec}s`,
          '--sig-delay': `${signal.delaySec}s`,
        } as CSSProperties
      : undefined;

  return (
    <>
      <div
        ref={trackRef}
        data-grid-signal={signal.id}
        data-sig-inview={isSignalInView ? 'true' : 'false'}
        style={trackStyle}
        className="pointer-events-none absolute hidden md:block overflow-hidden"
      >
        <div
          style={beamStyle}
          className={cn(
            'e6-grid-sig w-full h-full',
            signal.axis === 'h' ? 'e6-grid-sig--h' : 'e6-grid-sig--v',
            signal.tone === 'cyan' ? 'e6-grid-sig--cyan' : 'e6-grid-sig--emerald',
            !isRunning && 'e6-atmo-suspended'
          )}
        />
      </div>
      {nodeStyle ? (
        <div
          data-grid-node={signal.id}
          style={nodeStyle}
          className={cn(
            'e6-grid-node pointer-events-none absolute hidden md:block w-[5px] h-[5px] rounded-full',
            signal.tone === 'cyan' ? 'bg-cyan-rim' : 'bg-primary',
            !isRunning && 'e6-atmo-suspended'
          )}
        />
      ) : null}
    </>
  );
}

/**
 * Shared opt-in architectural atmosphere primitive.
 * Keeps the static blueprint grid and route wash as the permanent visual base,
 * layers subtle localized drifts, pixel-locked 64px grid signals, and optional
 * damped fine-pointer studio illumination with zero React rerenders per frame.
 */
export function AtmosphericBackdrop({ route }: AtmosphericBackdropProps) {
  const profile = ROUTE_ATMOSPHERE_PROFILES[route];
  const { canAnimate } = useMotionPreference();

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pointerGlowRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(true);

  // Offscreen suspension via IntersectionObserver (zero scroll listeners).
  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver !== 'function') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { rootMargin: ATMOSPHERE_TIMING.offscreenRootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Optional damped fine-pointer background light (zero React state updates per frame,
  // self-stopping rAF loop, strictly desktop fine-pointer, passive listeners).
  useEffect(() => {
    const root = rootRef.current;
    const glow = pointerGlowRef.current;
    const host = root?.parentElement;
    if (!root || !glow || !host || typeof window === 'undefined') return;
    if (!profile.pointerEnabled) return;

    const fineMql = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktopMql = window.matchMedia('(min-width: 1024px)');

    let rafId: number | null = null;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let isPointerInside = false;

    const canRunPointer = () =>
      isInView &&
      supportsFinePointerAtmosphere({
        pointerEnabled: profile.pointerEnabled,
        canAnimate,
        isDesktopWidth: desktopMql.matches,
        hasFinePointer: fineMql.matches,
        canHover: fineMql.matches,
      });

    const writeVars = () => {
      glow.style.setProperty('--atmo-px', `${currentX.toFixed(2)}px`);
      glow.style.setProperty('--atmo-py', `${currentY.toFixed(2)}px`);
      glow.dataset.active = isPointerInside && canRunPointer() ? 'true' : 'false';
    };

    const tick = () => {
      rafId = null;
      currentX = dampAtmosphereValue(
        currentX,
        targetX,
        ATMOSPHERE_TIMING.pointerDampAlpha
      );
      currentY = dampAtmosphereValue(
        currentY,
        targetY,
        ATMOSPHERE_TIMING.pointerDampAlpha
      );
      writeVars();

      const dx = Math.abs(targetX - currentX);
      const dy = Math.abs(targetY - currentY);
      if (dx > ATMOSPHERE_TIMING.pointerSettleEpsilonPx || dy > ATMOSPHERE_TIMING.pointerSettleEpsilonPx) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        writeVars();
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !canRunPointer()) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1;

      targetX = clampAtmosphereOffset(normX, profile.pointerMaxOffsetPx);
      targetY = clampAtmosphereOffset(normY, profile.pointerMaxOffsetPx);
      isPointerInside = true;
      scheduleTick();
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
      targetX = 0;
      targetY = 0;
      if (canRunPointer()) {
        scheduleTick();
      } else {
        currentX = 0;
        currentY = 0;
        writeVars();
      }
    };

    const handleMediaChange = () => {
      if (!canRunPointer()) {
        isPointerInside = false;
        targetX = 0;
        targetY = 0;
        currentX = 0;
        currentY = 0;
        writeVars();
      }
    };

    if (!canRunPointer()) {
      glow.dataset.active = 'false';
      glow.style.setProperty('--atmo-px', '0px');
      glow.style.setProperty('--atmo-py', '0px');
    }

    host.addEventListener('pointermove', handlePointerMove, { passive: true });
    host.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    fineMql.addEventListener('change', handleMediaChange);
    desktopMql.addEventListener('change', handleMediaChange);

    return () => {
      host.removeEventListener('pointermove', handlePointerMove);
      host.removeEventListener('pointerleave', handlePointerLeave);
      fineMql.removeEventListener('change', handleMediaChange);
      desktopMql.removeEventListener('change', handleMediaChange);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [canAnimate, isInView, profile.pointerEnabled, profile.pointerMaxOffsetPx]);

  const active = canAnimate && isInView;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-atmosphere-route={profile.route}
      data-atmosphere-intensity={profile.intensity}
      data-atmo-inview={isInView ? 'true' : 'false'}
      className="e6-atmo-root pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Permanent static architectural blueprint grid & route ambient foundation */}
      <div className="pointer-events-none absolute inset-0 technical-blueprint-grid" />
      <div
        className={cn(
          'pointer-events-none absolute inset-0',
          profile.staticAtmosphereClass
        )}
      />

      {/* Restrained localized drifting studio illumination layers */}
      {profile.ambientDrifts.map((drift) => (
        <AmbientDriftLayer key={drift.id} drift={drift} />
      ))}

      {/* Optional damped desktop fine-pointer studio light */}
      {profile.pointerEnabled ? (
        <div
          ref={pointerGlowRef}
          data-atmo-pointer="true"
          data-active="false"
          style={
            {
              '--atmo-pointer-peak': String(profile.pointerPeakOpacity),
            } as CSSProperties
          }
          className="e6-atmo-pointer pointer-events-none absolute top-[22%] left-1/2 hidden lg:block rounded-full"
        />
      ) : null}

      {/* Sparse 64px-lattice-locked architectural grid signals */}
      {profile.gridSignals.map((signal) => (
        <GridSignalItem key={signal.id} signal={signal} active={active} />
      ))}
    </div>
  );
}
