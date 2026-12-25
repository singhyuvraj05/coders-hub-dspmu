import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WebsiteViewCard } from '@/components/ui/WebsiteViewCard';
import { FilterBar } from '@/components/ui/FilterBar';
import { InnerHero } from '@/components/ui/InnerHero';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { PageClosingBanner } from '@/components/ui/PageClosingBanner';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EngineeringEcosystemSvg } from '@/components/visualizations/EngineeringEcosystemSvg';
import { ExplodedStackSvg } from '@/components/visualizations/ExplodedStackSvg';
import {
  flagshipProject as project,
  websiteViews,
  viewOptions,
  type ViewFilter,
} from '@/data/projects';
import { PROJECTS_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';

const categoryLabels: Record<typeof project.category, string> = {
  web: 'WEB DEVELOPMENT',
  ai: 'AI & MACHINE LEARNING',
  mobile: 'MOBILE APPLICATIONS',
  devtools: 'DEVELOPER TOOLS',
  opensource: 'OPEN SOURCE',
  other: 'OTHER',
};

export function ProjectsHeroSection() {
  return (
    <InnerHero
      headingId="projects-hero-heading"
      eyebrow="PROJECTS // THE INNOVATION LAB"
      titleTop="Ideas into code."
      titleAccent="Code into impact."
      description="See how the club website connects student profiles, campus events and photo albums."
      align="start"
      choreographed
      heroMotionId="projects-page-hero"
      rightSlot={<ExplodedStackSvg />}
    />
  );
}

export function FlagshipProjectShowcaseSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'projects-page-flagship-header',
    triggerLineRatio: 0.85,
  });

  const {
    ref: cardRef,
    phase: cardPhase,
    onFocusCapture: onCardFocus,
    onRevealComplete: onCardComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'projects-page-flagship',
    triggerLineRatio: 0.84,
  });

  return (
    <section
      aria-labelledby="flagship-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="projects-page-flagship-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow="01 // FEATURED BUILD"
          title="A home for the club."
          headingId="flagship-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              WEBSITE CASE STUDY
            </span>
          }
        />
      </div>

      <article
        ref={cardRef}
        data-interactive={project.githubUrl || project.liveDemoUrl ? 'true' : 'false'}
        data-reveal={cardPhase}
        data-reveal-group="projects-page-flagship"
        onFocusCapture={onCardFocus}
        style={
          {
            '--proj-sweep-delay': '260ms',
            '--proj-sweep-duration': '680ms',
          } as CSSProperties
        }
        className="e3-proj-card e3-proj-flagship grid grid-cols-1 lg:grid-cols-12 bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden"
      >
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-outline">
          <MediaFrame
            src={project.imageSrc}
            alt={project.title}
            aspect="16/10"
            fit="contain"
            placeholderLabel="Website preview"
            placeholderKind="screen"
            cornerAccent="primary"
            allCorners
            choreographed
            overlaySlot={
              cardPhase === 'revealing' ? (
                <div
                  aria-hidden="true"
                  className="e3-proj-sweep pointer-events-none absolute inset-0"
                />
              ) : null
            }
            className="h-full !bg-surface"
          />
        </div>

        <div className="lg:col-span-5 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <div className="e3-proj-meta flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-xs text-primary uppercase">
                {categoryLabels[project.category]}
              </span>
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                {project.cohort ?? 'Cohort pending'}
              </span>
            </div>

            <h3 className="type-headline-fluid text-on-surface overflow-hidden pb-1 -mb-1">
              <span className="e3-proj-title block">
                {project.title}
              </span>
            </h3>

            {/* Problem & Solution */}
            <div className="e3-proj-summary flex flex-col gap-gutter-sm border-y border-outline py-gutter-md">
              {project.problemStatement ? (
                <div>
                  <span className="font-mono text-mono-xs text-cyan-rim uppercase block">
                    THE QUESTION
                  </span>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty mt-0.5">
                    {project.problemStatement}
                  </p>
                </div>
              ) : null}

              {project.engineeringSolution ? (
                <div>
                  <span className="font-mono text-mono-xs text-primary uppercase block">
                    HOW IT WORKS
                  </span>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty mt-0.5">
                    {project.engineeringSolution}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Key Capabilities */}
            {project.keyCapabilities &&
            project.keyCapabilities.length > 0 ? (
              <div className="e3-proj-summary">
                <span className="font-mono text-mono-xs text-on-surface-variant uppercase block mb-gutter-xs">
                  FEATURES
                </span>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-on-surface-variant">
                  {project.keyCapabilities.map((cap) => (
                    <li key={cap} className="flex items-center gap-gutter-sm">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-primary shrink-0"
                      />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Stack Tags */}
            <div className="flex flex-wrap gap-gutter-xs">
              {project.techStack.map((tag, idx) => (
                <span
                  key={tag}
                  style={{ '--tag-delay': `${520 + idx * 55}ms` } as CSSProperties}
                  className="e3-proj-tag px-2.5 py-1 bg-surface-container border border-outline font-mono text-mono-xs text-on-surface rounded-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col gap-gutter-md pt-gutter-sm">
            <div
              aria-hidden="true"
              className="e3-proj-divider absolute top-0 inset-x-0 h-px bg-outline origin-left"
            />
            <div className="e3-proj-contrib flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                DEVELOPER
              </span>
              <span className="font-body text-body-md text-on-surface text-right">
                {project.contributors.join(', ')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="e3-proj-action e3-proj-action-1 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-surface-container border border-outline-strong text-on-surface font-label text-label-md rounded-sm hover:border-primary hover:text-primary transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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

              {project.liveDemoUrl ? (
                <Link
                  to={project.liveDemoUrl}
                  onAnimationEnd={
                    cardPhase === 'revealing' ? () => onCardComplete() : undefined
                  }
                  className="e3-proj-action e3-proj-action-2 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-primary text-on-primary font-label text-label-md rounded-sm hover:bg-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>Visit homepage</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <span
                  onAnimationEnd={
                    cardPhase === 'revealing' ? () => onCardComplete() : undefined
                  }
                  className="e3-proj-action e3-proj-action-2 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-surface-container border border-outline text-on-surface-variant font-mono text-mono-xs uppercase rounded-sm"
                >
                  Demo pending
                </span>
              )}
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}

export function ProjectsExplorerSection() {
  const [activeCategory, setActiveCategory] = useState<ViewFilter>('all');
  const [hasFiltered, setHasFiltered] = useState(false);

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'projects-page-explorer-header',
    triggerLineRatio: 0.85,
  });

  // Single grid-level latch: category filter switches are instant with zero replay.
  const {
    ref: gridRef,
    phase: gridPhase,
    onFocusCapture: onGridFocus,
    onRevealComplete: onGridComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'projects-page-explorer-grid',
    triggerLineRatio: 0.84,
  });

  const filtered = websiteViews.filter(
    (view) => activeCategory === 'all' || view.id === activeCategory
  );

  const handleCategoryChange = (id: ViewFilter) => {
    setHasFiltered(true);
    setActiveCategory(id);
  };

  const effectiveGridPhase = hasFiltered ? 'revealed' : gridPhase;

  return (
    <section
      aria-labelledby="explorer-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="projects-page-explorer-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow="02 // FEATURE TOUR"
          title="Inside the website."
          headingId="explorer-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              EXPLORE BY PAGE
            </span>
          }
        />
      </div>

      <FilterBar
        label="Website views"
        options={viewOptions}
        activeId={activeCategory}
        onSelect={handleCategoryChange}
      />

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {hasFiltered
          ? `Showing ${filtered.length} ${filtered.length === 1 ? 'view' : 'views'}`
          : ''}
      </div>

      <div
        ref={gridRef}
        data-reveal={effectiveGridPhase}
        data-reveal-group="projects-page-explorer-grid"
        onFocusCapture={onGridFocus}
        className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-3"
      >
        {filtered.map((view, idx) => (
          <article
            key={view.id}
            className="e3-grid-card"
            style={{
              '--grid-card-delay': `${idx * PROJECTS_PAGE_TIMING.cardStaggerDesktopMs}ms`,
            } as CSSProperties}
            onAnimationEnd={
              effectiveGridPhase === 'revealing' && idx === filtered.length - 1
                ? () => onGridComplete()
                : undefined
            }
          >
            <WebsiteViewCard view={view} />
          </article>
        ))}
      </div>
    </section>
  );
}

export function EngineeringStackSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocus,
    onRevealComplete: onHeaderComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'projects-page-ecosystem-header',
    triggerLineRatio: 0.85,
  });

  return (
    <section
      aria-labelledby="ecosystem-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="projects-page-ecosystem-header"
        onFocusCapture={onHeaderFocus}
      >
        <SectionHeader
          eyebrow="03 // THE ENGINEERING STACK"
          title="Tools change. Curiosity doesn't."
          headingId="ecosystem-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              ILLUSTRATIVE ARCHITECTURE DOMAINS
            </span>
          }
        />
      </div>

      <EngineeringEcosystemSvg />

      <PageClosingBanner
        eyebrow="INNOVATION LAB // OPEN CALL"
        title="Your next build starts here."
        description="Bring an idea, find collaborators and turn your curiosity into something real."
        secondaryCta={{ label: 'Explore Events', to: '/events' }}
        primaryCta={{ label: "Join Coder's Hub", to: '/join' }}
        choreographed
        bannerId="projects-page-closing-banner"
      />
    </section>
  );
}
