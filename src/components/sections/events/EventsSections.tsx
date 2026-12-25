import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, CalendarOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EventCountdown } from '@/components/sections/events/EventCountdown';
import { EmptyStatePanel } from '@/components/ui/EmptyStatePanel';
import { FilterBar } from '@/components/ui/FilterBar';
import { InnerHero } from '@/components/ui/InnerHero';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { PageClosingBanner } from '@/components/ui/PageClosingBanner';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge';
import { EventProtocolSvg } from '@/components/visualizations/EventProtocolSvg';
import {
  eventCategoryOptions,
  eventStatusOptions,
  explorerEventSlots,
  featuredEventSlot,
  pastEventArchiveSlots,
} from '@/data/events';
import { EVENTS_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { EventCategory, EventItem, EventStatus } from '@/types/content';
import { cn } from '@/utils/cn';
import { filterEvents } from '@/utils/filters';

const categoryLabels: Record<EventCategory, string> = {
  community: 'COMMUNITY',
  tech: 'TECHNOLOGY',
  gaming: 'GAMING',
  hackathons: 'HACKATHONS',
  codejam: 'CODEJAM',
  competitions: 'CODING COMPETITIONS',
  workshops: 'WORKSHOPS',
  seminars: 'TECHNICAL SEMINARS',
};

const statusToneMap: Record<EventStatus, StatusTone> = {
  upcoming: 'upcoming',
  ongoing: 'ongoing',
  completed: 'completed',
};

export function EventsHeroSection() {
  return (
    <InnerHero
      headingId="events-hero-heading"
      eyebrow="EVENTS // THE EVENT PROTOCOL"
      titleTop="Ideas."
      titleMid="Deadlines."
      titleAccent="Breakthroughs."
      description="From the first line of code to the final breakthrough. Discover experiences that challenge, connect and inspire."
      align="start"
      choreographed
      heroMotionId="events-page-hero"
      rightSlot={<EventProtocolSvg />}
    />
  );
}

export function FeaturedEventSpotlightSection() {
  const statusTone: StatusTone = featuredEventSlot.status
    ? statusToneMap[featuredEventSlot.status]
    : 'pending';
  const statusLabel = featuredEventSlot.status ?? 'SCHEDULE PENDING';

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'events-page-spotlight-header',
    triggerLineRatio: 0.85,
  });

  const {
    ref: cardRef,
    phase: cardPhase,
    onFocusCapture: onCardFocus,
    onRevealComplete: onCardComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'events-page-spotlight',
    triggerLineRatio: 0.84,
  });

  return (
    <section
      aria-labelledby="spotlight-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="events-page-spotlight-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow="01 // FEATURED EVENT"
          title="Inside CodeJam."
          headingId="spotlight-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-lime-highlight uppercase">
              EVENT RECAP
            </span>
          }
        />
      </div>

      {/* Dominant Asymmetric Event Showcase */}
      <article
        ref={cardRef}
        data-reveal={cardPhase}
        data-reveal-group="events-page-spotlight"
        onFocusCapture={onCardFocus}
        style={
          {
            '--proj-sweep-delay': '220ms',
            '--proj-sweep-duration': '640ms',
          } as CSSProperties
        }
        className="e3-proj-card e3-proj-flagship grid grid-cols-1 lg:grid-cols-12 bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden"
      >
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-outline">
          <MediaFrame
            src={featuredEventSlot.imageSrc}
            alt={featuredEventSlot.title}
            aspect="16/10"
            placeholderLabel="CINEMATIC EVENT BANNER SLOT"
            placeholderSublabel="16:10 Flagship Event Visual Frame"
            placeholderKind="camera"
            cornerAccent="primary"
            allCorners
            choreographed
            overlaySlot={
              cardPhase === 'revealing' ? (
                <div
                  aria-hidden="true"
                  className="e3-proj-sweep pointer-events-none absolute inset-0"
                />
              ) : null
            }
            className="h-full"
          />
        </div>

        <div className="lg:col-span-5 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="e3-ev-meta flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-xs text-primary uppercase">
                {categoryLabels[featuredEventSlot.category]}
              </span>
              <StatusBadge label={statusLabel} tone={statusTone} bordered />
            </div>

            <h3 className="e3-ev-title type-headline-fluid text-on-surface">
              {featuredEventSlot.title}
            </h3>

            {!featuredEventSlot.isArchive && (
              <div className="e3-ev-summary grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm py-gutter-sm border-y border-outline">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                    DATE &amp; TIME
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {featuredEventSlot.dateLabel ?? 'Pending announcement'}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                    VENUE
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface">
                    {featuredEventSlot.venue ?? 'Campus venue pending'}
                  </span>
                </div>
              </div>
            )}

            <p className="e3-ev-summary font-body text-body-md text-on-surface-variant text-pretty">
              {featuredEventSlot.summary}
            </p>

            {!featuredEventSlot.isArchive && <EventCountdown dateISO={featuredEventSlot.dateISO} />}
          </div>

          <div
            onAnimationEnd={
              cardPhase === 'revealing' ? () => onCardComplete() : undefined
            }
            className="e3-ev-cta flex flex-wrap items-center gap-gutter-sm pt-gutter-xs"
          >
            {featuredEventSlot.isArchive ? (
                <Link to={`/gallery?album=${featuredEventSlot.id}`} className="inline-flex items-center gap-2 text-primary hover:text-lime-highlight min-h-[44px] font-label">
                  View photos <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : featuredEventSlot.registrationUrl ? (
              <a
                href={featuredEventSlot.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-sm px-6 py-3 bg-primary text-on-primary font-label text-label-lg rounded-sm transition-colors duration-state-change hover:bg-lime-highlight focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>Register Now</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-gutter-sm px-5 py-3 bg-surface-container border border-outline text-on-surface-variant font-mono text-mono-xs uppercase rounded-sm">
                Registration link pending
              </span>
            )}

            <Link
              to="/join"
              className="inline-flex items-center gap-gutter-sm px-5 py-3 bg-surface-container border border-outline-strong text-on-surface font-label text-label-lg rounded-sm transition-colors duration-state-change hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Follow Announcements</span>
            </Link>
          </div>
        </div>
      </article>

      {!featuredEventSlot.isArchive && featuredEventSlot.dateISO === null ? (
        <EmptyStatePanel
          eyebrow="SCHEDULE STANDBY"
          message="No upcoming event date is currently published. Check the Join Us page for official announcement channels."
          icon={<CalendarOff className="w-5 h-5" aria-hidden="true" />}
          rightSlot={
            <Link
              to="/join"
              className="shrink-0 font-mono text-mono-xs text-primary hover:text-lime-highlight uppercase transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              OFFICIAL CHANNELS →
            </Link>
          }
        />
      ) : null}
    </section>
  );
}

export function EventsExplorerSection() {
  const [activeCategory, setActiveCategory] = useState<'all' | EventCategory>('all');
  const [activeStatus, setActiveStatus] = useState<'all' | EventStatus>('all');
  const [hasFiltered, setHasFiltered] = useState(false);

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'events-page-explorer-header',
    triggerLineRatio: 0.85,
  });

  // Single grid-level latch: filter changes render immediately at full opacity with zero replay.
  const {
    ref: gridRef,
    phase: gridPhase,
    onFocusCapture: onGridFocus,
    onRevealComplete: onGridComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'events-page-explorer-grid',
    triggerLineRatio: 0.84,
  });

  const filtered = filterEvents(explorerEventSlots, activeCategory, activeStatus);

  const handleCategoryChange = (id: 'all' | EventCategory) => {
    setHasFiltered(true);
    setActiveCategory(id);
  };

  const handleStatusChange = (id: 'all' | EventStatus) => {
    setHasFiltered(true);
    setActiveStatus(id);
  };

  const resetFilters = () => {
    setHasFiltered(true);
    setActiveCategory('all');
    setActiveStatus('all');
  };

  const effectiveGridPhase = hasFiltered ? 'revealed' : gridPhase;

  return (
    <section
      aria-labelledby="discovery-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="events-page-explorer-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow="02 // EXPLORE EVENTS"
          title="Explore past events."
          headingId="discovery-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              FILTER BY TRACK &amp; STATUS
            </span>
          }
        />
      </div>

      {/* Category & Status Filter Bar (always immediately interactive) */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm">
        <FilterBar
          label="Event Categories"
          options={eventCategoryOptions}
          activeId={activeCategory}
          onSelect={handleCategoryChange}
        />
        <FilterBar
          label="Event Status"
          options={eventStatusOptions}
          activeId={activeStatus}
          onSelect={handleStatusChange}
          variant="compact"
        />
      </div>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {hasFiltered
          ? `Showing ${filtered.length} ${filtered.length === 1 ? 'event' : 'events'}`
          : ''}
      </div>

      {/* Filtered Event Grid or Empty-Result State */}
      {filtered.length === 0 ? (
        <EmptyStatePanel
          eyebrow="NO MATCHING EVENTS"
          message="No confirmed events match the active category and status filters yet."
          icon={<CalendarOff className="w-5 h-5" aria-hidden="true" />}
          onReset={resetFilters}
        />
      ) : (
        <div
          ref={gridRef}
          data-reveal={effectiveGridPhase}
          data-reveal-group="events-page-explorer-grid"
          onFocusCapture={onGridFocus}
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch"
        >
          {filtered.map((eventItem, idx) => {
            const statusTone: StatusTone = eventItem.status
              ? statusToneMap[eventItem.status]
              : 'pending';
            const statusLabel = eventItem.status ?? 'STATUS PENDING';

            return (
              <article
                key={eventItem.id}
                style={
                  {
                    '--grid-card-delay': `${
                      Math.min(idx, 3) * EVENTS_PAGE_TIMING.cardStaggerDesktopMs
                    }ms`,
                  } as CSSProperties
                }
                onAnimationEnd={
                  effectiveGridPhase === 'revealing' &&
                  idx === filtered.length - 1
                    ? () => onGridComplete()
                    : undefined
                }
                data-interactive={eventItem.registrationUrl ? 'true' : 'false'}
                className={cn(
                  'e3-grid-card group relative bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden flex flex-col justify-between transition-colors duration-[220ms]',
                  eventItem.registrationUrl && 'hover:border-primary'
                )}
              >
                <MediaFrame
                  src={eventItem.imageSrc}
                  alt={eventItem.title}
                  aspect="video"
                  placeholderLabel="EVENT PHOTOGRAPH SLOT"
                  placeholderKind="camera"
                  cornerAccent={
                    eventItem.status === 'upcoming'
                      ? 'lime'
                      : eventItem.status === 'ongoing'
                        ? 'primary'
                        : 'cyan'
                  }
                  choreographed
                  className="border-b border-outline"
                />

                <div className="p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md flex-1">
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                        {categoryLabels[eventItem.category]}
                      </span>
                      <StatusBadge label={statusLabel} tone={statusTone} />
                    </div>

                    <h3 className="font-display text-title-md text-on-surface">
                      {eventItem.title}
                    </h3>

                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {eventItem.summary}
                    </p>
                  </div>

                  <div className="pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-md">
                    <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                      {eventItem.dateLabel ?? 'Club archive'}
                      {eventItem.venue ? ` · ${eventItem.venue}` : ''}
                    </span>

                    {eventItem.isArchive ? (
                        <Link to={`/gallery?album=${eventItem.id}`} className="inline-flex items-center gap-2 text-primary hover:text-lime-highlight min-h-[44px] font-label">
                          View photos <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      ) : eventItem.registrationUrl ? (
                      <a
                        href={eventItem.registrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/btn inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                      >
                        <span>Register</span>
                        <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                        {eventItem.isPlaceholder ? 'Slot awaiting details' : 'Details TBA'}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface ArchiveEntryRowProps {
  entry: EventItem;
  idx: number;
}

function ArchiveEntryRow({ entry, idx }: ArchiveEntryRowProps) {
  const isReversed = idx % 2 === 1;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: `events-page-archive-${entry.id}`,
      triggerLineRatio: 0.83,
    });

  return (
    <article
      ref={ref}
      data-reveal={phase}
      data-reveal-group={`events-page-archive-${idx}`}
      onFocusCapture={onFocusCapture}
      className="e3-archive-row grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl py-gutter-xl border-b border-outline items-center"
    >
      <div
        className={cn(
          'e3-archive-media lg:col-span-7',
          isReversed ? 'lg:order-2' : 'lg:order-1'
        )}
      >
        <MediaFrame
          src={entry.imageSrc}
          alt={entry.title}
          aspect={isReversed ? '4/3' : 'video'}
          placeholderLabel={`ARCHIVE PHOTOGRAPH SLOT · ${isReversed ? '4:3' : '16:9'}`}
          placeholderKind="camera"
          cornerAccent={isReversed ? 'cyan' : 'primary'}
          choreographed
          className="border border-outline-strong rounded-sm"
        />
      </div>

      <div
        onAnimationEnd={
          phase === 'revealing' ? () => onRevealComplete() : undefined
        }
        className={cn(
          'e3-archive-body lg:col-span-5 flex flex-col gap-gutter-md',
          isReversed ? 'lg:order-1' : 'lg:order-2'
        )}
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <span
            className={cn(
              'font-mono text-mono-sm tabular-nums',
              isReversed ? 'text-cyan-rim' : 'text-primary'
            )}
          >
            {entry.dateLabel ?? 'Club archive'}
          </span>
          <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
            {categoryLabels[entry.category]}
          </span>
        </div>

        <h3 className="type-headline-fluid text-on-surface">{entry.title}</h3>

        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {entry.summary}
        </p>

        {entry.outcomeSummary ? (
          <p className="font-mono text-mono-xs text-on-surface-variant uppercase">
            {entry.outcomeSummary}
          </p>
        ) : null}

        <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md">
          <Link
            to={`/gallery?album=${entry.id}`}
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm min-h-[44px] sm:min-h-[36px] py-2 sm:py-1"
          >
            <span>View Gallery</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PastEventsArchiveSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'events-page-archive-header',
    triggerLineRatio: 0.85,
  });

  return (
    <section
      aria-labelledby="archive-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="events-page-archive-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow="03 // THE ARCHIVE"
          title="Every event leaves a mark."
          headingId="archive-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              CURATED CLUB RECORD
            </span>
          }
        />
      </div>

      <div className="flex flex-col">
        {pastEventArchiveSlots.map((entry, idx) => (
          <ArchiveEntryRow key={entry.id} entry={entry} idx={idx} />
        ))}
      </div>

      <PageClosingBanner
        eyebrow="PARTICIPATE // STAY UPDATED"
        title="Build with us at the next event."
        description="Join the collective and follow official announcements for upcoming hackathons, CodeJams, and workshops."
        secondaryCta={{ label: 'Explore Projects', to: '/projects' }}
        primaryCta={{ label: "Join Coder's Hub", to: '/join' }}
        choreographed
        bannerId="events-page-closing-banner"
      />
    </section>
  );
}
