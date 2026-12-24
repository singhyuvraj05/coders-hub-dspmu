import type { CSSProperties } from 'react';
import { ArrowUpRight, Award, BadgeCheck, Trophy } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { homeAchievementSlots } from '@/data/achievements';
import { ACHIEVEMENTS_SECTION_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { AchievementCategory, AchievementItem } from '@/types/content';
import { cn } from '@/utils/cn';

const categoryMeta: Record<
  AchievementCategory,
  {
    label: string;
    icon: typeof Trophy;
    textClass: string;
    dotClass: string;
    accentHex: string;
  }
> = {
  hackathons: {
    label: 'HACKATHON',
    icon: Trophy,
    textClass: 'text-primary',
    dotClass: 'bg-primary',
    accentHex: '#00E599',
  },
  competitions: {
    label: 'COMPETITION',
    icon: Award,
    textClass: 'text-cyan-rim',
    dotClass: 'bg-cyan-rim',
    accentHex: '#22D3EE',
  },
  recognitions: {
    label: 'RECOGNITION',
    icon: BadgeCheck,
    textClass: 'text-lime-highlight',
    dotClass: 'bg-lime-highlight',
    accentHex: '#B5FF4D',
  },
  certificates: {
    label: 'CERTIFICATE',
    icon: BadgeCheck,
    textClass: 'text-primary',
    dotClass: 'bg-primary',
    accentHex: '#00E599',
  },
};

interface MilestoneRowProps {
  item: AchievementItem;
  idx: number;
}

function MilestoneRow({ item, idx }: MilestoneRowProps) {
  const meta = categoryMeta[item.category];
  const Icon = meta.icon;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: `milestone-${item.id}`,
      triggerLineRatio: ACHIEVEMENTS_SECTION_TIMING.rowTriggerLineRatio,
    });

  const rowStyle = {
    '--ms-delay-desktop': `${idx * ACHIEVEMENTS_SECTION_TIMING.rowStaggerDesktopMs}ms`,
    '--ms-delay-mobile': '0ms',
    '--ms-accent-color': meta.accentHex,
    '--ms-trace-duration': `${ACHIEVEMENTS_SECTION_TIMING.traceDurationMs}ms`,
    '--ms-year-offset': `${ACHIEVEMENTS_SECTION_TIMING.yearOffsetMs}ms`,
    '--ms-cat-offset': `${ACHIEVEMENTS_SECTION_TIMING.categoryOffsetMs}ms`,
    '--ms-title-offset': `${ACHIEVEMENTS_SECTION_TIMING.titleOffsetMs}ms`,
    '--ms-award-offset': `${ACHIEVEMENTS_SECTION_TIMING.awardOffsetMs}ms`,
    '--ms-award-duration': `${ACHIEVEMENTS_SECTION_TIMING.awardDurationMs}ms`,
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={phase}
      data-reveal-group={`milestone-${idx}`}
      style={rowStyle}
      onFocusCapture={onFocusCapture}
      className="e3-ms-row relative bg-surface-container-low grid grid-cols-1 lg:grid-cols-12 items-start lg:items-center gap-gutter-sm lg:gap-gutter-lg px-gutter-lg lg:px-gutter-xl py-gutter-lg overflow-hidden"
    >
      {/* Transient top hairline pulse strictly while revealing; row surface stays opaque */}
      {phase === 'revealing' ? (
        <div
          aria-hidden="true"
          className="e3-ms-trace pointer-events-none absolute top-0 inset-x-0 h-px"
        />
      ) : null}

      <div className="e3-ms-year lg:col-span-2 flex items-center gap-gutter-sm">
        <span aria-hidden="true" className={cn('w-1.5 h-1.5', meta.dotClass)} />
        <span
          className={cn(
            'font-mono text-mono-sm tabular-nums',
            meta.textClass
          )}
        >
          {item.year ?? 'YEAR TBD'}
        </span>
      </div>

      <div className="e3-ms-cat lg:col-span-2 flex items-center gap-gutter-sm text-on-surface-variant">
        <Icon
          className={cn('e3-ms-icon w-5 h-5 shrink-0', meta.textClass)}
          aria-hidden="true"
        />
        <span className="font-mono text-mono-xs uppercase">
          {meta.label}
        </span>
      </div>

      <div className="e3-ms-title lg:col-span-5">
        <h3 className="font-display text-title-md text-on-surface">
          {item.title}
        </h3>
      </div>

      <div
        className="e3-ms-award lg:col-span-3 lg:text-right"
        onAnimationEnd={
          phase === 'revealing'
            ? () => onRevealComplete()
            : undefined
        }
      >
        <span className="font-body text-body-md text-on-surface-variant">
          {item.award}
        </span>
      </div>
    </article>
  );
}

export function AchievementsLedgerSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocusCapture,
    onRevealComplete: onHeaderRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'achievements-header',
    triggerLineRatio: ACHIEVEMENTS_SECTION_TIMING.headerTriggerLineRatio,
  });

  return (
    <section
      aria-labelledby="achievements-heading"
      data-section-motion="achievements"
      className="relative flex flex-col gap-gutter-xl pb-gutter-lg"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="achievements-header"
        onFocusCapture={onHeaderFocusCapture}
      >
        <SectionHeader
          eyebrow="07 // MILESTONES"
          title="Milestones that matter."
          headingId="achievements-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing'
              ? () => onHeaderRevealComplete()
              : undefined
          }
          rightSlot={
            <LinkButton
              to="/achievements"
              variant="secondary"
              size="md"
              className="px-5 py-2.5"
            >
              <span>View All Achievements</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          }
        />
      </div>

      {/* Chronological Achievement Ledger (opaque rows, ordered progression) */}
      <div className="grid grid-cols-1 gap-px bg-outline border border-outline rounded-sm overflow-hidden">
        {homeAchievementSlots.map((item, idx) => (
          <MilestoneRow key={item.id} item={item} idx={idx} />
        ))}
      </div>
    </section>
  );
}
