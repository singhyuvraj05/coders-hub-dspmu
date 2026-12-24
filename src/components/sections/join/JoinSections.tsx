import { useState } from 'react';
import type { CSSProperties } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  DraftingCompass,
  ExternalLink,
  Handshake,
  Mail,
  MapPin,
  Network,
  Radar,
  Terminal,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { ArchitecturalFrame } from '@/components/ui/ArchitecturalFrame';
import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { LinkButton } from '@/components/ui/Button';
import { DigitalGatewayStage } from '@/components/visualizations/DigitalGatewayStage';
import {
  getVerifiedRecruitmentStatus,
  joinFaqs,
  membershipBenefits,
  onboardingSteps,
} from '@/data/join';
import { siteConfig } from '@/data/siteConfig';
import { JOIN_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { MembershipBenefit, OnboardingStep } from '@/types/content';
import { cn } from '@/utils/cn';

const benefitAccent: Record<
  MembershipBenefit['accent'],
  { textClass: string; surfaceClass: string; ruleHex: string }
> = {
  primary: {
    textClass: 'text-primary',
    surfaceClass: 'bg-surface-container-low',
    ruleHex: '#00E599',
  },
  cyan: {
    textClass: 'text-cyan-rim',
    surfaceClass: 'bg-surface-container',
    ruleHex: '#22D3EE',
  },
  lime: {
    textClass: 'text-lime-highlight',
    surfaceClass: 'bg-surface-container-low',
    ruleHex: '#B5FF4D',
  },
};

const benefitSpanClass: Record<MembershipBenefit['span'], string> = {
  wide: 'md:col-span-7',
  narrow: 'md:col-span-5',
  half: 'md:col-span-6',
};

function BenefitIcon({ icon }: { icon: MembershipBenefit['icon'] }) {
  switch (icon) {
    case 'terminal':
      return <Terminal className="w-5 h-5" aria-hidden="true" />;
    case 'bolt':
      return <Zap className="w-5 h-5" aria-hidden="true" />;
    case 'groups':
      return <Users className="w-5 h-5" aria-hidden="true" />;
    case 'explore':
      return <Compass className="w-5 h-5" aria-hidden="true" />;
    case 'architecture':
      return <DraftingCompass className="w-5 h-5" aria-hidden="true" />;
    case 'diversity':
      return <Handshake className="w-5 h-5" aria-hidden="true" />;
  }
}

const stepAccentStyle: Record<
  OnboardingStep['accent'],
  { borderClass: string; dotClass: string; textClass: string }
> = {
  primary: {
    borderClass: 'border-primary',
    dotClass: 'bg-primary',
    textClass: 'text-primary',
  },
  cyan: {
    borderClass: 'border-cyan-rim',
    dotClass: 'bg-cyan-rim',
    textClass: 'text-cyan-rim',
  },
  lime: {
    borderClass: 'border-lime-highlight',
    dotClass: 'bg-lime-highlight',
    textClass: 'text-lime-highlight',
  },
};

export function JoinHeroSection() {
  const [isPrimaryCtaEngaged, setIsPrimaryCtaEngaged] = useState(false);
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: 'join-page-hero',
      triggerLineRatio: 0.88,
    });

  const gatewayProtocolLabel =
    siteConfig.recruitmentStatus === 'open'
      ? 'GATEWAY PROTOCOL // ACTIVE'
      : 'GATEWAY PROTOCOL // STANDBY';

  return (
    <section
      ref={ref}
      aria-labelledby="join-hero-heading"
      data-reveal={phase}
      data-reveal-group="join-page-hero"
      onFocusCapture={onFocusCapture}
      className="relative w-full border-b border-outline overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-52 lg:h-80 spatial-grid-floor opacity-75"
      />

      {/* Shared Interrupted Architectural Frame */}
      <ArchitecturalFrame
        variant="editorial"
        choreographed
        compactVerticalRail
      />

      <div className="relative z-10 px-page-margin-mobile sm:px-8 xl:px-page-margin pt-16 pb-14 lg:pt-[88px] lg:pb-20 [@media(min-width:1024px)_and_(max-height:780px)]:pt-[76px] [@media(min-width:1024px)_and_(max-height:780px)]:pb-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl [@media(min-width:1024px)_and_(max-height:780px)]:gap-gutter-lg items-center lg:min-h-[680px] [@media(min-width:1024px)_and_(max-height:780px)]:min-h-0">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md lg:gap-gutter-lg [@media(min-width:1024px)_and_(max-height:780px)]:gap-3.5">
          <div className="e3-ih-eyebrow pl-6 lg:pl-12 flex items-center gap-gutter-sm">
            <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
            <p className="font-mono text-mono-xs sm:text-mono-sm text-primary uppercase">
              MEMBERSHIP // ENTER THE COLLECTIVE
            </p>
          </div>

          <h1
            id="join-hero-heading"
            className="-ml-0.5 lg:-ml-1 type-hero-display text-on-surface text-balance"
          >
            <span className="block overflow-hidden pb-1 -mb-1">
              <span className="block e3-ih-line e3-ih-line-1">
                Your curiosity.
              </span>
            </span>
            <span className="block overflow-hidden pb-1 -mb-1">
              <span className="block e3-ih-line e3-ih-line-2">Your code.</span>
            </span>
            <span className="block text-primary overflow-hidden pb-2 -mb-2">
              <span className="block e3-ih-line e3-ih-line-3">
                Your community.
              </span>
            </span>
          </h1>

          <p className="e3-ih-desc pl-6 lg:pl-12 pr-2 lg:pr-gutter-xl font-body text-body-md lg:text-body-lg text-on-surface-variant max-w-prose text-pretty">
            You don&apos;t have to know everything to start. Bring your
            curiosity, find your people and build something extraordinary.
          </p>

          <div className="e3-jp-hero-ctas pl-6 lg:pl-12 flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <a
              href="#onboarding"
              onMouseEnter={() => setIsPrimaryCtaEngaged(true)}
              onMouseLeave={() => setIsPrimaryCtaEngaged(false)}
              onFocus={() => setIsPrimaryCtaEngaged(true)}
              onBlur={() => setIsPrimaryCtaEngaged(false)}
              className="group shrink-0 inline-flex items-center gap-gutter-sm px-6 lg:px-7 py-3.5 lg:py-4 min-h-[44px] bg-primary text-on-primary font-label text-label-lg rounded-sm e7-press transition-[background-color,transform] duration-[180ms] ease-state-change hover:bg-lime-highlight focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Join Coder&apos;s Hub</span>
              <ArrowRight className="e7-arrow-r w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href="#channels"
              className="shrink-0 inline-flex items-center gap-gutter-sm px-6 lg:px-7 py-3.5 lg:py-4 min-h-[44px] bg-surface-container-low border border-outline-strong text-on-surface font-label text-label-lg rounded-sm e7-press transition-[border-color,color,transform] duration-[180ms] ease-state-change hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Meet the Community</span>
              <Network className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div
            onAnimationEnd={
              phase === 'revealing' ? () => onRevealComplete() : undefined
            }
            className="e3-ih-footer pl-6 lg:pl-12 pt-gutter-md border-t border-outline/80 w-full flex flex-col items-start gap-1 min-[1520px]:flex-row min-[1520px]:items-center min-[1520px]:justify-between"
          >
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              DR. SHYAMA PRASAD MUKHERJEE UNIVERSITY // RANCHI
            </span>
            <span className="font-mono text-mono-xs text-cyan-rim uppercase whitespace-nowrap">
              {gatewayProtocolLabel}
            </span>
          </div>
        </div>

        {/* Right Dimensional Gateway Visualization */}
        <div className="lg:col-span-5 relative flex items-center justify-center">
          <DigitalGatewayStage isCtaEngaged={isPrimaryCtaEngaged} />
        </div>
      </div>
    </section>
  );
}

function BenefitCard({
  benefit,
  index,
}: {
  benefit: MembershipBenefit;
  index: number;
}) {
  const style = benefitAccent[benefit.accent];
  const revealId = `join-page-benefit-${benefit.id}`;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      triggerLineRatio: JOIN_PAGE_TIMING.benefitTriggerLineRatio,
    });
  const styleVars = {
    '--jp-delay-desktop': `${(index % 2) * JOIN_PAGE_TIMING.benefitStaggerDesktopMs}ms`,
    '--jp-delay-mobile': '0ms',
    '--jp-accent-color': style.ruleHex,
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={phase}
      data-reveal-group={revealId}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className={cn(
        'e3-jp-benefit relative overflow-hidden p-gutter-lg lg:p-gutter-xl border border-outline rounded-sm flex flex-col justify-start gap-6 lg:gap-7',
        style.surfaceClass,
        benefitSpanClass[benefit.span]
      )}
    >
      <div
        aria-hidden="true"
        className="e3-jp-benefit-bar pointer-events-none absolute top-0 inset-x-0 h-px origin-left"
        style={{ backgroundColor: style.ruleHex }}
      />
      <div className="flex items-center justify-between gap-gutter-sm">
        <span
          className={cn(
            'e3-jp-benefit-meta font-mono text-mono-xs uppercase',
            style.textClass
          )}
        >
          {benefit.eyebrow}
        </span>
        <span className={cn('e3-jp-benefit-icon', style.textClass)}>
          <BenefitIcon icon={benefit.icon} />
        </span>
      </div>

      <div
        onAnimationEnd={phase === 'revealing' ? () => onRevealComplete() : undefined}
        className="e3-jp-benefit-body flex flex-col gap-gutter-sm"
      >
        <h3 className="font-display text-title-md text-on-surface">
          {benefit.title}
        </h3>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {benefit.description}
        </p>
      </div>
    </article>
  );
}

export function WhyJoinSection() {
  const {
    ref: introRef,
    phase: introPhase,
    onFocusCapture: introFocus,
    onRevealComplete: introDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-why-header',
    triggerLineRatio: 0.85,
  });

  return (
    <section
      aria-labelledby="why-join-heading"
      className="relative w-full border-b border-outline px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div
          ref={introRef}
          data-reveal={introPhase}
          data-reveal-group="join-page-why-header"
          onFocusCapture={introFocus}
          className="lg:col-span-4 flex flex-col gap-gutter-md lg:pr-gutter-lg"
        >
          <div className="e3-eyebrow flex items-center gap-gutter-sm">
            <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
            <span className="font-mono text-mono-sm text-primary uppercase">
              01 // WHY JOIN
            </span>
          </div>

          <h2
            id="why-join-heading"
            className="type-headline-fluid text-on-surface text-balance overflow-hidden pb-1 -mb-1"
          >
            <span className="e3-line e3-line-1 block">
              More than a membership.
            </span>
          </h2>

          <p className="e3-narrative font-body text-body-md text-on-surface-variant text-pretty">
            Built for students across every semester and discipline at DSPMU —
            whether you are writing your first loop or shipping production
            systems.
          </p>

          <div
            onAnimationEnd={
              introPhase === 'revealing' ? () => introDone() : undefined
            }
            className="e3-institution mt-gutter-sm pt-gutter-md border-t border-outline flex flex-col gap-gutter-xs"
          >
            <span className="font-mono text-mono-xs text-on-surface uppercase">
              COLLECTIVE ETHOS
            </span>
            <span className="font-body text-body-md text-on-surface-variant">
              Curiosity over credentials. Practice over passive lectures.
            </span>
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
          {membershipBenefits.map((benefit, idx) => (
            <BenefitCard key={benefit.id} benefit={benefit} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}

function OnboardingStepItem({
  step,
  index,
}: {
  step: OnboardingStep;
  index: number;
}) {
  const accent = stepAccentStyle[step.accent];
  const revealId = `join-page-step-${step.id}`;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: revealId,
      hashTargets: ['onboarding'],
      triggerLineRatio: JOIN_PAGE_TIMING.onboardingTriggerLineRatio,
    });
  const styleVars = {
    '--jp-step-delay-desktop': `${index * JOIN_PAGE_TIMING.onboardingStepStaggerDesktopMs}ms`,
    '--jp-step-delay-mobile': '0ms',
  } as CSSProperties;

  return (
    <div
      ref={ref}
      data-reveal={phase}
      data-reveal-group={revealId}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className="e3-jp-step flex flex-col gap-gutter-md"
    >
      <div className="flex items-center gap-gutter-md">
        <div
          className={cn(
            'e3-jp-step-node w-8 h-8 rounded-full bg-surface border-2 flex items-center justify-center shrink-0',
            accent.borderClass
          )}
        >
          <span
            className={cn('w-2.5 h-2.5 rounded-full', accent.dotClass)}
          />
        </div>
        <span
          className={cn(
            'e3-jp-step-milestone font-mono text-mono-xs uppercase bg-surface-container-low pr-gutter-sm',
            accent.textClass
          )}
        >
          {step.milestoneLabel}
        </span>
      </div>

      <div
        onAnimationEnd={phase === 'revealing' ? () => onRevealComplete() : undefined}
        className="e3-jp-step-card p-gutter-lg bg-surface border border-outline rounded-sm flex flex-col gap-gutter-sm grow"
      >
        <span className="font-display text-headline-lg text-on-surface-variant tabular-nums">
          {step.stepNumber}
        </span>
        <h3 className="font-display text-title-md text-on-surface">
          {step.title}
        </h3>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {step.description}
        </p>
      </div>
    </div>
  );
}

export function OnboardingJourneySection() {
  const hasRegistrationUrl = Boolean(siteConfig.registrationUrl);
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: headerFocus,
    onRevealComplete: headerDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-onboarding-header',
    hashTargets: ['onboarding'],
    triggerLineRatio: 0.85,
  });

  const {
    ref: railRef,
    phase: railPhase,
    onFocusCapture: railFocus,
    onRevealComplete: railDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-onboarding-rail',
    hashTargets: ['onboarding'],
    triggerLineRatio: JOIN_PAGE_TIMING.onboardingTriggerLineRatio,
  });

  const {
    ref: portalRef,
    phase: portalPhase,
    onFocusCapture: portalFocus,
    onRevealComplete: portalDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-portal-status',
    hashTargets: ['onboarding'],
    triggerLineRatio: 0.85,
  });

  return (
    <section
      id="onboarding"
      aria-labelledby="onboarding-heading"
      className="relative w-full border-b border-outline bg-surface-container-low px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-24"
    >
      <div className="flex flex-col gap-gutter-xl">
        <div
          ref={headerRef}
          data-reveal={headerPhase}
          data-reveal-group="join-page-onboarding-header"
          onFocusCapture={headerFocus}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline pb-gutter-xl"
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="e3-eyebrow flex items-center gap-gutter-sm">
              <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
              <span className="font-mono text-mono-sm text-primary uppercase">
                02 // YOUR NEXT STEP
              </span>
            </div>
            <h2
              id="onboarding-heading"
              className="type-headline-fluid text-on-surface text-balance overflow-hidden pb-1 -mb-1"
            >
              <span
                onAnimationEnd={
                  headerPhase === 'revealing' ? () => headerDone() : undefined
                }
                className="e3-line e3-line-1 block"
              >
                Every developer starts somewhere.
              </span>
            </h2>
          </div>

          <div className="e3-disc-header-meta flex flex-col lg:items-end gap-gutter-xs">
            <span className="w-fit px-3 py-1 bg-surface border border-outline-strong rounded-sm font-mono text-mono-xs text-on-surface-variant uppercase">
              ILLUSTRATIVE ONBOARDING FLOW
            </span>
            <span className="font-body text-body-md text-on-surface-variant">
              Four milestones from first interest to your first commit.
            </span>
          </div>
        </div>

        {/* Connected 4-Step Journey */}
        <div
          ref={railRef}
          data-reveal={railPhase}
          data-reveal-group="join-page-onboarding-rail"
          onFocusCapture={railFocus}
          className="relative pt-gutter-md"
        >
          <div
            aria-hidden="true"
            onAnimationEnd={
              railPhase === 'revealing' ? () => railDone() : undefined
            }
            className="e3-jp-onboard-rail hidden lg:block pointer-events-none absolute top-9 left-8 right-8 h-px bg-outline-strong origin-left"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg relative z-10">
            {onboardingSteps.map((step, idx) => (
              <OnboardingStepItem key={step.id} step={step} index={idx} />
            ))}
          </div>
        </div>

        {/* Official Registration Portal Status / Verified Action */}
        <div
          ref={portalRef}
          data-reveal={portalPhase}
          data-reveal-group="join-page-portal-status"
          onFocusCapture={portalFocus}
          onAnimationEnd={
            portalPhase === 'revealing' ? () => portalDone() : undefined
          }
          className="e3-jp-portal mt-gutter-sm p-gutter-lg lg:p-gutter-xl bg-surface border border-outline-strong rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg lg:gap-gutter-xl"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-xs text-primary uppercase">
              {hasRegistrationUrl
                ? 'OFFICIAL REGISTRATION PORTAL // VERIFIED EXTERNAL LINK'
                : 'OFFICIAL REGISTRATION PORTAL // LINK PENDING'}
            </span>
            <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              Applications are handled strictly via the official Coder&apos;s
              Hub DSPMU registration form when a cycle opens. No on-site form
              submission is collected here.
            </p>
          </div>

          {hasRegistrationUrl ? (
            <a
              href={siteConfig.registrationUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-gutter-sm px-7 py-4 min-h-[44px] bg-primary text-on-primary font-label text-label-lg rounded-sm transition-colors duration-state-change hover:bg-lime-highlight focus:outline-none focus-visible:ring-2 focus-visible:ring-primary w-fit"
            >
              <span>Open Official Registration</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          ) : (
            <span
              role="status"
              className="shrink-0 inline-flex items-center gap-gutter-sm px-5 py-3.5 bg-surface-container border border-outline text-on-surface-variant font-mono text-mono-xs uppercase rounded-sm w-fit"
            >
              <UserCheck className="w-4 h-4 text-cyan-rim" aria-hidden="true" />
              <span>Registration Portal Pending Verification</span>
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export function ChannelsAndStatusSection() {
  const statusDetail = getVerifiedRecruitmentStatus(siteConfig.recruitmentStatus);
  const canProceedToRegistration =
    siteConfig.recruitmentStatus === 'open' && Boolean(siteConfig.registrationUrl);

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: headerFocus,
    onRevealComplete: headerDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-channels-header',
    hashTargets: ['channels'],
    triggerLineRatio: 0.85,
  });

  const {
    ref: gridRef,
    phase: gridPhase,
    onFocusCapture: gridFocus,
    onRevealComplete: gridDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-channels-grid',
    hashTargets: ['channels'],
    triggerLineRatio: 0.84,
  });

  const {
    ref: statusRef,
    phase: statusPhase,
    onFocusCapture: statusFocus,
    onRevealComplete: statusDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-status-panel',
    hashTargets: ['channels'],
    triggerLineRatio: 0.84,
  });

  return (
    <section
      id="channels"
      aria-labelledby="channels-heading"
      className="relative w-full border-b border-outline px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Channels Directory */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
          <div
            ref={headerRef}
            data-reveal={headerPhase}
            data-reveal-group="join-page-channels-header"
            onFocusCapture={headerFocus}
            className="flex flex-col gap-gutter-md"
          >
            <div className="e3-eyebrow flex items-center gap-gutter-sm">
              <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
              <span className="font-mono text-mono-sm text-primary uppercase">
                03 // ESTABLISH CONNECTION
              </span>
            </div>
            <h2
              id="channels-heading"
              className="type-headline-fluid text-on-surface text-balance overflow-hidden pb-1 -mb-1"
            >
              <span className="e3-line e3-line-1 block">
                Let&apos;s start a conversation.
              </span>
            </h2>
            <p
              onAnimationEnd={
                headerPhase === 'revealing' ? () => headerDone() : undefined
              }
              className="e3-narrative font-body text-body-md text-on-surface-variant max-w-prose text-pretty"
            >
              Reach out through verified club channels for membership questions,
              campus collaborations, or technical partnerships.
            </p>
          </div>

          <div
            ref={gridRef}
            data-reveal={gridPhase}
            data-reveal-group="join-page-channels-grid"
            onFocusCapture={gridFocus}
            onAnimationEnd={
              gridPhase === 'revealing' ? () => gridDone() : undefined
            }
            className="e3-jp-channels-grid grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
          >
            {/* Instagram */}
            {siteConfig.instagramUrl ? (
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md e7-press transition-[border-color,transform] duration-[220ms] ease-state-change hover:border-primary group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-primary uppercase">
                    SOCIAL // 01
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    Instagram
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant truncate">
                    Official Club Profile
                  </span>
                </div>
                <ArrowUpRight
                  className="e7-arrow-ur w-5 h-5 shrink-0 text-on-surface-variant group-hover:text-primary transition-colors duration-[180ms]"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <div className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-primary uppercase">
                    SOCIAL // 01
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    Instagram
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant">
                    Handle pending verification
                  </span>
                </div>
              </div>
            )}

            {/* LinkedIn */}
            {siteConfig.linkedinUrl ? (
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md e7-press transition-[border-color,transform] duration-[220ms] ease-state-change hover:border-cyan-rim group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-cyan-rim uppercase">
                    NETWORK // 02
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    LinkedIn
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant truncate">
                    Official Club Page
                  </span>
                </div>
                <ArrowUpRight
                  className="e7-arrow-ur w-5 h-5 shrink-0 text-on-surface-variant group-hover:text-cyan-rim transition-colors duration-[180ms]"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <div className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-cyan-rim uppercase">
                    NETWORK // 02
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    LinkedIn
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant">
                    Page URL pending verification
                  </span>
                </div>
              </div>
            )}

            {/* Official Club Email */}
            {siteConfig.officialEmail ? (
              <a
                href={`mailto:${siteConfig.officialEmail}`}
                className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md transition-colors duration-state-change hover:border-primary group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-primary uppercase">
                    DIRECT MAIL // 03
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    Official Club Email
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant truncate">
                    {siteConfig.officialEmail}
                  </span>
                </div>
                <Mail
                  className="w-5 h-5 shrink-0 text-on-surface-variant group-hover:text-primary transition-colors duration-state-change"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <div className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-primary uppercase">
                    DIRECT MAIL // 03
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    Official Club Email
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant">
                    Email address pending verification
                  </span>
                </div>
                <Mail
                  className="w-5 h-5 shrink-0 text-on-surface-variant/60"
                  aria-hidden="true"
                />
              </div>
            )}

            {/* Registration Channel */}
            {siteConfig.registrationUrl ? (
              <a
                href={siteConfig.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md transition-colors duration-state-change hover:border-lime-highlight group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-lime-highlight uppercase">
                    INTAKE // 04
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    Registration Channel
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant">
                    Open Official Portal
                  </span>
                </div>
                <UserCheck
                  className="w-5 h-5 shrink-0 text-on-surface-variant group-hover:text-lime-highlight transition-colors duration-state-change"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <div className="p-gutter-lg bg-surface-container-low border border-outline rounded-sm flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-xs text-lime-highlight uppercase">
                    INTAKE // 04
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    Registration Channel
                  </span>
                  <span className="font-mono text-mono-xs text-on-surface-variant">
                    Published when available
                  </span>
                </div>
                <UserCheck
                  className="w-5 h-5 shrink-0 text-on-surface-variant/60"
                  aria-hidden="true"
                />
              </div>
            )}

            {/* Institutional Home */}
            <div className="sm:col-span-2 p-gutter-lg bg-surface-container border border-outline rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex items-start sm:items-center gap-gutter-md">
                <div className="w-10 h-10 bg-surface border border-outline-strong rounded-sm flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-primary" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                    INSTITUTIONAL HOME
                  </span>
                  <span className="font-display text-title-md text-on-surface">
                    {siteConfig.institution}
                  </span>
                </div>
              </div>
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase shrink-0">
                JHARKHAND // INDIA
              </span>
            </div>
          </div>
        </div>

        {/* Right: Recruitment Status Panel */}
        <div
          ref={statusRef}
          data-reveal={statusPhase}
          data-reveal-group="join-page-status-panel"
          onFocusCapture={statusFocus}
          onAnimationEnd={
            statusPhase === 'revealing' ? () => statusDone() : undefined
          }
          className="e3-jp-status lg:col-span-5 p-gutter-lg lg:p-gutter-xl bg-surface-container-low border border-outline-strong rounded-sm flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center justify-between border-b border-outline pb-gutter-md gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-xs text-primary uppercase">
                MEMBERSHIP AVAILABILITY
              </span>
              <h3 className="font-display text-title-md text-on-surface">
                Recruitment Status Panel
              </h3>
            </div>
            <Radar className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
          </div>

          <div
            role="status"
            aria-live="polite"
            className={cn(
              'p-gutter-lg bg-surface border rounded-sm flex flex-col gap-gutter-md',
              statusDetail.accent === 'primary'
                ? 'border-primary'
                : statusDetail.accent === 'cyan'
                  ? 'border-cyan-rim/60'
                  : 'border-outline-strong'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
              <span
                className={cn(
                  'inline-flex items-center gap-gutter-sm font-mono text-mono-xs uppercase',
                  statusDetail.accent === 'primary'
                    ? 'text-primary'
                    : statusDetail.accent === 'cyan'
                      ? 'text-cyan-rim'
                      : 'text-on-surface-variant'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'w-2 h-2 rounded-full',
                    statusDetail.accent === 'primary'
                      ? 'bg-primary'
                      : statusDetail.accent === 'cyan'
                        ? 'bg-cyan-rim'
                        : 'bg-outline-strong'
                  )}
                />
                {statusDetail.badgeText}
              </span>
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                {statusDetail.cycleText}
              </span>
            </div>

            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {statusDetail.body}
            </p>

            {canProceedToRegistration ? (
              <a
                href="#onboarding"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm w-fit"
              >
                <span>Proceed to Registration Step</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>

          <div className="p-gutter-md bg-surface border border-outline rounded-sm flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              SOURCE OF STATUS
            </span>
            <p className="font-body text-label-md text-on-surface-variant text-pretty">
              Driven strictly by official Coder&apos;s Hub DSPMU configuration. Cycle dates are published only after verification.
            </p>
          </div>

          <div className="pt-gutter-sm border-t border-outline flex flex-wrap items-center justify-between gap-gutter-xs">
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              NO ON-SITE FORM SUBMISSION
            </span>
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              VERIFIED CHANNELS ONLY
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function JoinFaqSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: headerFocus,
    onRevealComplete: headerDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'join-page-faq-header',
    triggerLineRatio: 0.85,
  });

  return (
    <section
      aria-labelledby="faq-heading"
      className="relative w-full border-b border-outline bg-surface-container-low px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div
          ref={headerRef}
          data-reveal={headerPhase}
          data-reveal-group="join-page-faq-header"
          onFocusCapture={headerFocus}
          className="lg:col-span-4 flex flex-col gap-gutter-md lg:pr-gutter-lg"
        >
          <div className="e3-eyebrow flex items-center gap-gutter-sm">
            <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
            <span className="font-mono text-mono-sm text-primary uppercase">
              04 // KNOW BEFORE YOU JOIN
            </span>
          </div>
          <h2
            id="faq-heading"
            className="type-headline-fluid text-on-surface text-balance overflow-hidden pb-1 -mb-1"
          >
            <span className="e3-line e3-line-1 block">
              Curious about something?
            </span>
          </h2>
          <p
            onAnimationEnd={
              headerPhase === 'revealing' ? () => headerDone() : undefined
            }
            className="e3-narrative font-body text-body-md text-on-surface-variant text-pretty"
          >
            Straightforward answers on eligibility, experience level, and how the
            collective operates at DSPMU.
          </p>
        </div>

        <div className="lg:col-span-8">
          <FaqAccordion items={joinFaqs} />
        </div>
      </div>
    </section>
  );
}

export function JoinClosingSection() {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: 'join-page-closing',
      triggerLineRatio: 0.85,
      allowBottomReveal: true,
    });

  return (
    <section
      ref={ref}
      aria-labelledby="join-closing-heading"
      data-reveal={phase}
      data-reveal-group="join-page-closing"
      onFocusCapture={onFocusCapture}
      className="relative w-full px-page-margin-mobile sm:px-8 xl:px-page-margin py-20 lg:py-28 overflow-hidden"
    >
      {/* Subtle Shield-Inspired Wireframe Geometry */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 400"
        className="pointer-events-none absolute inset-0 m-auto w-full max-w-[760px] h-auto"
      >
        <g opacity="0.25">
          <polygon
            points="400,24 590,96 565,280 400,376 235,280 210,96"
            fill="none"
            stroke="#00E599"
            strokeWidth="1"
          />
          <polygon
            points="400,56 555,115 535,264 400,342 265,264 245,115"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="0.75"
            strokeDasharray="4 4"
          />
          <line
            x1="80"
            y1="200"
            x2="720"
            y2="200"
            stroke="#22332C"
            strokeWidth="1"
            pathLength={1}
            className="e3-jp-close-divider"
          />
        </g>
        {phase === 'revealing' ? (
          <>
            <polygon
              points="400,24 590,96 565,280 400,376 235,280 210,96"
              fill="none"
              stroke="#B5FF4D"
              strokeWidth="2.2"
              pathLength={1}
              className="e3-jp-close-trace"
              onAnimationEnd={() => onRevealComplete()}
            />
            <polygon
              points="400,56 555,115 535,264 400,342 265,264 245,115"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="1.6"
              pathLength={1}
              className="e3-jp-close-trace e3-jp-close-trace-inner"
            />
          </>
        ) : null}
      </svg>

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center gap-gutter-lg">
        <span className="e3-jp-close-eyebrow font-mono text-mono-sm text-primary uppercase">
          THE COLLECTIVE INVITATION
        </span>

        <h2
          id="join-closing-heading"
          className="type-section-display text-on-surface text-balance overflow-hidden pb-1.5 -mb-1.5"
        >
          <span className="e3-jp-close-headline block">
            The future isn&apos;t written. Let&apos;s code it together.
          </span>
        </h2>

        <div className="e3-jp-close-ctas flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-sm">
          <LinkButton to="/projects" variant="secondary" size="lg">
            <span>Explore Projects</span>
          </LinkButton>
          <a
            href="#onboarding"
            className="shrink-0 inline-flex items-center gap-gutter-sm px-7 py-4 min-h-[44px] bg-primary text-on-primary font-label text-label-lg rounded-sm transition-colors duration-state-change hover:bg-lime-highlight focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>Join the Collective</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
