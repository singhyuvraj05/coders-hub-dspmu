import { useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowUpRight, Award, BadgeCheck, Trophy } from 'lucide-react';
import { AchievementDetailModal } from '@/components/ui/AchievementDetailModal';
import { ChronologicalTimeline } from '@/components/ui/ChronologicalTimeline';
import { EmptyStatePanel } from '@/components/ui/EmptyStatePanel';
import { FilterBar } from '@/components/ui/FilterBar';
import { InnerHero } from '@/components/ui/InnerHero';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { PageClosingBanner } from '@/components/ui/PageClosingBanner';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { LegacyTrophyStage } from '@/components/visualizations/LegacyTrophyStage';
import {
  achievementFilterOptions,
  achievementLegacyMilestones,
  archiveAchievements,
  hallOfFameAchievements,
} from '@/data/achievements';
import { ACHIEVEMENTS_PAGE_TIMING } from '@/motion/scrollReveal';
import type { RevealPhase } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { AchievementCategory, AchievementItem } from '@/types/content';
import { cn } from '@/utils/cn';
import { filterAchievements } from '@/utils/filters';

export function AchievementsHeroSection() {
  return (
    <InnerHero
      eyebrow="ACHIEVEMENTS // THE LEGACY ARCHIVE"
      titleTop="Beyond the challenge."
      titleAccent="Beyond the ordinary."
      description="Every breakthrough begins with curiosity. Every achievement tells a story of dedication, collaboration and the courage to build."
      headingId="achievements-hero-heading"
      rightSlot={<LegacyTrophyStage />}
      choreographed
      heroMotionId="achievements-page-hero"
    />
  );
}

interface AchievementsContentProps {
  onSelectAchievement: (item: AchievementItem) => void;
}

function HallOfFameSupportCard({
  item,
  index,
  onSelectAchievement,
}: {
  item: AchievementItem;
  index: number;
  onSelectAchievement: (item: AchievementItem) => void;
}) {
  const isCyan = index === 0;
  const revealId = `achievements-page-hof-support-${item.id}`;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      triggerLineRatio: ACHIEVEMENTS_PAGE_TIMING.exhibitionTriggerLineRatio,
    });
  const styleVars = {
    '--ach-delay-desktop': `${(index % 2) * ACHIEVEMENTS_PAGE_TIMING.cardStaggerDesktopMs}ms`,
    '--ach-delay-mobile': '0ms',
    '--ach-trace-color': isCyan ? '#22D3EE' : '#00E599',
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={phase}
      data-reveal-group={revealId}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className="e3-ach-card relative bg-surface-container-low border border-outline rounded-sm overflow-hidden flex flex-col justify-between"
    >
      {phase === 'revealing' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px z-10 overflow-hidden"
        >
          <div className="e3-ach-trace w-full h-full" />
        </div>
      ) : null}

      <MediaFrame
        src={item.imageSrc}
        alt={item.title}
        aspect="video"
        placeholderLabel="AWARD PHOTOGRAPH SLOT"
        placeholderKind="image"
        cornerAccent={isCyan ? 'cyan' : 'primary'}
        choreographed
        className="border-b border-outline"
      />
      <div className="p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md grow">
        <div className="flex flex-col gap-gutter-sm">
          <div className="e3-ach-meta flex items-center justify-between gap-gutter-sm">
            <span
              className={cn(
                'font-mono text-mono-xs uppercase',
                isCyan ? 'text-cyan-rim' : 'text-primary'
              )}
            >
              {item.award}
            </span>
            <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums uppercase">
              {item.year ?? 'DATE PENDING'}
            </span>
          </div>
          <h3 className="e3-ach-title font-display text-title-md text-on-surface">
            {item.title}
          </h3>
          <p className="e3-ach-body font-body text-body-md text-on-surface-variant text-pretty">
            {item.summary}
          </p>
        </div>

        <div
          onAnimationEnd={phase === 'revealing' ? () => onRevealComplete() : undefined}
          className="e3-ach-foot pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <span className="font-mono text-mono-xs text-on-surface-variant">
            {item.credits}
          </span>
          <button
            type="button"
            onClick={() => onSelectAchievement(item)}
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm min-h-[44px] sm:min-h-[36px] py-2 sm:py-1"
          >
            <span>View Achievement</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function HallOfFameSection({
  onSelectAchievement,
}: AchievementsContentProps) {
  const [flagship, ...supporting] = hallOfFameAchievements;

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: headerFocus,
    onRevealComplete: headerDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'achievements-page-hof-header',
    triggerLineRatio: 0.85,
  });

  const {
    ref: flagshipRef,
    phase: flagshipPhase,
    onFocusCapture: flagshipFocus,
    onRevealComplete: flagshipDone,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'achievements-page-hof-flagship',
    triggerLineRatio: ACHIEVEMENTS_PAGE_TIMING.exhibitionTriggerLineRatio,
  });

  return (
    <section
      aria-labelledby="hall-of-fame-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="achievements-page-hof-header"
        onFocusCapture={headerFocus}
      >
        <SectionHeader
          eyebrow="01 // HALL OF FAME"
          title="Moments that made us proud."
          headingId="hall-of-fame-heading"
          rightLabel="SIGNATURE RECOGNITIONS"
          choreographed
          signalTrace
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => headerDone() : undefined
          }
        />
      </div>

      {flagship ? (
        <article
          ref={flagshipRef}
          data-reveal={flagshipPhase}
          data-reveal-group="achievements-page-hof-flagship"
          onFocusCapture={flagshipFocus}
          className="e3-ach-flagship relative grid grid-cols-1 lg:grid-cols-12 bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden"
        >
          {flagshipPhase === 'revealing' ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px z-10 overflow-hidden"
            >
              <div
                className="e3-ach-trace w-full h-full"
                style={{ '--ach-trace-color': '#B5FF4D' } as CSSProperties}
              />
            </div>
          ) : null}

          <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-outline flex">
            <MediaFrame
              src={flagship.imageSrc}
              alt={flagship.title}
              aspect="16/10"
              placeholderLabel="WINNING TEAM / AWARD PHOTOGRAPH SLOT"
              placeholderSublabel="16:10 Hall of Fame Visual Frame"
              placeholderKind="image"
              cornerAccent="primary"
              allCorners
              choreographed
              overlaySlot={
                flagshipPhase === 'revealing' ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                  >
                    <div className="e3-ach-sheen w-full h-full" />
                  </div>
                ) : undefined
              }
              className="lg:grow"
            />
          </div>

          <div className="lg:col-span-5 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="e3-ach-meta flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="px-2.5 py-1 bg-surface-container border border-lime-highlight text-lime-highlight font-mono text-mono-xs uppercase rounded-sm">
                  {flagship.award}
                </span>
                <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums uppercase">
                  {flagship.year ?? 'DATE · YEAR PENDING'}
                </span>
              </div>

              <h3 className="e3-ach-title type-headline-fluid text-on-surface">
                {flagship.title}
              </h3>

              <p className="e3-ach-body font-body text-body-md text-on-surface-variant text-pretty">
                {flagship.summary}
              </p>

              <div className="e3-ach-credits pt-gutter-sm border-t border-outline flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                  STUDENT / TEAM CREDITS
                </span>
                <span className="font-body text-body-md text-on-surface">
                  {flagship.credits}
                </span>
              </div>
            </div>

            <div
              onAnimationEnd={
                flagshipPhase === 'revealing' ? () => flagshipDone() : undefined
              }
              className="e3-ach-foot"
            >
              <button
                type="button"
                onClick={() => onSelectAchievement(flagship)}
                className="inline-flex items-center gap-gutter-sm px-6 py-3 min-h-[44px] bg-primary text-on-primary font-label text-label-lg rounded-sm hover:bg-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>View Achievement</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        {supporting.map((item, idx) => (
          <HallOfFameSupportCard
            key={item.id}
            item={item}
            index={idx}
            onSelectAchievement={onSelectAchievement}
          />
        ))}
      </div>
    </section>
  );
}

const categoryAccent: Record<
  AchievementCategory,
  {
    label: string;
    textClass: string;
    badgeClass: string;
    corner: 'primary' | 'cyan' | 'lime';
    traceHex: string;
  }
> = {
  hackathons: {
    label: 'HACKATHONS',
    textClass: 'text-primary',
    badgeClass: 'text-lime-highlight',
    corner: 'primary',
    traceHex: '#00E599',
  },
  competitions: {
    label: 'CODING COMPETITIONS',
    textClass: 'text-cyan-rim',
    badgeClass: 'text-cyan-rim',
    corner: 'cyan',
    traceHex: '#22D3EE',
  },
  recognitions: {
    label: 'STUDENT RECOGNITIONS',
    textClass: 'text-primary',
    badgeClass: 'text-lime-highlight',
    corner: 'lime',
    traceHex: '#B5FF4D',
  },
  certificates: {
    label: 'AWARDS & CERTIFICATES',
    textClass: 'text-cyan-rim',
    badgeClass: 'text-cyan-rim',
    corner: 'cyan',
    traceHex: '#22D3EE',
  },
};

function ArchiveEditorialCard({
  item,
  index,
  forceRevealed,
  onSelectAchievement,
}: {
  item: AchievementItem;
  index: number;
  forceRevealed: boolean;
  onSelectAchievement: (item: AchievementItem) => void;
}) {
  const style = categoryAccent[item.category];
  const revealId = `achievements-page-archive-card-${item.id}`;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      triggerLineRatio: ACHIEVEMENTS_PAGE_TIMING.exhibitionTriggerLineRatio,
    });
  const effectivePhase: RevealPhase = forceRevealed ? 'revealed' : phase;
  const styleVars = {
    '--ach-delay-desktop': `${(index % 2) * ACHIEVEMENTS_PAGE_TIMING.cardStaggerDesktopMs}ms`,
    '--ach-delay-mobile': '0ms',
    '--ach-trace-color': style.traceHex,
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={effectivePhase}
      data-reveal-group={revealId}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className="e3-ach-card relative bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden flex flex-col justify-between"
    >
      {effectivePhase === 'revealing' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px z-10 overflow-hidden"
        >
          <div className="e3-ach-trace w-full h-full" />
        </div>
      ) : null}

      <MediaFrame
        src={item.imageSrc}
        alt={item.title}
        aspect="video"
        placeholderLabel={
          item.category === 'competitions'
            ? 'CERTIFICATE SLOT'
            : 'ACHIEVEMENT PHOTOGRAPH SLOT'
        }
        placeholderKind={item.category === 'competitions' ? 'image' : 'camera'}
        cornerAccent={style.corner}
        choreographed
        className="border-b border-outline"
      />
      <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md grow">
        <div className="flex flex-col gap-gutter-xs">
          <div className="e3-ach-meta flex items-center justify-between gap-gutter-sm">
            <span
              className={cn(
                'font-mono text-mono-xs uppercase',
                style.textClass
              )}
            >
              {style.label}
            </span>
            <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums uppercase">
              {item.year ?? 'YEAR PENDING'}
            </span>
          </div>
          <h3 className="e3-ach-title font-display text-title-md text-on-surface">
            {item.title}
          </h3>
          <p
            className={cn(
              'e3-ach-meta font-mono text-mono-xs uppercase',
              style.badgeClass
            )}
          >
            {item.award}
          </p>
          <p className="e3-ach-body font-body text-body-md text-on-surface-variant text-pretty">
            {item.summary}
          </p>
        </div>

        <div
          onAnimationEnd={
            effectivePhase === 'revealing' ? () => onRevealComplete() : undefined
          }
          className="e3-ach-foot pt-gutter-sm border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm"
        >
          <span className="font-mono text-mono-xs text-on-surface-variant">
            {item.credits}
          </span>
          <button
            type="button"
            onClick={() => onSelectAchievement(item)}
            className="inline-flex items-center font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm min-h-[44px] sm:min-h-[36px] py-2 sm:py-1"
          >
            View Details →
          </button>
        </div>
      </div>
    </article>
  );
}

function ArchiveLedgerRow({
  item,
  index,
  forceRevealed,
  onSelectAchievement,
}: {
  item: AchievementItem;
  index: number;
  forceRevealed: boolean;
  onSelectAchievement: (item: AchievementItem) => void;
}) {
  const style = categoryAccent[item.category];
  const RowIcon = item.category === 'certificates' ? BadgeCheck : Award;
  const revealId = `achievements-page-archive-row-${item.id}`;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      triggerLineRatio: ACHIEVEMENTS_PAGE_TIMING.exhibitionTriggerLineRatio,
    });
  const effectivePhase: RevealPhase = forceRevealed ? 'revealed' : phase;
  const styleVars = {
    '--ach-delay-desktop': `${index * ACHIEVEMENTS_PAGE_TIMING.ledgerRowStaggerDesktopMs}ms`,
    '--ach-delay-mobile': '0ms',
    '--ach-trace-color': style.traceHex,
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={effectivePhase}
      data-reveal-group={revealId}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className="e3-ach-row relative grid grid-cols-1 lg:grid-cols-12 items-start lg:items-center gap-gutter-md lg:gap-gutter-lg p-gutter-lg"
    >
      {effectivePhase === 'revealing' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
        >
          <div className="e3-ach-trace w-full h-full" />
        </div>
      ) : null}

      <div className="e3-ach-thumb lg:col-span-2 w-full aspect-video bg-surface-container border border-outline rounded-sm flex items-center justify-center overflow-hidden">
        {item.imageSrc ? (
          <img
            src={item.imageSrc}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <RowIcon
            className="w-6 h-6 text-on-surface-variant"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="lg:col-span-4 flex flex-col gap-gutter-xs">
        <span
          className={cn(
            'e3-ach-meta font-mono text-mono-xs uppercase',
            style.textClass
          )}
        >
          {style.label}
        </span>
        <h3 className="e3-ach-title font-display text-title-md text-on-surface">
          {item.title}
        </h3>
      </div>

      <div className="e3-ach-body lg:col-span-3 flex flex-col gap-gutter-xs">
        <span
          className={cn(
            'font-mono text-mono-xs uppercase',
            style.badgeClass
          )}
        >
          {item.award}
        </span>
        <span className="font-body text-body-md text-on-surface-variant">
          {item.credits}
        </span>
      </div>

      <div className="e3-ach-meta lg:col-span-1">
        <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums uppercase">
          {item.year ?? 'TBD'}
        </span>
      </div>

      <div
        onAnimationEnd={
          effectivePhase === 'revealing' ? () => onRevealComplete() : undefined
        }
        className="e3-ach-foot lg:col-span-2 lg:text-right"
      >
        <button
          type="button"
          onClick={() => onSelectAchievement(item)}
          className="px-4 py-2 min-h-[44px] sm:min-h-[40px] bg-surface-container border border-outline-strong text-on-surface font-label text-label-md rounded-sm e7-press hover:border-primary hover:text-primary transition-[border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          View Details
        </button>
      </div>
    </article>
  );
}

export function RecognitionArchiveSection({
  onSelectAchievement,
}: AchievementsContentProps) {
  const [activeCategory, setActiveCategory] = useState<
    'all' | AchievementCategory
  >('all');
  const [hasFiltered, setHasFiltered] = useState(false);

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: headerFocus,
    onRevealComplete: headerDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'achievements-page-archive-header',
    triggerLineRatio: 0.85,
  });

  const handleCategoryChange = (nextCategory: 'all' | AchievementCategory) => {
    setHasFiltered(true);
    setActiveCategory(nextCategory);
  };

  const filtered = filterAchievements(archiveAchievements, activeCategory);
  const editorialCards = filtered.filter((item) => item.featured);
  const ledgerRows = filtered.filter((item) => !item.featured);

  return (
    <section
      aria-labelledby="archive-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="achievements-page-archive-header"
        onFocusCapture={headerFocus}
      >
        <SectionHeader
          eyebrow="02 // RECOGNITION ARCHIVE"
          title="Excellence takes many forms."
          headingId="archive-heading"
          rightLabel="FILTER BY RECOGNITION TYPE"
          choreographed
          signalTrace
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => headerDone() : undefined
          }
        />
      </div>

      <FilterBar
        label="Achievement Categories"
        options={achievementFilterOptions}
        activeId={activeCategory}
        onSelect={handleCategoryChange}
      />

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {hasFiltered
          ? `Showing ${filtered.length} ${filtered.length === 1 ? 'achievement record' : 'achievement records'}`
          : ''}
      </div>

      {filtered.length === 0 ? (
        <EmptyStatePanel
          eyebrow="RECOGNITION ARCHIVE // NO MATCHES"
          message="No recognition records match the active category filter."
          icon={<Trophy className="w-6 h-6" aria-hidden="true" />}
          onReset={() => handleCategoryChange('all')}
        />
      ) : (
        <div className="flex flex-col gap-gutter-lg">
          {editorialCards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {editorialCards.map((item, idx) => (
                <ArchiveEditorialCard
                  key={item.id}
                  item={item}
                  index={idx}
                  forceRevealed={hasFiltered}
                  onSelectAchievement={onSelectAchievement}
                />
              ))}
            </div>
          ) : null}

          {ledgerRows.length > 0 ? (
            <div className="bg-surface-container-low border border-outline rounded-sm divide-y divide-outline">
              {ledgerRows.map((item, idx) => (
                <ArchiveLedgerRow
                  key={item.id}
                  item={item}
                  index={idx}
                  forceRevealed={hasFiltered}
                  onSelectAchievement={onSelectAchievement}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

export function LegacyTimelineSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: headerFocus,
    onRevealComplete: headerDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'achievements-page-legacy-header',
    triggerLineRatio: 0.85,
  });

  return (
    <section
      aria-labelledby="legacy-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="achievements-page-legacy-header"
        onFocusCapture={headerFocus}
      >
        <SectionHeader
          eyebrow="03 // THE LEGACY"
          title="Progress is written one milestone at a time."
          headingId="legacy-heading"
          rightLabel="CHRONOLOGICAL LEGACY"
          choreographed
          signalTrace
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => headerDone() : undefined
          }
        />
      </div>

      <ChronologicalTimeline
        milestones={achievementLegacyMilestones}
        choreographed
        timelineIdPrefix="achievements-milestone"
      />

      <PageClosingBanner
        eyebrow="THE NEXT CHAPTER"
        title="The next milestone could be yours."
        description="Challenge yourself. Build something extraordinary. Become part of what comes next."
        secondaryCta={{ label: "Join Coder's Hub", to: '/join' }}
        primaryCta={{ label: 'Explore Events', to: '/events' }}
        choreographed
        bannerId="achievements-page-closing-banner"
      />
    </section>
  );
}

export function AchievementsExperience() {
  const [selectedAchievement, setSelectedAchievement] =
    useState<AchievementItem | null>(null);

  return (
    <>
      <AchievementsHeroSection />
      <HallOfFameSection onSelectAchievement={setSelectedAchievement} />
      <RecognitionArchiveSection onSelectAchievement={setSelectedAchievement} />
      <LegacyTimelineSection />
      <AchievementDetailModal
        achievement={selectedAchievement}
        onClose={() => setSelectedAchievement(null)}
      />
    </>
  );
}
