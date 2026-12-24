import type { CSSProperties } from 'react';
import { ArrowUpRight, Code2, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LinkButton } from '@/components/ui/Button';
import { InterruptedRule } from '@/components/ui/InterruptedRule';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { flagshipProjectSlot, supportingProjectSlots } from '@/data/projects';
import { PROJECTS_SECTION_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';

export function FeaturedProjectsSection() {
  const [alphaProject, betaProject] = supportingProjectSlots;

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocusCapture,
    onRevealComplete: onHeaderRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'projects-header',
    triggerLineRatio: PROJECTS_SECTION_TIMING.headerTriggerLineRatio,
  });

  const {
    ref: flagshipRef,
    phase: flagshipPhase,
    onFocusCapture: onFlagshipFocusCapture,
    onRevealComplete: onFlagshipRevealComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'projects-flagship',
    triggerLineRatio: PROJECTS_SECTION_TIMING.flagshipTriggerLineRatio,
  });

  const {
    ref: alphaRef,
    phase: alphaPhase,
    onFocusCapture: onAlphaFocusCapture,
    onRevealComplete: onAlphaRevealComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'projects-alpha',
    triggerLineRatio: PROJECTS_SECTION_TIMING.supportingTriggerLineRatio,
  });

  const {
    ref: betaRef,
    phase: betaPhase,
    onFocusCapture: onBetaFocusCapture,
    onRevealComplete: onBetaRevealComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'projects-beta',
    triggerLineRatio: PROJECTS_SECTION_TIMING.supportingTriggerLineRatio,
  });

  const flagshipStyle = {
    '--proj-sweep-delay': `${PROJECTS_SECTION_TIMING.flagshipSweepDelayMs}ms`,
    '--proj-sweep-duration': `${PROJECTS_SECTION_TIMING.flagshipSweepDurationMs}ms`,
  } as CSSProperties;

  const alphaStyle = {
    '--proj-sweep-delay': `${PROJECTS_SECTION_TIMING.supportingAlphaSweepDelayMs}ms`,
    '--proj-sweep-duration': `${PROJECTS_SECTION_TIMING.supportingAlphaSweepDurationMs}ms`,
  } as CSSProperties;

  const betaStyle = {
    '--proj-delay-desktop': `${PROJECTS_SECTION_TIMING.supportingBetaDesktopDelayMs}ms`,
    '--proj-delay-mobile': '0ms',
  } as CSSProperties;

  return (
    <section
      aria-labelledby="projects-heading"
      data-section-motion="projects"
      className="relative flex flex-col gap-gutter-xl"
    >
      {/* Group 04A: Interrupted divider + masked section heading */}
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="projects-header"
        onFocusCapture={onHeaderFocusCapture}
        className="flex flex-col gap-gutter-xl"
      >
        <InterruptedRule
          leadWidthClass="w-1/4"
          className="mb-gutter-sm"
          animateSignal={headerPhase === 'revealing'}
        />

        <SectionHeader
          eyebrow="04 // STUDENT PROJECTS"
          title="Engineered on campus."
          headingId="projects-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing'
              ? () => onHeaderRevealComplete()
              : undefined
          }
          rightSlot={
            <LinkButton to="/projects" variant="secondary" size="md" className="px-5 py-2.5">
              <span>Explore All Projects</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          }
        />
      </div>

      {/* Group 04B: Flagship Project Case Study (Asymmetric 7 / 5 Engineering Assembly) */}
      <article
        ref={flagshipRef}
        data-reveal={flagshipPhase}
        data-reveal-group="projects-flagship"
        style={flagshipStyle}
        onFocusCapture={onFlagshipFocusCapture}
        className="e3-proj-card e3-proj-flagship grid grid-cols-1 lg:grid-cols-12 bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden"
      >
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-outline">
          <MediaFrame
            src={flagshipProjectSlot.imageSrc}
            alt={flagshipProjectSlot.title}
            aspect="video"
            placeholderLabel="FLAGSHIP APPLICATION PREVIEW SLOT"
            placeholderSublabel="16:9 Interface / System Preview"
            placeholderKind="screen"
            cornerAccent="primary"
            allCorners
            choreographed
            overlaySlot={
              flagshipPhase === 'revealing' ? (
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
            <div className="e3-proj-meta flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-xs text-primary uppercase">
                FLAGSHIP CASE STUDY
              </span>
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                {flagshipProjectSlot.cohort ?? 'Cohort pending'}
              </span>
            </div>

            <h3 className="type-headline-fluid text-on-surface overflow-hidden pb-1 -mb-1">
              <span className="e3-proj-title block">
                {flagshipProjectSlot.title}
              </span>
            </h3>

            <p className="e3-proj-summary font-body text-body-md text-on-surface-variant text-pretty">
              {flagshipProjectSlot.summary}
            </p>

            {/* Tech Stack Tags (short precise stagger) */}
            <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
              {flagshipProjectSlot.techStack.map((tag, idx) => (
                <span
                  key={tag}
                  style={
                    {
                      '--tag-delay': `${
                        PROJECTS_SECTION_TIMING.flagshipTechStartMs +
                        idx * PROJECTS_SECTION_TIMING.flagshipTechStaggerMs
                      }ms`,
                    } as CSSProperties
                  }
                  className="e3-proj-tag px-2.5 py-1 bg-surface-container border border-outline font-mono text-mono-xs text-on-surface rounded-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col gap-gutter-md pt-gutter-md">
            <div
              aria-hidden="true"
              className="e3-proj-divider absolute top-0 inset-x-0 h-px bg-outline origin-left"
            />

            <div className="e3-proj-contrib flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                CONTRIBUTORS
              </span>
              <span className="font-body text-body-md text-on-surface text-right">
                {flagshipProjectSlot.contributors.join(', ')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {flagshipProjectSlot.githubUrl ? (
                <a
                  href={flagshipProjectSlot.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="e3-proj-action e3-proj-action-1 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-surface-container border border-outline-strong text-on-surface font-label text-label-md rounded-sm transition-colors duration-state-change hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Code2 className="w-4 h-4" aria-hidden="true" />
                  <span>GitHub Repository</span>
                </a>
              ) : (
                <span className="e3-proj-action e3-proj-action-1 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-surface-container border border-outline text-on-surface-variant font-mono text-mono-xs uppercase rounded-sm">
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Repository pending</span>
                </span>
              )}

              <div
                className="e3-proj-action e3-proj-action-2"
                onAnimationEnd={
                  flagshipPhase === 'revealing'
                    ? () => onFlagshipRevealComplete()
                    : undefined
                }
              >
                <LinkButton
                  to="/projects"
                  variant="primary"
                  size="sm"
                  className="px-4 py-2.5 text-label-md"
                >
                  <span>View Projects Lab</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Supporting Project Previews (Asymmetric 7 / 5 Split, individually triggered) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {alphaProject ? (
          <article
            ref={alphaRef}
            data-reveal={alphaPhase}
            data-reveal-group="projects-alpha"
            style={alphaStyle}
            onFocusCapture={onAlphaFocusCapture}
            className="e3-proj-card e3-proj-alpha lg:col-span-7 bg-surface-container-low border border-outline rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12"
          >
            <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-outline">
              <MediaFrame
                src={alphaProject.imageSrc}
                alt={alphaProject.title}
                aspect="auto"
                placeholderLabel="SCREENSHOT SLOT"
                placeholderKind="screen"
                cornerAccent="cyan"
                choreographed
                overlaySlot={
                  alphaPhase === 'revealing' ? (
                    <div
                      aria-hidden="true"
                      className="e3-proj-sweep e3-proj-sweep-cyan pointer-events-none absolute inset-0"
                    />
                  ) : null
                }
                className="min-h-48 sm:h-full"
              />
            </div>
            <div className="sm:col-span-7 p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <span className="e3-proj-sub-meta font-mono text-mono-xs text-cyan-rim uppercase">
                  TRACK // SYSTEMS
                </span>
                <h3 className="font-display text-title-md text-on-surface overflow-hidden pb-0.5 -mb-0.5">
                  <span className="e3-proj-sub-title block">
                    {alphaProject.title}
                  </span>
                </h3>
                <p className="e3-proj-sub-summary font-body text-body-md text-on-surface-variant text-pretty">
                  {alphaProject.summary}
                </p>
                <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                  {alphaProject.techStack.map((tag, idx) => (
                    <span
                      key={tag}
                      style={
                        {
                          '--tag-delay': `${
                            350 +
                            idx * PROJECTS_SECTION_TIMING.supportingTechStaggerMs
                          }ms`,
                        } as CSSProperties
                      }
                      className="e3-proj-tag px-2 py-0.5 bg-surface-container border border-outline font-mono text-mono-xs text-on-surface-variant rounded-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="relative pt-gutter-sm flex items-center justify-between gap-gutter-sm"
              >
                <div
                  aria-hidden="true"
                  className="e3-proj-sub-divider absolute top-0 inset-x-0 h-px bg-outline origin-left"
                />
                <span className="e3-proj-sub-foot font-mono text-mono-xs text-on-surface-variant">
                  {alphaProject.contributors[0] ?? 'Contributors pending'}
                </span>
                <Link
                  to="/projects"
                  onAnimationEnd={
                    alphaPhase === 'revealing'
                      ? () => onAlphaRevealComplete()
                      : undefined
                  }
                  className="e3-proj-sub-foot inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-1"
                >
                  <span>Project Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ) : null}

        {betaProject ? (
          <article
            ref={betaRef}
            data-reveal={betaPhase}
            data-reveal-group="projects-beta"
            style={betaStyle}
            onFocusCapture={onBetaFocusCapture}
            className="e3-proj-card e3-proj-beta lg:col-span-5 bg-surface-container-low border border-outline rounded-sm p-gutter-lg flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="e3-proj-beta-meta flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-xs text-lime-highlight uppercase">
                  TRACK // WEB &amp; AI
                </span>
                <Cpu
                  className="e3-proj-cpu w-5 h-5 text-on-surface-variant"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-display text-title-md text-on-surface overflow-hidden pb-0.5 -mb-0.5">
                <span className="e3-proj-beta-title block">
                  {betaProject.title}
                </span>
              </h3>
              <p className="e3-proj-beta-summary font-body text-body-md text-on-surface-variant text-pretty">
                {betaProject.summary}
              </p>
              <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                {betaProject.techStack.map((tag, idx) => (
                  <span
                    key={tag}
                    style={
                      {
                        '--tag-delay': `${
                          250 +
                          idx * PROJECTS_SECTION_TIMING.supportingTechStaggerMs
                        }ms`,
                      } as CSSProperties
                    }
                    className="e3-proj-beta-tag px-2 py-0.5 bg-surface-container border border-outline font-mono text-mono-xs text-on-surface-variant rounded-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative pt-gutter-sm flex items-center justify-between gap-gutter-sm">
              <div
                aria-hidden="true"
                className="e3-proj-beta-divider absolute top-0 inset-x-0 h-px bg-outline origin-left"
              />
              <span className="e3-proj-beta-foot font-mono text-mono-xs text-on-surface-variant">
                {betaProject.contributors[0] ?? 'Contributors pending'}
              </span>
              <Link
                to="/projects"
                onAnimationEnd={
                  betaPhase === 'revealing'
                    ? () => onBetaRevealComplete()
                    : undefined
                }
                className="e3-proj-beta-foot inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm py-1"
              >
                <span>Project Details</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ) : null}
      </div>
    </section>
  );
}
