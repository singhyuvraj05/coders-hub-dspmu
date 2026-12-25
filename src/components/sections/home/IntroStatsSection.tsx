import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Calendar, Code2, History, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LinkButton } from '@/components/ui/Button';
import { InterruptedRule } from '@/components/ui/InterruptedRule';
import { StatCounter } from '@/components/ui/StatCounter';
import { homeIntroContent } from '@/data/home';
import { clubRepositoryUrl, siteConfig } from '@/data/siteConfig';
import {
  formatVerifiedStatValue,
  INTRO_LEDGER_TIMING,
  INTRO_SECTION_TIMING,
} from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import { cn } from '@/utils/cn';

interface StatCellConfig {
  id: string;
  label: string;
  value: string;
  sublabel: ReactNode;
  accentClass: string;
  sparkHex: string;
  icon: typeof Users;
}

const PARENT_HASH_TARGETS = ['club-introduction'] as const;

export function IntroStatsSection() {
  const { stats } = siteConfig;

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocusCapture,
    onRevealComplete: onHeaderRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'intro-header',
    hashTargets: PARENT_HASH_TARGETS,
    triggerLineRatio: INTRO_SECTION_TIMING.triggerLineRatio,
  });

  const {
    ref: ledgerRef,
    phase: ledgerPhase,
    onFocusCapture: onLedgerFocusCapture,
    onRevealComplete: onLedgerRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'intro-ledger',
    hashTargets: PARENT_HASH_TARGETS,
    triggerLineRatio: INTRO_LEDGER_TIMING.triggerLineRatio,
  });

  const ledgerStyle = {
    '--ledger-signal-delay': `${INTRO_LEDGER_TIMING.borderSignalDelayMs}ms`,
    '--ledger-signal-duration': `${INTRO_LEDGER_TIMING.borderSignalDurationMs}ms`,
    '--ledger-bar-offset': `${INTRO_LEDGER_TIMING.barOffsetMs}ms`,
    '--ledger-bar-duration': `${INTRO_LEDGER_TIMING.barDurationMs}ms`,
    '--ledger-head-offset': `${INTRO_LEDGER_TIMING.headOffsetMs}ms`,
    '--ledger-head-duration': `${INTRO_LEDGER_TIMING.headDurationMs}ms`,
    '--ledger-icon-offset': `${INTRO_LEDGER_TIMING.iconSparkOffsetMs}ms`,
    '--ledger-icon-duration': `${INTRO_LEDGER_TIMING.iconSparkDurationMs}ms`,
    '--ledger-value-offset': `${INTRO_LEDGER_TIMING.valueOffsetMs}ms`,
    '--ledger-value-duration': `${INTRO_LEDGER_TIMING.valueDurationMs}ms`,
  } as CSSProperties;

  const statCells: StatCellConfig[] = [
    {
      id: 'members',
      label: 'ACTIVE MEMBERS',
      value: formatVerifiedStatValue(stats.activeMembers),
      sublabel: (
        <Link to="/team" className="text-primary hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-primary">
          Meet the team <span aria-hidden="true">→</span>
        </Link>
      ),
      accentClass: 'bg-primary',
      sparkHex: '#00E599',
      icon: Users,
    },
    {
      id: 'events',
      label: 'EVENTS HOSTED',
      value: formatVerifiedStatValue(stats.eventsHosted),
      sublabel: (
        <Link to="/events" className="text-cyan-rim hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-primary">
          View events <span aria-hidden="true">→</span>
        </Link>
      ),
      accentClass: 'bg-cyan-rim',
      sparkHex: '#22D3EE',
      icon: Calendar,
    },
    {
      id: 'projects',
      label: 'SHIPPED PROJECTS',
      value: formatVerifiedStatValue(stats.shippedProjects),
      sublabel: (
        <a
          href={clubRepositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center text-lime-highlight hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-primary"
        >
          Club GitHub<span aria-hidden="true">&nbsp;↗</span>
        </a>
      ),
      accentClass: 'bg-lime-highlight',
      sparkHex: '#B5FF4D',
      icon: Code2,
    },
    {
      id: 'established',
      label: 'ESTABLISHED',
      value: formatVerifiedStatValue(stats.establishedYear),
      sublabel: siteConfig.city,
      accentClass: 'bg-primary',
      sparkHex: '#00E599',
      icon: History,
    },
  ];

  return (
    <section
      id="club-introduction"
      aria-labelledby="intro-heading"
      data-section-motion="intro"
      className="relative scroll-mt-6 pt-gutter-lg flex flex-col gap-16 lg:gap-20"
    >
      {/* Group 01A: Editorial heading & narrative (independently triggered) */}
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="intro-header"
        onFocusCapture={onHeaderFocusCapture}
      >
        <InterruptedRule
          className="mb-gutter-xl"
          animateSignal={headerPhase === 'revealing'}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left 7 Columns: Eyebrow + Frame-Breaking Editorial Heading */}
          <div className="lg:col-span-7 relative pl-6 lg:pl-10">
            <div
              aria-hidden="true"
              className="e3-rail-y absolute top-0 left-0 w-px h-8 lg:h-10 bg-outline-strong"
            />
            <div
              aria-hidden="true"
              className="e3-rail-y absolute top-8 lg:top-10 left-0 w-px h-2 bg-primary"
            />
            <div
              aria-hidden="true"
              className="e3-rail-y absolute bottom-0 left-0 w-px h-10 lg:h-14 bg-outline"
            />

            <div className="e3-eyebrow mb-gutter-md flex items-center gap-gutter-sm">
              <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
              <p className="font-mono text-mono-xs sm:text-mono-sm text-primary uppercase">
                {homeIntroContent.eyebrow}
              </p>
            </div>

            <h2
              id="intro-heading"
              className="-ml-6 lg:-ml-10 type-section-display text-on-surface tracking-tight text-balance"
            >
              {/* Safe bottom padding prevents clipping descenders (g, p, y) & punctuation */}
              <span className="block overflow-hidden pb-1.5 -mb-1.5">
                <span className="e3-line e3-line-1 block">
                  {homeIntroContent.headlineTop}
                </span>
              </span>
              <span className="block overflow-hidden pb-2 -mb-2">
                <span className="e3-line e3-line-2 block text-primary">
                  {homeIntroContent.headlineAccent}
                </span>
              </span>
            </h2>
          </div>

          {/* Right 5 Columns: Description + University Identity + About Us Link */}
          <div className="lg:col-span-5 lg:pt-gutter-xl flex flex-col gap-gutter-lg">
            <p className="e3-narrative font-body text-body-md lg:text-body-lg text-on-surface-variant text-pretty max-w-prose">
              {homeIntroContent.description}
            </p>

            <div
              className="e3-institution pt-gutter-md border-t border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
              onAnimationEnd={
                headerPhase === 'revealing'
                  ? (event) => {
                      if (
                        event.animationName === 'e3-narrative-enter' ||
                        event.animationName === 'e3-narrative-enter-desktop'
                      ) {
                        onHeaderRevealComplete();
                      }
                    }
                  : undefined
              }
            >
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                  {homeIntroContent.institutionLabel}
                </span>
                <span className="font-body text-body-md text-on-surface">
                  {siteConfig.institution}
                </span>
              </div>

              <LinkButton
                to={homeIntroContent.ctaTo}
                variant="secondary"
                size="md"
                className="px-5 py-2.5 shrink-0 w-fit"
              >
                <span>{homeIntroContent.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </div>
      </div>

      {/* Group 01B: Decoupled Statistics Ledger (650–850ms desktop sequence from own entry) */}
      <div
        ref={ledgerRef}
        role="region"
        aria-label="Club Statistics Ledger"
        data-reveal={ledgerPhase}
        data-reveal-group="intro-ledger"
        style={ledgerStyle}
        onFocusCapture={onLedgerFocusCapture}
        className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-outline border border-outline rounded-sm overflow-hidden"
      >
        {ledgerPhase === 'revealing' ? (
          <div
            aria-hidden="true"
            className="e3-ledger-signal pointer-events-none absolute top-0 inset-x-0 z-10 h-px"
          />
        ) : null}

        {statCells.map((cell, idx) => {
          const Icon = cell.icon;
          const desktopDelayMs =
            INTRO_LEDGER_TIMING.cellStartMs +
            idx * INTRO_LEDGER_TIMING.cellStaggerDesktopMs;
          const mobileDelayMs =
            INTRO_LEDGER_TIMING.cellStartMs +
            idx * INTRO_LEDGER_TIMING.cellStaggerMobileMs;
          const cellStyle = {
            '--cell-delay-desktop': `${desktopDelayMs}ms`,
            '--cell-delay-mobile': `${mobileDelayMs}ms`,
            '--cell-spark-color': cell.sparkHex,
          } as CSSProperties;

          return (
            <div
              key={cell.id}
              style={cellStyle}
              className="e3-stat-cell relative bg-surface-container-low p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div
                aria-hidden="true"
                className={cn(
                  'e3-stat-bar absolute top-0 left-0 w-6 h-0.5 origin-left',
                  cell.accentClass
                )}
              />
              <div className="flex flex-col justify-between gap-gutter-md h-full">
                <div className="e3-stat-head flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                    {cell.label}
                  </span>
                  <Icon
                    className="e3-stat-icon w-4 h-4 text-on-surface-variant shrink-0"
                    aria-hidden="true"
                    onAnimationEnd={
                      ledgerPhase === 'revealing' &&
                      idx === statCells.length - 1
                        ? (event) => {
                            if (event.animationName === 'e3-stat-icon-spark') {
                              onLedgerRevealComplete();
                            }
                          }
                        : undefined
                    }
                  />
                </div>
                <div className="e3-stat-value flex flex-col gap-gutter-md">
                  <p className="type-headline-fluid text-on-surface tabular-nums">
                    <StatCounter
                      id={cell.id}
                      value={cell.value}
                      ready={ledgerPhase !== 'pending'}
                    />
                  </p>
                  <span className="font-mono text-mono-xs text-on-surface-variant">
                    {cell.sublabel}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
