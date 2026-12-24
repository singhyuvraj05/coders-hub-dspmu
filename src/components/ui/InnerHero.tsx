import type { ReactNode } from 'react';
import { ArchitecturalFrame } from '@/components/ui/ArchitecturalFrame';
import { useScrollReveal } from '@/motion/useScrollReveal';
import { cn } from '@/utils/cn';

interface InnerHeroProps {
  eyebrow: string;
  titleTop: string;
  titleMid?: string;
  titleAccent: string;
  description: string;
  headingId: string;
  leftCols?: 6 | 7;
  showSpatialFloor?: boolean;
  backdropSlot?: ReactNode;
  leftFooterSlot?: ReactNode;
  rightSlot: ReactNode;
  /** Vertical alignment of the two-column grid on desktop (`start` anchors left copy near the top rail independently of tall right-hand diagrams). */
  align?: 'center' | 'start';
  className?: string;
  /** Opt-in Phase E3.4A hero choreography (leaves unopted routes untouched). */
  choreographed?: boolean;
  /** Unique route-scoped reveal ID when `choreographed` is enabled. */
  heroMotionId?: string;
}

export function InnerHero({
  eyebrow,
  titleTop,
  titleMid,
  titleAccent,
  description,
  headingId,
  leftCols = 7,
  showSpatialFloor = true,
  backdropSlot,
  leftFooterSlot,
  rightSlot,
  align = 'center',
  className,
  choreographed = false,
  heroMotionId,
}: InnerHeroProps) {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: heroMotionId ?? headingId,
      triggerLineRatio: 0.88,
    });

  const isChoreographed = choreographed && Boolean(heroMotionId);

  return (
    <section
      ref={isChoreographed ? ref : undefined}
      aria-labelledby={headingId}
      data-reveal={isChoreographed ? phase : undefined}
      data-reveal-group={isChoreographed ? heroMotionId : undefined}
      onFocusCapture={isChoreographed ? onFocusCapture : undefined}
      className={cn(
        'relative px-page-margin-mobile sm:px-8 xl:px-page-margin pt-12 lg:pt-16 pb-16 lg:pb-24 overflow-hidden',
        className
      )}
    >
      {showSpatialFloor ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 lg:h-64 overflow-hidden"
        >
          <div className="spatial-grid-floor w-full h-full" />
        </div>
      ) : null}

      {backdropSlot}

      {/* Shared Interrupted Architectural Frame */}
      <ArchitecturalFrame
        variant="editorial"
        choreographed={isChoreographed}
        compactVerticalRail
      />

      <div
        className={cn(
          'relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl pt-gutter-lg',
          align === 'start' ? 'lg:items-start' : 'items-center'
        )}
      >
        <div
          className={cn(
            'flex flex-col gap-gutter-md lg:gap-gutter-lg',
            leftCols === 6 ? 'lg:col-span-6' : 'lg:col-span-7',
            align === 'start' &&
              'lg:pt-8 xl:pt-12 [@media(min-width:1024px)_and_(max-height:780px)]:pt-6'
          )}
        >
          <div
            className={cn(
              'pl-6 lg:pl-12 flex items-center gap-gutter-sm',
              isChoreographed && 'e3-ih-eyebrow'
            )}
          >
            <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
            <p className="font-mono text-mono-xs sm:text-mono-sm text-primary uppercase">
              {eyebrow}
            </p>
          </div>

          <h1
            id={headingId}
            className="-ml-0.5 lg:-ml-1 type-hero-display text-on-surface tracking-tight text-balance"
          >
            <span className={cn('block', isChoreographed && 'overflow-hidden pb-1 -mb-1')}>
              <span className={cn('block', isChoreographed && 'e3-ih-line e3-ih-line-1')}>
                {titleTop}
              </span>
            </span>
            {titleMid ? (
              <span className={cn('block', isChoreographed && 'overflow-hidden pb-1 -mb-1')}>
                <span className={cn('block', isChoreographed && 'e3-ih-line e3-ih-line-2')}>
                  {titleMid}
                </span>
              </span>
            ) : null}
            <span className={cn('block text-primary', isChoreographed && 'overflow-hidden pb-2 -mb-2')}>
              <span
                className={cn(
                  'block',
                  isChoreographed && (titleMid ? 'e3-ih-line e3-ih-line-3' : 'e3-ih-line e3-ih-line-2')
                )}
              >
                {titleAccent}
              </span>
            </span>
          </h1>

          <p
            onAnimationEnd={
              isChoreographed && phase === 'revealing'
                ? () => onRevealComplete()
                : undefined
            }
            className={cn(
              'pl-6 lg:pl-12 pr-2 lg:pr-0 font-body text-body-md lg:text-body-lg text-on-surface-variant max-w-prose text-pretty',
              isChoreographed && 'e3-ih-desc'
            )}
          >
            {description}
          </p>

          {leftFooterSlot ? (
            <div className={cn('pl-6 lg:pl-12 pt-gutter-xs', isChoreographed && 'e3-ih-footer')}>
              {leftFooterSlot}
            </div>
          ) : null}
        </div>

        <div
          className={cn(
            'flex items-center justify-center',
            leftCols === 6 ? 'lg:col-span-6' : 'lg:col-span-5',
            isChoreographed && 'e3-ih-right'
          )}
        >
          {rightSlot}
        </div>
      </div>
    </section>
  );
}
