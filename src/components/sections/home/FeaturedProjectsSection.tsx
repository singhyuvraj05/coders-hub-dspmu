import type { CSSProperties } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { WebsiteViewCard } from '@/components/ui/WebsiteViewCard';
import { LinkButton } from '@/components/ui/Button';
import { InterruptedRule } from '@/components/ui/InterruptedRule';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { flagshipProject, websiteViews } from '@/data/projects';
import { PROJECTS_SECTION_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';

export function FeaturedProjectsSection() {
  const [directory, gallery] = websiteViews;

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
              <span>Explore Projects</span>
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
            src={flagshipProject.imageSrc}
            alt={flagshipProject.title}
            aspect="16/10"
            fit="contain"
            placeholderLabel="Website preview"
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
            className="h-full !bg-surface"
          />
        </div>

        <div className="lg:col-span-5 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="e3-proj-meta flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-xs text-primary uppercase">
                FEATURED BUILD
              </span>
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                {flagshipProject.cohort ?? 'Cohort pending'}
              </span>
            </div>

            <h3 className="type-headline-fluid text-on-surface overflow-hidden pb-1 -mb-1">
              <span className="e3-proj-title block">
                {flagshipProject.title}
              </span>
            </h3>

            <p className="e3-proj-summary font-body text-body-md text-on-surface-variant text-pretty">
              {flagshipProject.summary}
            </p>

            {/* Tech Stack Tags (short precise stagger) */}
            <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
              {flagshipProject.techStack.map((tag, idx) => (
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
                DEVELOPER
              </span>
              <span className="font-body text-body-md text-on-surface text-right">
                {flagshipProject.contributors.join(', ')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {flagshipProject.githubUrl ? (
                <a
                  href={flagshipProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="e3-proj-action e3-proj-action-1 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-surface-container border border-outline-strong text-on-surface font-label text-label-md rounded-sm transition-colors duration-state-change hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Code2 className="w-4 h-4" aria-hidden="true" />
                  <span>Club GitHub</span>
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
                  <span>View case study</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </article>

      <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
        {directory && (
          <article
            ref={alphaRef}
            data-reveal={alphaPhase}
            data-reveal-group="projects-alpha"
            onFocusCapture={onAlphaFocusCapture}
            className="e3-proj-card e3-proj-alpha"
            onAnimationEnd={alphaPhase === 'revealing' ? () => onAlphaRevealComplete() : undefined}
          >
            <WebsiteViewCard view={directory} />
          </article>
        )}
        {gallery && (
          <article
            ref={betaRef}
            data-reveal={betaPhase}
            data-reveal-group="projects-beta"
            style={betaStyle}
            onFocusCapture={onBetaFocusCapture}
            className="e3-proj-card e3-proj-beta"
            onAnimationEnd={betaPhase === 'revealing' ? () => onBetaRevealComplete() : undefined}
          >
            <WebsiteViewCard view={gallery} />
          </article>
        )}
      </div>
    </section>
  );
}
