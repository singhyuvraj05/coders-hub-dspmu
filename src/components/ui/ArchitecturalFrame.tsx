import { cn } from '@/utils/cn';

interface ArchitecturalFrameProps {
  /** 'hero' preserves Homepage right hairline + cyan endpoint + corner ticks; 'editorial' matches approved InnerHero pages. */
  variant?: 'hero' | 'editorial';
  /** Plays the one-shot Phase E1/E2 signal trace strictly along the top rails (`variant="hero"`). */
  playEnergyTrace?: boolean;
  onEnergyTraceComplete?: () => void;
  /** Enables Phase E3.4A/B `e3-ih-rail-*` draw classes when used inside a choreographed hero. */
  choreographed?: boolean;
  /** Shortens the top-left vertical guide rail on compact desktop heights (`<=780px`) so it never intersects display glyphs. */
  compactVerticalRail?: boolean;
}

export function ArchitecturalFrame({
  variant = 'hero',
  playEnergyTrace = false,
  onEnergyTraceComplete,
  choreographed = false,
  compactVerticalRail = false,
}: ArchitecturalFrameProps) {
  const isHero = variant === 'hero';
  const showTrace = isHero && playEnergyTrace;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-x-page-margin-mobile sm:inset-x-8 xl:inset-x-page-margin top-6 lg:top-10 z-10',
        isHero ? 'bottom-2 lg:bottom-4' : 'bottom-6 lg:bottom-10'
      )}
    >
      {/* Top Interrupted Hairlines (Shared geometry & negative-space gap across all framed heroes) */}
      <div
        className={cn(
          'absolute top-0 left-0 w-2/5 h-px bg-outline-strong',
          choreographed && 'e3-ih-rail-x'
        )}
      />
      {showTrace ? (
        <div className="absolute -top-[3px] left-0 w-2/5 h-[7px] overflow-hidden">
          <div className="hero-trace-left-pulse absolute top-[3px] inset-x-0 h-px" />
        </div>
      ) : null}
      <div className="absolute top-0 left-2/5 w-2 h-px bg-primary">
        {showTrace ? (
          <div className="hero-trace-emerald-spark w-full h-full" />
        ) : null}
      </div>

      <div
        className={cn(
          'absolute top-0 right-0 w-5/12 h-px bg-outline',
          choreographed && 'e3-ih-rail-x-right'
        )}
      />
      {showTrace ? (
        <div className="absolute -top-[3px] right-0 w-5/12 h-[7px] overflow-hidden">
          <div
            className="hero-trace-right-pulse absolute top-[3px] inset-x-0 h-px"
            onAnimationEnd={onEnergyTraceComplete}
          />
        </div>
      ) : null}
      {isHero ? (
        <div className="absolute top-0 right-5/12 w-2 h-px bg-cyan-rim">
          {showTrace ? (
            <div className="hero-trace-cyan-spark w-full h-full" />
          ) : null}
        </div>
      ) : null}

      {/* Right Continuous Structural Hairline + Corner Ticks (Homepage signature) */}
      {isHero ? (
        <>
          <div className="absolute top-0 right-0 bottom-0 w-px bg-outline" />
          <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary" />
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-primary" />
        </>
      ) : null}

      {/* Left Deliberately Interrupted Guide Rail (Stops cleanly above display headline) */}
      <div
        className={cn(
          'absolute top-0 left-4 lg:left-8 w-px bg-outline-strong',
          compactVerticalRail
            ? 'h-10 lg:h-24 [@media(min-width:1024px)_and_(max-height:780px)]:h-10'
            : 'h-10 lg:h-24',
          choreographed && 'e3-ih-rail-y'
        )}
      />
      <div
        className={cn(
          'absolute left-4 lg:left-8 w-px h-2 bg-primary',
          compactVerticalRail
            ? 'top-10 lg:top-24 [@media(min-width:1024px)_and_(max-height:780px)]:top-10'
            : 'top-10 lg:top-24'
        )}
      />

      {/* Left Lower Guide Rail */}
      <div
        className={cn(
          'absolute bottom-0 left-4 lg:left-8 w-px',
          isHero
            ? 'h-14 lg:h-20 [@media(min-width:1024px)_and_(max-height:780px)]:h-14 bg-outline-strong'
            : 'h-14 lg:h-20 bg-outline',
          choreographed && 'e3-ih-rail-y-bottom'
        )}
      />
      {isHero ? (
        <div className="absolute bottom-14 lg:bottom-20 [@media(min-width:1024px)_and_(max-height:780px)]:bottom-14 left-4 lg:left-8 w-px h-2 bg-primary" />
      ) : null}

      {/* Bottom Hairline */}
      <div
        className={cn(
          'absolute bottom-0 left-4 lg:left-8 right-0 h-px bg-outline',
          choreographed && 'e3-ih-rail-x'
        )}
      />
    </div>
  );
}
