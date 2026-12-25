import { MediaFrame } from '@/components/ui/MediaFrame';
import { ABOUT_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { TimelineMilestone } from '@/types/content';
import { cn } from '@/utils/cn';

const accentDot: Record<TimelineMilestone['accent'], string> = {
  primary: 'bg-primary',
  cyan: 'bg-cyan-rim',
  lime: 'bg-lime-highlight',
};

const accentText: Record<TimelineMilestone['accent'], string> = {
  primary: 'text-primary',
  cyan: 'text-cyan-rim',
  lime: 'text-lime-highlight',
};

interface MilestoneItemProps {
  item: TimelineMilestone;
  isLast: boolean;
  choreographed: boolean;
  revealId: string;
}

function TimelineMilestoneItem({
  item,
  isLast,
  choreographed,
  revealId,
}: MilestoneItemProps) {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      triggerLineRatio: ABOUT_PAGE_TIMING.milestoneTriggerLineRatio,
    });

  return (
    <article
      ref={choreographed ? ref : undefined}
      data-reveal={choreographed ? phase : undefined}
      data-reveal-group={choreographed ? revealId : undefined}
      onFocusCapture={choreographed ? onFocusCapture : undefined}
      className={cn(
        'relative grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center',
        choreographed && 'e3-tl-item'
      )}
    >
      {/* Per-milestone vertical connecting spine segment extending toward the next milestone */}
      {choreographed ? (
        <div
          aria-hidden="true"
          className={cn(
            'e3-tl-spine-seg absolute top-2 left-[calc(-1.5rem+0.25rem)] sm:left-[calc(-2.5rem+0.375rem)] w-px bg-outline-strong origin-top',
            isLast ? 'bottom-2' : '-bottom-gutter-xl'
          )}
        />
      ) : null}

      <span
        aria-hidden="true"
        className={cn(
          'absolute -left-6 sm:-left-10 w-3 h-3 border-2 border-surface',
          accentDot[item.accent],
          choreographed && 'e3-tl-node'
        )}
      />

      <div
        className={cn(
          'lg:col-span-7 bg-surface-container-low border border-outline rounded-sm p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-sm',
          choreographed && 'e3-tl-card'
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <span
            className={cn(
              'font-mono text-mono-sm tabular-nums',
              accentText[item.accent],
              choreographed && 'e3-tl-year'
            )}
          >
            {item.yearLabel ?? 'RECORD PENDING'}
          </span>
          <span
            className={cn(
              'font-mono text-mono-xs text-on-surface-variant uppercase',
              choreographed && 'e3-tl-phase'
            )}
          >
            {item.phaseLabel}
          </span>
        </div>

        <h3
          className={cn(
            'font-display text-title-md text-on-surface',
            choreographed && 'e3-tl-title'
          )}
        >
          {item.title}
        </h3>

        <p
          onAnimationEnd={
            choreographed && phase === 'revealing'
              ? () => onRevealComplete()
              : undefined
          }
          className={cn(
            'font-body text-body-md text-on-surface-variant text-pretty',
            choreographed && 'e3-tl-desc'
          )}
        >
          {item.description}
        </p>
      </div>

      <div className={cn('lg:col-span-5', choreographed && 'e3-tl-media')}>
        {item.portraits?.length ? (
          <div className="grid grid-cols-3 gap-0.5 overflow-hidden rounded-sm border border-outline bg-outline">
            {item.portraits.map(({ src, name }) => (
              <figure key={src} className="relative aspect-square bg-surface-container">
                <img
                  src={src}
                  loading="lazy"
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover object-[50%_18%]"
                />
                <figcaption className="sr-only">{name}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <MediaFrame
            src={item.imageSrc}
            alt={item.imageAlt ?? item.title}
            aspect="video"
            objectPosition={item.imageAlt ? '50% 35%' : undefined}
            placeholderLabel="MILESTONE PHOTOGRAPH SLOT"
            placeholderKind="image"
            cornerAccent={item.accent}
            choreographed={choreographed}
            className="border border-outline rounded-sm"
          />
        )}
      </div>
    </article>
  );
}

interface ChronologicalTimelineProps {
  milestones: TimelineMilestone[];
  /** Opt-in Phase E3.4A per-milestone progressive spine & chronological reveal. */
  choreographed?: boolean;
  /** Route-scoped ID prefix preventing collisions across routes. */
  timelineIdPrefix?: string;
}

export function ChronologicalTimeline({
  milestones,
  choreographed = false,
  timelineIdPrefix = 'timeline',
}: ChronologicalTimelineProps) {
  return (
    <div className="relative pl-6 sm:pl-10 flex flex-col gap-gutter-xl">
      {/* Static full spine rendered for non-choreographed timelines; choreographed draws per segment */}
      {!choreographed ? (
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-1 sm:left-1.5 w-px bg-outline-strong"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-1 sm:left-1.5 w-px bg-outline/40"
        />
      )}

      {milestones.map((item, idx) => (
        <TimelineMilestoneItem
          key={item.id}
          item={item}
          isLast={idx === milestones.length - 1}
          choreographed={choreographed}
          revealId={`${timelineIdPrefix}-${item.id}`}
        />
      ))}
    </div>
  );
}
