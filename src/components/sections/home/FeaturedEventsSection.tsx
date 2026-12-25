import type { CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LinkButton } from '@/components/ui/Button';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge';
import { featuredEventSlot, supportingEventSlots } from '@/data/events';
import { EVENTS_SECTION_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { EventCategory, EventItem, EventStatus } from '@/types/content';
import { cn } from '@/utils/cn';

const categoryLabels: Record<EventCategory, string> = {
  community: 'COMMUNITY',
  tech: 'TECHNOLOGY',
  gaming: 'GAMING',
  hackathons: 'HACKATHON',
  codejam: 'CODEJAM',
  competitions: 'COMPETITION',
  workshops: 'WORKSHOP',
  seminars: 'SEMINAR',
};

const statusToTone: Record<EventStatus, StatusTone> = {
  upcoming: 'upcoming',
  ongoing: 'ongoing',
  completed: 'completed',
};

const rowCategoryColor = ['text-cyan-rim', 'text-lime-highlight', 'text-primary'] as const;
const rowTraceHex = ['#22D3EE', '#B5FF4D', '#00E599'] as const;

interface SupportingEventRowProps {
  eventItem: EventItem;
  idx: number;
}

function SupportingEventRow({ eventItem, idx }: SupportingEventRowProps) {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: `event-row-${eventItem.id}`,
      triggerLineRatio: EVENTS_SECTION_TIMING.ledgerRowTriggerLineRatio,
    });

  const rowStyle = {
    '--ev-delay-desktop': `${idx * EVENTS_SECTION_TIMING.ledgerRowStaggerDesktopMs}ms`,
    '--ev-delay-mobile': '0ms',
    '--ev-trace-color': rowTraceHex[idx % rowTraceHex.length],
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={phase}
      data-reveal-group={`event-row-${idx}`}
      style={rowStyle}
      onFocusCapture={onFocusCapture}
      className="e3-ev-row relative bg-surface-container-low p-gutter-lg flex flex-col justify-between gap-gutter-md overflow-hidden"
    >
      {/* Transient top hairline pulse strictly while revealing; unmounts cleanly at rest */}
      {phase === 'revealing' ? (
        <div
          aria-hidden="true"
          className="e3-ev-row-trace pointer-events-none absolute top-0 inset-x-0 h-px"
        />
      ) : null}

      <div className="e3-ev-row-meta flex items-center justify-between gap-gutter-sm">
        <span
          className={cn(
            'font-mono text-mono-xs uppercase',
            rowCategoryColor[idx % rowCategoryColor.length]
          )}
        >
          {categoryLabels[eventItem.category]}
        </span>
        <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
          {eventItem.status ?? 'PENDING'}
        </span>
      </div>

      <div className="e3-ev-row-body flex flex-col gap-gutter-xs">
        <h3 className="font-display text-title-md text-on-surface">
          {eventItem.title}
        </h3>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {eventItem.summary}
        </p>
      </div>

      <div className="e3-ev-row-foot flex items-center justify-between pt-gutter-xs">
        <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
          {eventItem.dateLabel ?? 'Club archive'}
        </span>
        <Link
          to="/events"
          className="group inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm min-h-[44px] sm:min-h-[36px] py-2 sm:py-1"
        >
          <span>Event Details</span>
          <ArrowUpRight
            className="e3-ev-arrow e7-arrow-ur w-3.5 h-3.5"
            aria-hidden="true"
            onAnimationEnd={
              phase === 'revealing'
                ? (event) => {
                    if (event.animationName === 'e3-arrow-nudge') {
                      onRevealComplete();
                    }
                  }
                : undefined
            }
          />
        </Link>
      </div>
    </article>
  );
}

export function FeaturedEventsSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocusCapture,
    onRevealComplete: onHeaderRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'events-header',
    triggerLineRatio: EVENTS_SECTION_TIMING.headerTriggerLineRatio,
  });

  const {
    ref: featuredRef,
    phase: featuredPhase,
    onFocusCapture: onFeaturedFocusCapture,
    onRevealComplete: onFeaturedRevealComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'events-featured',
    triggerLineRatio: EVENTS_SECTION_TIMING.featuredTriggerLineRatio,
  });

  return (
    <section
      aria-labelledby="events-heading"
      data-section-motion="events"
      className="relative flex flex-col gap-gutter-xl pb-gutter-lg"
    >
      {/* Group 03A: Events section header with directional rule trace */}
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="events-header"
        onFocusCapture={onHeaderFocusCapture}
      >
        <SectionHeader
          eyebrow="03 // FEATURED EVENTS"
          title="Where ideas meet deadlines."
          headingId="events-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing'
              ? () => onHeaderRevealComplete()
              : undefined
          }
          rightSlot={
            <LinkButton to="/events" variant="secondary" size="md" className="px-5 py-2.5">
              <span>View All Events</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          }
        />
      </div>

      {/* Asymmetric Showcase: 7-Col Featured Event + 5-Col Event Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
        {/* Group 03B: Featured Event Showcase (higher visual emphasis, ~1020ms desktop) */}
        <article
          ref={featuredRef}
          data-reveal={featuredPhase}
          data-reveal-group="events-featured"
          onFocusCapture={onFeaturedFocusCapture}
          className="e3-ev-featured lg:col-span-7 bg-surface-container-low border border-outline-strong rounded-sm flex flex-col justify-between overflow-hidden"
        >
          <MediaFrame
            src={featuredEventSlot.imageSrc}
            alt={featuredEventSlot.title}
            aspect="video"
            placeholderLabel="FEATURED EVENT MEDIA SLOT"
            placeholderSublabel="16:9 Campus / Hackathon Frame"
            placeholderKind="camera"
            cornerAccent="primary"
            allCorners
            choreographed
            className="border-b border-outline"
          />

          <div className="p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="e3-ev-meta flex flex-wrap items-center gap-gutter-sm sm:gap-gutter-md">
                <span className="font-mono text-mono-xs text-primary uppercase">
                  {categoryLabels[featuredEventSlot.category]}
                </span>
                <span
                  aria-hidden="true"
                  className="e3-ev-dot w-1 h-1 bg-outline-strong rounded-full"
                />
                <span className="font-mono text-mono-xs text-on-surface-variant uppercase tabular-nums">
                  {featuredEventSlot.dateLabel ?? 'Club archive'}
                </span>
              </div>

              <div className="e3-ev-badge">
                <StatusBadge
                  label={featuredEventSlot.status ?? 'SCHEDULE PENDING'}
                  tone={
                    featuredEventSlot.status
                      ? statusToTone[featuredEventSlot.status]
                      : 'pending'
                  }
                  bordered
                />
              </div>
            </div>

            <h3 className="e3-ev-title type-headline-fluid text-on-surface">
              {featuredEventSlot.title}
            </h3>

            <p className="e3-ev-summary font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              {featuredEventSlot.summary}
            </p>

            <div className="e3-ev-cta pt-gutter-sm">
              <LinkButton to="/events" variant="primary" size="md">
                <span>Explore Events</span>
                <ArrowRight
                  className="e3-ev-featured-arrow w-4 h-4"
                  aria-hidden="true"
                  onAnimationEnd={
                    featuredPhase === 'revealing'
                      ? (event) => {
                          if (event.animationName === 'e3-arrow-nudge') {
                            onFeaturedRevealComplete();
                          }
                        }
                      : undefined
                  }
                />
              </LinkButton>
            </div>
          </div>
        </article>

        {/* Group 03C: Structured Event Ledger (per-row triggered; opaque cell surfaces) */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-px bg-outline border border-outline rounded-sm overflow-hidden">
          {supportingEventSlots.map((eventItem, idx) => (
            <SupportingEventRow
              key={eventItem.id}
              eventItem={eventItem}
              idx={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
