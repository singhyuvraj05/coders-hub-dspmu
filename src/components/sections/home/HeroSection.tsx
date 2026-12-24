import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { ArchitecturalFrame } from '@/components/ui/ArchitecturalFrame';
import { AnchorButton, LinkButton } from '@/components/ui/Button';
import { DeveloperCoreStage } from '@/components/visualizations/DeveloperCoreStage';
import { homeHeroContent } from '@/data/home';
import { siteConfig } from '@/data/siteConfig';
import { useMotionPreference } from '@/motion/motionContext';
import { shouldPlayHeroEnergyTrace } from '@/motion/tokens';

export function HeroSection() {
  const { pathname, hash } = useLocation();
  const { canAnimate, hasHeroTracePlayed, consumeHeroTrace, recordHeroEntranceStart } =
    useMotionPreference();
  const [line1, line2, line3] = homeHeroContent.headlineLines;
  const line3HasPeriod = line3.endsWith('.');
  const line3Base = line3HasPeriod ? line3.slice(0, -1) : line3;

  // One-shot session guard: evaluates eligibility & records shared entrance clock once on mount.
  const [entranceStartMs] = useState<number | null>(() =>
    shouldPlayHeroEnergyTrace({
      pathname,
      hash,
      alreadyConsumed: hasHeroTracePlayed(),
      canAnimate,
    })
      ? recordHeroEntranceStart()
      : null
  );
  const [isTraceActive, setIsTraceActive] = useState<boolean>(
    entranceStartMs !== null
  );

  // Latch off permanently if motion pauses or OS reduces motion mid-trace, so resume never replays.
  if (isTraceActive && !canAnimate) {
    setIsTraceActive(false);
  }

  // Claim session token immediately (and consume on anchor/disabled entry) so SPA return never replays.
  useEffect(() => {
    consumeHeroTrace();
  }, [consumeHeroTrace]);

  const handleTraceComplete = useCallback(() => {
    consumeHeroTrace();
    setIsTraceActive(false);
  }, [consumeHeroTrace]);

  const playEnergyTrace = isTraceActive && canAnimate;

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative w-full min-h-[calc(100svh-4rem)] lg:min-h-[calc(100svh-5rem)] bg-surface overflow-hidden flex flex-col justify-between"
    >
      {/* Spatial Background Layers: Ambient Rim + Perspective Grid Floor */}
      <div
        aria-hidden="true"
        data-atmo-hero="true"
        className="pointer-events-none absolute inset-0 core-ambient-rim e6-hero-rim-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 lg:h-80 [@media(min-width:1024px)_and_(max-height:780px)]:h-56 overflow-hidden"
      >
        <div className="spatial-grid-floor w-full h-full" />
      </div>

      {/* Main Hero Stage: The Frame-Breaker */}
      <div className="relative flex-1 w-full px-page-margin-mobile sm:px-8 xl:px-page-margin pt-6 pb-2 lg:pt-gutter-xl lg:pb-4 [@media(min-width:1024px)_and_(max-height:780px)]:pt-12 [@media(min-width:1024px)_and_(max-height:780px)]:pb-4 flex flex-col justify-between">
        <ArchitecturalFrame
          variant="hero"
          compactVerticalRail
          playEnergyTrace={playEnergyTrace}
          onEnergyTraceComplete={handleTraceComplete}
        />

        {/* Asymmetric Hero Grid: Shield-first on Mobile, Editorial Left / Shield Right on Desktop */}
        <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-sm lg:gap-gutter-lg py-0 lg:py-gutter-lg [@media(min-width:1024px)_and_(max-height:780px)]:py-0">
          {/* Left Column (Desktop) / Bottom Block (Mobile): Eyebrow, Frame-Breaking Type, Copy, CTAs */}
          <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col justify-center">
            {/* Eyebrow */}
            <div className="pl-6 lg:pl-12 mb-gutter-xs lg:mb-gutter-lg [@media(min-width:1024px)_and_(max-height:780px)]:mb-3 flex items-center gap-gutter-sm">
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-1.5 lg:w-2 lg:h-2 bg-primary rounded-none shrink-0"
              />
              <p className="font-mono text-mono-xs lg:text-mono-sm text-primary uppercase">
                {homeHeroContent.eyebrow}
              </p>
            </div>

            {/* Massive Space Grotesk Headline Breaking Through the Left Architectural Frame */}
            <div className="relative py-gutter-xs pr-gutter-sm lg:pr-gutter-md -ml-0.5 lg:-ml-1 w-fit max-w-full">
              <h1
                id="hero-heading"
                className="type-hero-display text-on-surface text-balance"
              >
                <span
                  className={
                    playEnergyTrace ? 'block hero-headline-line-1' : 'block'
                  }
                >
                  {line1}
                </span>
                <span
                  className={
                    playEnergyTrace ? 'block hero-headline-line-2' : 'block'
                  }
                >
                  {line2}
                </span>
                <span
                  className={
                    playEnergyTrace
                      ? 'block text-primary hero-headline-line-3'
                      : 'block text-primary'
                  }
                >
                  {line3Base}
                  {line3HasPeriod ? (
                    <span
                      className={playEnergyTrace ? 'hero-conquer-dot' : undefined}
                    >
                      .
                    </span>
                  ) : null}
                </span>
              </h1>
            </div>

            {/* Supporting Copy */}
            <p className="pl-6 lg:pl-12 pr-3 lg:pr-0 mt-gutter-sm lg:mt-gutter-lg [@media(min-width:1024px)_and_(max-height:780px)]:mt-3 max-w-prose font-body text-body-md lg:text-body-lg text-on-surface-variant text-pretty">
              {homeHeroContent.subheadline}
            </p>

            {/* Action Row */}
            <div className="pl-6 lg:pl-12 pr-3 lg:pr-0 mt-gutter-md lg:mt-gutter-xl [@media(min-width:1024px)_and_(max-height:780px)]:mt-5 flex flex-col sm:flex-row sm:items-center gap-gutter-sm sm:gap-gutter-md">
              <AnchorButton
                href="#club-introduction"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto justify-between sm:justify-center px-5 py-3 sm:px-7 sm:py-3.5 [@media(min-width:1024px)_and_(max-height:780px)]:py-3"
              >
                <span>{homeHeroContent.primaryCta.label}</span>
                <ArrowRight className="e7-arrow-r w-4 h-4 shrink-0" aria-hidden="true" />
              </AnchorButton>

              <LinkButton
                to={homeHeroContent.secondaryCta.to}
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto justify-between sm:justify-center px-5 py-3 sm:px-7 sm:py-3.5 [@media(min-width:1024px)_and_(max-height:780px)]:py-3"
              >
                <span>{homeHeroContent.secondaryCta.label}</span>
                <Calendar
                  className="w-4 h-4 text-on-surface-variant sm:hidden shrink-0"
                  aria-hidden="true"
                />
              </LinkButton>
            </div>
          </div>

          {/* Right Column (Desktop) / Top Centerpiece (Mobile): The Developer Core */}
          <div className="lg:col-span-6 order-1 lg:order-2 relative flex items-center justify-center pt-0 lg:pt-0">
            <div className="relative w-[16.75rem] sm:w-80 lg:w-full lg:max-w-2xl [@media(min-width:1024px)_and_(max-height:780px)]:max-w-lg flex items-center justify-center">
              <span
                aria-hidden="true"
                className="hidden lg:block absolute -top-4 right-6 font-mono text-mono-xs text-on-surface-variant uppercase"
              >
                {homeHeroContent.shieldAnnotationTop}
              </span>

              <DeveloperCoreStage
                entranceStartMs={playEnergyTrace ? entranceStartMs : null}
              />

              <div
                aria-hidden="true"
                className="hidden lg:flex absolute bottom-4 right-6 items-center gap-gutter-sm"
              >
                <span className="w-1.5 h-1.5 bg-cyan-rim rounded-full" />
                <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                  {homeHeroContent.shieldAnnotationBottom}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Institutional Rail (Non-landmark region; global footer lives in AppLayout) */}
        <div
          role="region"
          aria-label="Institutional Coordinates"
          className="relative z-20 pl-6 lg:pl-12 pr-3 lg:pr-6 pb-5 pt-gutter-sm lg:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs sm:gap-gutter-md"
        >
          <p className="font-mono text-mono-xs lg:text-mono-sm text-on-surface-variant text-pretty">
            {siteConfig.institution}
          </p>
          <div className="hidden sm:flex items-center gap-gutter-md shrink-0">
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              {siteConfig.coordinates}
            </span>
            <span aria-hidden="true" className="w-6 h-px bg-outline-strong" />
            <span className="font-mono text-mono-xs text-primary uppercase">
              {siteConfig.establishedLabel}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
