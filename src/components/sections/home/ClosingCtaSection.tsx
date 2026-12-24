import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { closingCtaContent } from '@/data/home';
import { siteConfig } from '@/data/siteConfig';
import {
  buildShieldTipRootMargin,
  CLOSING_SECTION_TIMING,
} from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';

function checkShieldTipEntry(input: {
  top: number;
  bottom: number;
  viewportHeight: number;
  nearDocumentBottom: boolean;
}): 'wait' | 'reveal' | 'scrolled-past' {
  if (input.bottom <= 0) return 'scrolled-past';
  const insetPx =
    input.viewportHeight < 720
      ? CLOSING_SECTION_TIMING.shieldTipInsetShortPx
      : CLOSING_SECTION_TIMING.shieldTipInsetDesktopPx;
  if (input.top <= input.viewportHeight - insetPx) {
    return 'reveal';
  }
  if (input.nearDocumentBottom && input.top < input.viewportHeight) {
    return 'reveal';
  }
  return 'wait';
}

export function ClosingCtaSection() {
  const [primaryCtaActive, setPrimaryCtaActive] = useState(false);

  // Content reveal triggers early for comfortable reading and immediate CTA access.
  const {
    ref: contentRef,
    phase: contentPhase,
    onFocusCapture: onContentFocusCapture,
    onRevealComplete: onContentRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'closing-cta-content',
    triggerLineRatio: CLOSING_SECTION_TIMING.triggerLineRatio,
    allowBottomReveal: true,
  });

  // Decorative shield drawing triggers strictly when the shield's actual lower tip enters view.
  const {
    ref: tipSentinelRef,
    phase: shieldPhase,
    onRevealComplete: onShieldRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'closing-cta-shield',
    allowBottomReveal: true,
    getRootMargin: buildShieldTipRootMargin,
    customTriggerCheck: checkShieldTipEntry,
  });

  return (
    <section
      aria-labelledby="cta-heading"
      data-section-motion="closing"
      data-reveal={contentPhase}
      data-shield-reveal={shieldPhase}
      data-reveal-group="closing-cta"
      data-cta-active={primaryCtaActive ? 'true' : 'false'}
      onFocusCapture={onContentFocusCapture}
      className="e3-close-section relative px-page-margin-mobile sm:px-8 xl:px-page-margin py-20 lg:py-24 border-t border-outline overflow-hidden"
    >
      {/* Restrained Emerald Atmospheric Lighting */}
      <div
        aria-hidden="true"
        className="e3-close-atmosphere pointer-events-none absolute inset-0 closing-emerald-atmosphere"
      />
      {shieldPhase === 'revealing' ? (
        <div
          aria-hidden="true"
          className="e3-close-atmosphere-pulse pointer-events-none absolute inset-0 closing-emerald-atmosphere"
        />
      ) : null}

      {/* Wireframe Shield Silhouette Inspired by Official Club Logo */}
      <div
        aria-hidden="true"
        className="e3-close-shield pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="relative w-72 sm:w-96">
          <svg viewBox="0 0 400 440" fill="none" className="w-full h-auto block">
            {/* Resting approved shield outline */}
            <path
              d="M40 72 C120 32, 280 32, 360 72 L360 108"
              stroke="#00E599"
              strokeWidth="1.5"
              className="e3-close-crown-base"
            />
            <path
              d="M40 72 L40 108"
              stroke="#00E599"
              strokeWidth="1.5"
              className="e3-close-crown-base"
            />
            <path
              d="M40 185 L40 280 C40 355, 130 398, 200 422 C270 398, 360 355, 360 280 L360 185"
              stroke="#324B40"
              strokeWidth="1.5"
            />
            <path
              d="M64 88 C132 54, 268 54, 336 88"
              stroke="#22D3EE"
              strokeWidth="0.75"
              strokeDasharray="4 6"
              className="e3-close-inner-cyan"
            />
            <path
              d="M64 200 L64 275 C64 334, 140 372, 200 394 C260 372, 336 334, 336 275 L336 200"
              stroke="#22332C"
              strokeWidth="1"
            />

            {/* One-shot symmetric crown -> lower tip light traces (De Casteljau split at t=0.5) */}
            {shieldPhase === 'revealing' ? (
              <>
                <circle
                  cx="200"
                  cy="42"
                  r="4"
                  fill="#B5FF4D"
                  className="e3-close-crown-origin"
                />
                <path
                  d="M200 42 C140 42, 80 52, 40 72 L40 108"
                  stroke="#B5FF4D"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  pathLength="1"
                  className="e3-close-trace-crown"
                />
                <path
                  d="M200 42 C260 42, 320 52, 360 72 L360 108"
                  stroke="#B5FF4D"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  pathLength="1"
                  className="e3-close-trace-crown"
                />
                <path
                  d="M40 185 L40 280 C40 355, 130 398, 200 422"
                  stroke="#00E599"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  pathLength="1"
                  className="e3-close-trace-lower"
                />
                <path
                  d="M360 185 L360 280 C360 355, 270 398, 200 422"
                  stroke="#00E599"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  pathLength="1"
                  className="e3-close-trace-lower"
                />
                <circle
                  cx="200"
                  cy="422"
                  r="5"
                  fill="#00E599"
                  className="e3-close-tip-spark"
                />
              </>
            ) : null}
          </svg>

          {/* Geometry-aware sentinel aligned exactly with lower shield tip (y = 422 / 440 ≈ 95.9%) */}
          <div
            ref={tipSentinelRef}
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 w-2 h-2 pointer-events-none"
            style={{ top: '95.9%' }}
          />
        </div>
      </div>

      {/* Centered Architectural CTA Content (always interactive; reveals independently) */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center gap-gutter-lg"
      >
        <div className="e3-close-eyebrow flex items-center gap-gutter-sm">
          <span aria-hidden="true" className="w-2 h-2 bg-primary" />
          <p className="font-mono text-mono-xs sm:text-mono-sm text-primary uppercase">
            {closingCtaContent.eyebrow}
          </p>
        </div>

        <h2
          id="cta-heading"
          className="type-hero-display text-on-surface tracking-tight text-balance overflow-hidden pb-2 -mb-2"
        >
          <span className="e3-close-headline block">
            {closingCtaContent.title}
          </span>
        </h2>

        <p
          className="e3-close-copy font-body text-body-md lg:text-body-lg text-on-surface-variant max-w-prose text-pretty"
          onAnimationEnd={
            contentPhase === 'revealing'
              ? () => onContentRevealComplete()
              : undefined
          }
        >
          {closingCtaContent.description}
        </p>

        {/* Primary Emerald CTA + Verified Secondary Channels (always interactive) */}
        <div className="pt-gutter-md flex flex-wrap items-center justify-center gap-gutter-md">
          <div className="e3-close-cta-primary relative rounded-sm">
            <LinkButton
              to={closingCtaContent.primaryCtaTo}
              variant="primary"
              size="lg"
              className="relative px-8 py-4 focus-visible:ring-lime-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              onMouseEnter={() => setPrimaryCtaActive(true)}
              onMouseLeave={() => setPrimaryCtaActive(false)}
              onFocus={() => setPrimaryCtaActive(true)}
              onBlur={() => setPrimaryCtaActive(false)}
            >
              <span>{closingCtaContent.primaryCtaLabel}</span>
              <ArrowUpRight className="e7-arrow-ur w-4 h-4" aria-hidden="true" />
            </LinkButton>

            {shieldPhase === 'revealing' ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-sm overflow-hidden"
              >
                <div
                  onAnimationEnd={() => onShieldRevealComplete()}
                  className="e3-close-cta-sweep absolute inset-0"
                />
              </span>
            ) : null}
          </div>

          {siteConfig.instagramUrl ? (
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="e3-close-cta-secondary inline-flex items-center gap-gutter-sm px-6 py-4 bg-surface-container-low border border-outline-strong text-on-surface font-label text-label-lg rounded-sm transition-colors duration-state-change hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Instagram</span>
              <ArrowUpRight
                className="w-4 h-4 text-on-surface-variant"
                aria-hidden="true"
              />
            </a>
          ) : null}

          {siteConfig.linkedinUrl ? (
            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="e3-close-cta-secondary inline-flex items-center gap-gutter-sm px-6 py-4 bg-surface-container-low border border-outline-strong text-on-surface font-label text-label-lg rounded-sm transition-colors duration-state-change hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>LinkedIn</span>
              <ArrowUpRight
                className="w-4 h-4 text-on-surface-variant"
                aria-hidden="true"
              />
            </a>
          ) : null}

          {!siteConfig.instagramUrl && !siteConfig.linkedinUrl ? (
            <div className="e3-close-cta-secondary">
              <LinkButton
                to="/about"
                variant="secondary"
                size="lg"
                className="px-6 py-4"
              >
                <span>Explore Collective</span>
              </LinkButton>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
