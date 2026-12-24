import type { CSSProperties } from 'react';
import { Layers, Network, Terminal, Zap } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { clubTracks } from '@/data/home';
import { DISCIPLINES_SECTION_TIMING } from '@/motion/scrollReveal';
import { usePointerSpotlight } from '@/motion/usePointerSpotlight';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { ClubTrack } from '@/types/content';
import { cn } from '@/utils/cn';

const trackIcons: Record<ClubTrack['icon'], typeof Zap> = {
  zap: Zap,
  terminal: Terminal,
  layers: Layers,
  network: Network,
};

const trackAccentText: Record<ClubTrack['accent'], string> = {
  primary: 'text-primary',
  cyan: 'text-cyan-rim',
  lime: 'text-lime-highlight',
};

const trackAccentHex: Record<ClubTrack['accent'], string> = {
  primary: '#00E599',
  cyan: '#22D3EE',
  lime: '#B5FF4D',
};

const trackSpotRgba: Record<ClubTrack['accent'], string> = {
  primary: 'rgba(0, 229, 153, 0.085)',
  cyan: 'rgba(34, 211, 238, 0.085)',
  lime: 'rgba(181, 255, 77, 0.07)',
};

const PARENT_HASH_TARGETS = ['disciplines'] as const;

interface DisciplineCardProps {
  track: ClubTrack;
  idx: number;
  onPointerMove: React.PointerEventHandler<HTMLElement>;
  onPointerLeave: React.PointerEventHandler<HTMLElement>;
}

function DisciplineCard({
  track,
  idx,
  onPointerMove,
  onPointerLeave,
}: DisciplineCardProps) {
  const Icon = trackIcons[track.icon];
  const isWide = track.span === 'wide';
  const accentText = trackAccentText[track.accent];
  const desktopDelayMs =
    DISCIPLINES_SECTION_TIMING.cardRowDelaysDesktopMs[idx] ?? 0;

  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: `discipline-${track.id}`,
      hashTargets: PARENT_HASH_TARGETS,
      triggerLineRatio: DISCIPLINES_SECTION_TIMING.cardTriggerLineRatio,
    });

  const cardStyle = {
    '--card-delay-desktop': `${desktopDelayMs}ms`,
    '--card-delay-mobile': '0ms',
    '--card-accent-color': trackAccentHex[track.accent],
    '--spot-color': trackSpotRgba[track.accent],
    '--card-bracket-offset': `${DISCIPLINES_SECTION_TIMING.bracketOffsetMs}ms`,
    '--card-bracket-duration': `${DISCIPLINES_SECTION_TIMING.bracketDurationMs}ms`,
    '--card-bar-offset': `${DISCIPLINES_SECTION_TIMING.barOffsetMs}ms`,
    '--card-bar-duration': `${DISCIPLINES_SECTION_TIMING.barDurationMs}ms`,
    '--card-icon-offset': `${DISCIPLINES_SECTION_TIMING.iconOffsetMs}ms`,
    '--card-icon-duration': `${DISCIPLINES_SECTION_TIMING.iconDurationMs}ms`,
  } as CSSProperties;

  return (
    <article
      ref={ref}
      tabIndex={0}
      data-reveal={phase}
      data-reveal-group={`discipline-${track.id}`}
      data-card-index={idx}
      data-card-span={track.span}
      style={cardStyle}
      onFocusCapture={onFocusCapture}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onAnimationEnd={
        phase === 'revealing'
          ? (event) => {
              if (
                event.target === event.currentTarget &&
                (event.animationName === 'e3-card-wide-enter' ||
                  event.animationName === 'e3-card-narrow-enter' ||
                  event.animationName === 'e3-card-left-desktop' ||
                  event.animationName === 'e3-card-right-desktop')
              ) {
                onRevealComplete();
              }
            }
          : undefined
      }
      className={cn(
        'e3-disc-card group relative rounded-sm p-gutter-lg lg:p-gutter-xl flex flex-col justify-between min-h-60 lg:min-h-64 overflow-hidden transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        isWide
          ? 'lg:col-span-7 bg-surface-container-low border border-outline-strong hover:border-primary'
          : 'lg:col-span-5 bg-surface-container border border-outline hover:border-outline-strong'
      )}
    >
      {/* Localized Fine-Pointer Material Response (Desktop only; inert on touch) */}
      <div
        aria-hidden="true"
        className="e3-disc-spotlight pointer-events-none absolute inset-0"
      />

      {/* Architectural Corner Frame Accents */}
      {idx === 0 ? (
        <>
          <div
            aria-hidden="true"
            className="e3-card-bracket absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary origin-top-right"
          />
          <div
            aria-hidden="true"
            className="e3-card-bracket absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-outline-strong origin-bottom-left"
          />
        </>
      ) : idx === 3 ? (
        <div
          aria-hidden="true"
          className="e3-card-bracket absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-primary origin-bottom-right"
        />
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            'e3-card-bar absolute top-0 left-0 w-10 h-0.5 origin-left',
            track.accent === 'cyan' ? 'bg-cyan-rim' : 'bg-lime-highlight'
          )}
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-gutter-md">
        <div
          className={cn(
            'e3-card-icon-box w-12 h-12 flex items-center justify-center rounded-sm border transition-colors duration-state-change',
            isWide
              ? 'bg-surface-container border-outline-strong group-hover:border-primary'
              : 'bg-surface-container-low border-outline group-hover:border-outline-strong',
            accentText
          )}
        >
          <Icon className="e3-card-icon w-5 h-5" aria-hidden="true" />
        </div>

        <span
          className={cn(
            'font-mono text-mono-xs uppercase text-right',
            accentText
          )}
        >
          {track.eyebrow}
        </span>
      </div>

      <div
        className={cn(
          'relative z-10 mt-gutter-xl flex flex-col gap-gutter-sm',
          isWide && 'max-w-xl'
        )}
      >
        <h3
          className={cn(
            'text-on-surface',
            isWide ? 'type-headline-fluid' : 'font-display text-title-md'
          )}
        >
          {track.title}
        </h3>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {track.description}
        </p>
      </div>
    </article>
  );
}

export function WhatWeDoSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocusCapture,
    onRevealComplete: onHeaderRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'disciplines-header',
    hashTargets: PARENT_HASH_TARGETS,
    triggerLineRatio: DISCIPLINES_SECTION_TIMING.headerTriggerLineRatio,
  });
  const { handlePointerMove, handlePointerLeave } = usePointerSpotlight();

  return (
    <section
      id="disciplines"
      aria-labelledby="what-we-do-heading"
      data-section-motion="disciplines"
      className="relative flex flex-col gap-gutter-xl"
    >
      {/* Group 02A: Section heading (independently triggered) */}
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="disciplines-header"
        onFocusCapture={onHeaderFocusCapture}
      >
        <SectionHeader
          eyebrow="02 // DISCIPLINES & WHAT WE DO"
          title="Inside the Hub."
          headingId="what-we-do-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing'
              ? () => onHeaderRevealComplete()
              : undefined
          }
          rightSlot={
            <p className="font-mono text-mono-xs text-on-surface-variant uppercase md:text-right">
              FOUR CORE ENGINEERING TRACKS
            </p>
          }
        />
      </div>

      {/* Group 02B: Per-card triggered asymmetric 12-column bento grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {clubTracks.map((track, idx) => (
          <DisciplineCard
            key={track.id}
            track={track}
            idx={idx}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          />
        ))}
      </div>
    </section>
  );
}
