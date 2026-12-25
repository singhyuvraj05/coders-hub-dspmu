import type { CSSProperties } from 'react';
import { ChronologicalTimeline } from '@/components/ui/ChronologicalTimeline';
import { InnerHero } from '@/components/ui/InnerHero';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { PageClosingBanner } from '@/components/ui/PageClosingBanner';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CommunityGraphSvg } from '@/components/visualizations/CommunityGraphSvg';
import {
  aboutHeroContent,
  aboutPurposeContent,
  aboutValuesContent,
  clubJourneyMilestones,
} from '@/data/about';
import { siteConfig } from '@/data/siteConfig';
import { ABOUT_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { ClubValue } from '@/types/content';
import { cn } from '@/utils/cn';

const valueAccentText: Record<ClubValue['accent'], string> = {
  primary: 'text-primary',
  cyan: 'text-cyan-rim',
  lime: 'text-lime-highlight',
};

export function AboutHeroSection() {
  const {
    ref: mediaRef,
    phase: mediaPhase,
    onRevealComplete: onMediaComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'about-hero-media',
    triggerLineRatio: 0.88,
  });

  return (
    <InnerHero
      headingId="about-hero-heading"
      eyebrow={aboutHeroContent.eyebrow}
      titleTop={aboutHeroContent.titleTop}
      titleAccent={aboutHeroContent.titleAccent}
      description={aboutHeroContent.description}
      leftCols={6}
      showSpatialFloor={false}
      choreographed
      heroMotionId="about-hero"
      backdropSlot={
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 right-6 lg:right-24 opacity-25"
        >
          <svg viewBox="0 0 460 500" fill="none" className="w-72 lg:w-96 h-auto">
            <path
              d="M50 86 C145 36, 315 36, 410 86 L410 130"
              stroke="#00E599"
              strokeWidth="1.25"
            />
            <path d="M50 86 L50 130" stroke="#00E599" strokeWidth="1.25" />
            <path
              d="M50 220 L50 325 C50 405, 155 452, 230 478 C305 452, 410 405, 410 325 L410 220"
              stroke="#324B40"
              strokeWidth="1.25"
            />
            <path
              d="M76 102 C160 58, 300 58, 384 102 L384 140"
              stroke="#22D3EE"
              strokeWidth="0.9"
              strokeDasharray="5 5"
            />
            <path
              d="M76 232 L76 318 C76 385, 165 426, 230 448 C295 426, 384 385, 384 318 L384 232"
              stroke="#22332C"
              strokeWidth="1"
            />
            <ellipse
              cx="230"
              cy="260"
              rx="210"
              ry="62"
              transform="rotate(-18 230 260)"
              stroke="#00E599"
              strokeWidth="0.75"
              strokeOpacity="0.55"
            />
            <ellipse
              cx="230"
              cy="260"
              rx="180"
              ry="48"
              transform="rotate(14 230 260)"
              stroke="#22D3EE"
              strokeWidth="0.75"
              strokeOpacity="0.4"
            />
          </svg>
        </div>
      }
      leftFooterSlot={
        <div className="flex items-center gap-gutter-md">
          <span aria-hidden="true" className="w-6 h-px bg-primary shrink-0" />
          <p className="font-mono text-mono-xs sm:text-mono-sm text-on-surface">
            {siteConfig.institution}
          </p>
        </div>
      }
      rightSlot={
        <figure
          ref={mediaRef}
          data-reveal={mediaPhase}
          data-reveal-group="about-hero-media"
          style={
            {
              '--gal-aperture-offset': '140ms',
              '--gal-aperture-duration': '520ms',
              '--gal-seam-color': 'rgba(0, 229, 153, 0.45)',
            } as CSSProperties
          }
          className="e3-about-hero-frame relative w-full bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden"
        >
          <MediaFrame
            src={aboutHeroContent.communityImageSrc}
            alt={aboutHeroContent.communityImageAlt}
            objectPosition="80% center"
            aspect="4/3"
            placeholderLabel="CLUB COMMUNITY PHOTOGRAPH SLOT"
            placeholderSublabel="4:3 Editorial Group Frame · Campus Builders"
            placeholderKind="camera"
            cornerAccent="primary"
            allCorners
            choreographed
            overlaySlot={
              mediaPhase === 'revealing' ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                >
                  <div className="e3-gal-shutter e3-gal-shutter-top absolute inset-x-0 top-0 h-1/2" />
                  <div className="e3-gal-shutter e3-gal-shutter-bottom absolute inset-x-0 bottom-0 h-1/2" />
                </div>
              ) : null
            }
          />
          <figcaption
            onAnimationEnd={
              mediaPhase === 'revealing' ? () => onMediaComplete() : undefined
            }
            className="e3-about-hero-caption px-gutter-lg py-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm"
          >
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              {aboutHeroContent.mediaCaptionLeft}
            </span>
            <span className="font-mono text-mono-xs text-primary uppercase">
              {aboutHeroContent.mediaCaptionRight}
            </span>
          </figcaption>
        </figure>
      }
    />
  );
}

export function MissionVisionSection() {
  const { mission, vision } = aboutPurposeContent;

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'about-purpose-header',
    triggerLineRatio: 0.85,
  });

  const {
    ref: missionRef,
    phase: missionPhase,
    onFocusCapture: onMissionFocus,
    onRevealComplete: onMissionComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'about-mission',
    triggerLineRatio: 0.84,
  });

  const {
    ref: visionRef,
    phase: visionPhase,
    onFocusCapture: onVisionFocus,
    onRevealComplete: onVisionComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'about-vision',
    triggerLineRatio: 0.84,
  });

  return (
    <section
      aria-labelledby="mission-vision-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="about-purpose-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow={aboutPurposeContent.eyebrow}
          title={aboutPurposeContent.title}
          headingId="mission-vision-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              {aboutPurposeContent.rightLabel}
            </span>
          }
        />
      </div>

      {/* Editorial Composition 1: Mission */}
      <div
        ref={missionRef}
        data-reveal={missionPhase}
        data-reveal-group="about-mission"
        onFocusCapture={onMissionFocus}
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl py-gutter-lg lg:py-gutter-xl border-b border-outline items-start"
      >
        <div className="e3-editorial-label lg:col-span-4 flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span aria-hidden="true" className="w-4 h-0.5 bg-primary" />
            <span className="font-mono text-mono-sm text-primary uppercase">
              {mission.eyebrow}
            </span>
          </div>
          <h3 className="type-headline-fluid text-on-surface">{mission.title}</h3>
          <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
            {mission.sublabel}
          </span>
        </div>

        <div className="relative lg:col-span-8 lg:pl-gutter-lg flex flex-col gap-gutter-sm">
          <div
            aria-hidden="true"
            className="e3-editorial-rule hidden lg:block absolute top-0 bottom-0 left-0 w-px bg-outline-strong origin-top"
          />
          <p
            onAnimationEnd={
              missionPhase === 'revealing' ? () => onMissionComplete() : undefined
            }
            className="e3-editorial-quote type-headline-fluid text-on-surface text-pretty leading-snug"
          >
            {mission.statement}
          </p>
          {mission.isPlaceholder ? (
            <span className="e3-editorial-note font-mono text-mono-xs text-on-surface-variant uppercase">
              Collective mission statement — awaiting official charter publication
            </span>
          ) : null}
        </div>
      </div>

      {/* Editorial Composition 2: Vision (Flipped Asymmetry) */}
      <div
        ref={visionRef}
        data-reveal={visionPhase}
        data-reveal-group="about-vision"
        onFocusCapture={onVisionFocus}
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl py-gutter-lg lg:py-gutter-xl items-start"
      >
        <div className="relative lg:col-span-8 order-2 lg:order-1 lg:pr-gutter-lg flex flex-col gap-gutter-sm">
          <div
            aria-hidden="true"
            className="e3-editorial-rule hidden lg:block absolute top-0 bottom-0 right-0 w-px bg-outline-strong origin-top"
          />
          <p
            onAnimationEnd={
              visionPhase === 'revealing' ? () => onVisionComplete() : undefined
            }
            className="e3-editorial-quote type-headline-fluid text-on-surface-variant text-pretty leading-snug"
          >
            {vision.statement}
          </p>
          {vision.isPlaceholder ? (
            <span className="e3-editorial-note font-mono text-mono-xs text-on-surface-variant uppercase">
              Collective vision statement — awaiting official charter publication
            </span>
          ) : null}
        </div>

        <div className="e3-editorial-label lg:col-span-4 order-1 lg:order-2 flex flex-col lg:items-end lg:text-right gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-cyan-rim uppercase">
              {vision.eyebrow}
            </span>
            <span aria-hidden="true" className="w-4 h-0.5 bg-cyan-rim" />
          </div>
          <h3 className="type-headline-fluid text-on-surface">{vision.title}</h3>
          <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
            {vision.sublabel}
          </span>
        </div>
      </div>
    </section>
  );
}

interface ValueItemProps {
  val: (typeof aboutValuesContent.values)[number];
  idx: number;
}

function ValueStatementItem({ val, idx }: ValueItemProps) {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: `about-value-${val.index}`,
      triggerLineRatio: 0.84,
    });

  return (
    <div
      ref={ref}
      data-reveal={phase}
      data-reveal-group={`about-value-${idx}`}
      onFocusCapture={onFocusCapture}
      style={
        {
          '--val-delay-desktop': `${idx * ABOUT_PAGE_TIMING.valuesStaggerDesktopMs}ms`,
          '--val-delay-mobile': '0ms',
        } as CSSProperties
      }
      className="e3-val-item py-gutter-lg flex items-start gap-gutter-lg"
    >
      <span
        className={cn(
          'e3-val-index font-mono text-mono-sm pt-1 shrink-0',
          valueAccentText[val.accent]
        )}
      >
        {val.index}
      </span>
      <div
        onAnimationEnd={phase === 'revealing' ? () => onRevealComplete() : undefined}
        className="e3-val-body flex flex-col gap-gutter-xs"
      >
        <h3 className="font-display text-title-md text-on-surface">
          {val.title}
        </h3>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {val.description}
        </p>
      </div>
    </div>
  );
}

export function ValuesNetworkSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'about-values-header',
    triggerLineRatio: 0.85,
  });

  const {
    ref: photosRef,
    phase: photosPhase,
    onRevealComplete: onPhotosComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'about-values-photos',
    triggerLineRatio: 0.84,
  });

  return (
    <section
      aria-labelledby="values-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="about-values-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow={aboutValuesContent.eyebrow}
          title={aboutValuesContent.title}
          headingId="values-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left 6 Columns: Four Value Statements */}
        <div className="lg:col-span-6 flex flex-col divide-y divide-outline border-y border-outline">
          {aboutValuesContent.values.map((val, idx) => (
            <ValueStatementItem key={val.index} val={val} idx={idx} />
          ))}
        </div>

        {/* Right 6 Columns: Interconnected Community Network + Supporting Photo Slots */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
          <CommunityGraphSvg />

          <div
            ref={photosRef}
            data-reveal={photosPhase}
            data-reveal-group="about-values-photos"
            onAnimationEnd={
              photosPhase === 'revealing' ? () => onPhotosComplete() : undefined
            }
            className="e3-about-photos grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
          >
            <MediaFrame
              src={aboutHeroContent.activityPhotos[0].src}
              alt={aboutHeroContent.activityPhotos[0].alt}
              aspect="16/10"
              placeholderLabel="COMMUNITY PHOTO 01"
              placeholderKind="camera"
              cornerAccent="primary"
              choreographed
              className="border border-outline rounded-sm"
            />
            <MediaFrame
              src={aboutHeroContent.activityPhotos[1].src}
              alt={aboutHeroContent.activityPhotos[1].alt}
              aspect="16/10"
              placeholderLabel="COMMUNITY PHOTO 02"
              placeholderKind="camera"
              cornerAccent="cyan"
              choreographed
              className="border border-outline rounded-sm"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function JourneyTimelineSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'about-journey-header',
    triggerLineRatio: 0.85,
  });

  return (
    <section
      aria-labelledby="journey-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="about-journey-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow="HISTORY // MILESTONES"
          title="Every great build starts somewhere."
          headingId="journey-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              CHRONOLOGICAL LEDGER
            </span>
          }
        />
      </div>

      <ChronologicalTimeline
        milestones={clubJourneyMilestones}
        choreographed
        timelineIdPrefix="about-milestone"
      />

      <PageClosingBanner
        eyebrow="NEXT CHAPTER"
        title="Ready to write the next milestone with us?"
        secondaryCta={{ label: 'Explore Events', to: '/events' }}
        primaryCta={{ label: "Join Coder's Hub", to: '/join' }}
        choreographed
        bannerId="about-closing-banner"
      />
    </section>
  );
}
