import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, Code2, FolderGit2 } from 'lucide-react';
import { EmptyStatePanel } from '@/components/ui/EmptyStatePanel';
import { FilterBar } from '@/components/ui/FilterBar';
import { InnerHero } from '@/components/ui/InnerHero';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { PageClosingBanner } from '@/components/ui/PageClosingBanner';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EngineeringEcosystemSvg } from '@/components/visualizations/EngineeringEcosystemSvg';
import { ExplodedStackSvg } from '@/components/visualizations/ExplodedStackSvg';
import {
  explorerProjectSlots,
  flagshipProjectSlot,
  projectCategoryOptions,
} from '@/data/projects';
import { PROJECTS_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { ProjectCategory } from '@/types/content';
import { cn } from '@/utils/cn';
import { filterProjects } from '@/utils/filters';

const categoryLabels: Record<ProjectCategory, string> = {
  web: 'WEB DEVELOPMENT',
  ai: 'AI & MACHINE LEARNING',
  mobile: 'MOBILE APPLICATIONS',
  devtools: 'DEVELOPER TOOLS',
  opensource: 'OPEN SOURCE',
  other: 'OTHER',
};

const categoryAccent: Record<ProjectCategory, string> = {
  web: 'text-primary',
  ai: 'text-cyan-rim',
  mobile: 'text-lime-highlight',
  devtools: 'text-lime-highlight',
  opensource: 'text-primary',
  other: 'text-on-surface-variant',
};

export function ProjectsHeroSection() {
  return (
    <InnerHero
      headingId="projects-hero-heading"
      eyebrow="PROJECTS // THE INNOVATION LAB"
      titleTop="Ideas into code."
      titleAccent="Code into impact."
      description="From ambitious experiments to real-world solutions. Discover what the next generation of developers is building at DSPMU."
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
          title="Built to make a difference."
          headingId="flagship-heading"
          choreographed
          signalTrace={headerPhase === 'revealing'}
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              FLAGSHIP ENGINEERING CASE STUDY
            </span>
          }
        />
      </div>

      <article
        ref={cardRef}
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
            src={flagshipProjectSlot.imageSrc}
            alt={flagshipProjectSlot.title}
            aspect="16/10"
            placeholderLabel="FLAGSHIP APPLICATION / ARCHITECTURE SLOT"
            placeholderSublabel={
              flagshipProjectSlot.architectureNote ??
              '16:10 Interactive System Preview Frame'
            }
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
            className="h-full"
          />
        </div>

        <div className="lg:col-span-5 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <div className="e3-proj-meta flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-xs text-primary uppercase">
                {categoryLabels[flagshipProjectSlot.category]}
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

            {/* Problem & Solution */}
            <div className="e3-proj-summary flex flex-col gap-gutter-sm border-y border-outline py-gutter-md">
              {flagshipProjectSlot.problemStatement ? (
                <div>
                  <span className="font-mono text-mono-xs text-cyan-rim uppercase block">
                    PROBLEM STATEMENT
                  </span>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty mt-0.5">
                    {flagshipProjectSlot.problemStatement}
                  </p>
                </div>
              ) : null}

              {flagshipProjectSlot.engineeringSolution ? (
                <div>
                  <span className="font-mono text-mono-xs text-primary uppercase block">
                    ENGINEERING SOLUTION
                  </span>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty mt-0.5">
                    {flagshipProjectSlot.engineeringSolution}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Key Capabilities */}
            {flagshipProjectSlot.keyCapabilities &&
            flagshipProjectSlot.keyCapabilities.length > 0 ? (
              <div className="e3-proj-summary">
                <span className="font-mono text-mono-xs text-on-surface-variant uppercase block mb-gutter-xs">
                  KEY CAPABILITIES
                </span>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-on-surface-variant">
                  {flagshipProjectSlot.keyCapabilities.map((cap) => (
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
              {flagshipProjectSlot.techStack.map((tag, idx) => (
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
                  className="e3-proj-action e3-proj-action-1 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-surface-container border border-outline-strong text-on-surface font-label text-label-md rounded-sm hover:border-primary hover:text-primary transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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

              {flagshipProjectSlot.liveDemoUrl ? (
                <a
                  href={flagshipProjectSlot.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onAnimationEnd={
                    cardPhase === 'revealing' ? () => onCardComplete() : undefined
                  }
                  className="e3-proj-action e3-proj-action-2 inline-flex items-center gap-gutter-xs px-4 py-2.5 bg-primary text-on-primary font-label text-label-md rounded-sm hover:bg-lime-highlight transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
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
  const [activeCategory, setActiveCategory] = useState<'all' | ProjectCategory>(
    'all'
  );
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

  const filtered = filterProjects(explorerProjectSlots, activeCategory);

  const handleCategoryChange = (id: 'all' | ProjectCategory) => {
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
          eyebrow="02 // BUILD ARCHIVE"
          title="Explore what we build."
          headingId="explorer-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => onHeaderComplete() : undefined
          }
          rightSlot={
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              FILTER BY DOMAIN
            </span>
          }
        />
      </div>

      <FilterBar
        label="Project Categories"
        options={projectCategoryOptions}
        activeId={activeCategory}
        onSelect={handleCategoryChange}
      />

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {hasFiltered
          ? `Showing ${filtered.length} ${filtered.length === 1 ? 'project' : 'projects'}`
          : ''}
      </div>

      {filtered.length === 0 ? (
        <EmptyStatePanel
          eyebrow="NO PROJECTS IN THIS DOMAIN"
          message="No verified student builds are listed under this category yet."
          icon={<FolderGit2 className="w-5 h-5" aria-hidden="true" />}
          resetLabel="Show All Projects"
          onReset={() => handleCategoryChange('all')}
        />
      ) : (
        <div
          ref={gridRef}
          data-reveal={effectiveGridPhase}
          data-reveal-group="projects-page-explorer-grid"
          onFocusCapture={onGridFocus}
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
        >
          {filtered.map((project, idx) => {
            const isWide = idx % 3 === 0;
            const accent = categoryAccent[project.category];
            const cardStyle = {
              '--grid-card-delay': `${
                Math.min(idx, 3) * PROJECTS_PAGE_TIMING.cardStaggerDesktopMs
              }ms`,
            } as CSSProperties;

            if (isWide) {
              return (
                <article
                  key={project.id}
                  style={cardStyle}
                  onAnimationEnd={
                    effectiveGridPhase === 'revealing' &&
                    idx === filtered.length - 1
                      ? () => onGridComplete()
                      : undefined
                  }
                  data-interactive={
                    project.githubUrl || project.liveDemoUrl ? 'true' : 'false'
                  }
                  className={cn(
                    'e3-grid-card lg:col-span-7 group bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12 transition-colors duration-[220ms]',
                    (project.githubUrl || project.liveDemoUrl) &&
                      'hover:border-primary'
                  )}
                >
                  <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-outline">
                    <MediaFrame
                      src={project.imageSrc}
                      alt={project.title}
                      aspect="auto"
                      placeholderLabel="SCREENSHOT SLOT"
                      placeholderKind="screen"
                      cornerAccent="primary"
                      choreographed
                      className="min-h-48 sm:h-full"
                    />
                  </div>
                  <div className="sm:col-span-7 p-gutter-lg flex flex-col justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-sm">
                      <span className={cn('font-mono text-mono-xs uppercase', accent)}>
                        {categoryLabels[project.category]}
                      </span>
                      <h3 className="font-display text-title-md text-on-surface">
                        {project.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        {project.summary}
                      </p>
                      <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                        {project.techStack.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 bg-surface-container border border-outline font-mono text-mono-xs text-on-surface-variant rounded-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-gutter-sm border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-xs text-on-surface-variant">
                        {project.contributors[0] ?? 'Contributors pending'}
                      </span>

                      <div className="flex items-center gap-gutter-md">
                        {project.githubUrl ? (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label text-label-md text-on-surface hover:text-primary transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                          >
                            Repository
                          </a>
                        ) : (
                          <span className="font-mono text-mono-xs text-on-surface-variant">
                            Repo pending
                          </span>
                        )}

                        {project.liveDemoUrl ? (
                          <a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/link inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:text-lime-highlight transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={project.id}
                style={cardStyle}
                onAnimationEnd={
                  effectiveGridPhase === 'revealing' &&
                  idx === filtered.length - 1
                    ? () => onGridComplete()
                    : undefined
                }
                data-interactive={
                  project.githubUrl || project.liveDemoUrl ? 'true' : 'false'
                }
                className={cn(
                  'e3-grid-card lg:col-span-5 group bg-surface-container-low border border-outline rounded-sm overflow-hidden flex flex-col justify-between transition-colors duration-[220ms]',
                  (project.githubUrl || project.liveDemoUrl) &&
                    'hover:border-cyan-rim'
                )}
              >
                <MediaFrame
                  src={project.imageSrc}
                  alt={project.title}
                  aspect="video"
                  placeholderLabel="SCREENSHOT SLOT"
                  placeholderKind="screen"
                  cornerAccent="cyan"
                  choreographed
                  className="border-b border-outline"
                />
                <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className={cn('font-mono text-mono-xs uppercase', accent)}>
                      {categoryLabels[project.category]}
                    </span>
                    <h3 className="font-display text-title-md text-on-surface">
                      {project.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-gutter-sm border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-xs text-on-surface-variant">
                      {project.githubUrl ? 'Open Source Repo' : 'Repo pending'}
                    </span>
                    <span className="font-mono text-mono-xs text-on-surface-variant">
                      {project.liveDemoUrl ? 'Live Demo' : 'No Live Demo'}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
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
