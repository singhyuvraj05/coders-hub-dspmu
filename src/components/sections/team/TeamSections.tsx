import { useState } from 'react';
import { Users } from 'lucide-react';
import { EmptyStatePanel } from '@/components/ui/EmptyStatePanel';
import { FilterBar } from '@/components/ui/FilterBar';
import { InnerHero } from '@/components/ui/InnerHero';
import { MemberProfileCard } from '@/components/ui/MemberProfileCard';
import { PageClosingBanner } from '@/components/ui/PageClosingBanner';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TeamCollaborationTopologySvg } from '@/components/visualizations/TeamCollaborationTopologySvg';
import { TeamHeroTopologySvg } from '@/components/visualizations/TeamHeroTopologySvg';
import {
  facultyCoordinators,
  founders,
  teamFilterOptions,
  teamRoster,
} from '@/data/team';
import { TEAM_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { TeamTrack } from '@/types/content';
import { filterTeamMembers } from '@/utils/filters';

export function TeamHeroSection() {
  return (
    <InnerHero
      eyebrow="TEAM // THE HUMAN ARCHITECTURE"
      titleTop="Different minds."
      titleAccent="One collective."
      description={
        "Behind every line of code, every event and every breakthrough are the faculty mentors, student coordinators, and builders who make Coder's\u00a0Hub\u00a0DSPMU possible."
      }
      headingId="team-hero-heading"
      align="start"
      rightSlot={<TeamHeroTopologySvg />}
      choreographed
      heroMotionId="team-page-hero"
    />
  );
}

export function GuidanceLeadershipSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: headerFocus,
    onRevealComplete: headerDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'team-page-leadership-header',
    triggerLineRatio: 0.85,
  });

  const {
    ref: facultyLabelRef,
    phase: facultyLabelPhase,
    onFocusCapture: facultyLabelFocus,
    onRevealComplete: facultyLabelDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'team-page-faculty-label',
    triggerLineRatio: 0.85,
  });

  const {
    ref: leadsLabelRef,
    phase: leadsLabelPhase,
    onFocusCapture: leadsLabelFocus,
    onRevealComplete: leadsLabelDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'team-page-leads-label',
    triggerLineRatio: 0.85,
  });

  return (
    <section
      aria-labelledby="leadership-heading"
      className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="team-page-leadership-header"
        onFocusCapture={headerFocus}
      >
        <SectionHeader
          eyebrow="01 // OUR FOUNDERS"
          title="The people who started it."
          headingId="leadership-heading"
          rightLabel="FOUNDERS"
          choreographed
          signalTrace
          onHeadlineAnimationEnd={
            headerPhase === 'revealing' ? () => headerDone() : undefined
          }
        />
      </div>

      {facultyCoordinators.some(member => !member.isPlaceholder) && (
        <div className="flex flex-col gap-gutter-lg">
          <div
            ref={facultyLabelRef}
            data-reveal={facultyLabelPhase}
            data-reveal-group="team-page-faculty-label"
            onFocusCapture={facultyLabelFocus}
            className="flex items-center gap-gutter-sm"
          >
            <span
              aria-hidden="true"
              className="e3-tp-rule w-4 h-0.5 bg-cyan-rim origin-left"
            />
            <h3
              onAnimationEnd={
                facultyLabelPhase === 'revealing'
                  ? () => facultyLabelDone()
                  : undefined
              }
              className="e3-tp-label font-mono text-mono-sm text-cyan-rim uppercase"
            >
              FACULTY COORDINATORS
            </h3>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-xl items-stretch">
            {facultyCoordinators.filter(member => !member.isPlaceholder).map((member, idx) => (
              <MemberProfileCard
                key={member.id}
                member={member}
                variant="faculty"
                choreographed
                revealId={`team-page-faculty-${member.id}`}
                desktopDelayMs={(idx % 2) * TEAM_PAGE_TIMING.cardStaggerDesktopMs}
              />
            ))}
          </div>
        </div>

      )}
      {/* Founders */}
      <div className="pt-gutter-xl border-t border-outline flex flex-col gap-gutter-lg">
        <div
          ref={leadsLabelRef}
          data-reveal={leadsLabelPhase}
          data-reveal-group="team-page-leads-label"
          onFocusCapture={leadsLabelFocus}
          className="flex items-center gap-gutter-sm"
        >
          <span
            aria-hidden="true"
            className="e3-tp-rule w-4 h-0.5 bg-primary origin-left"
          />
          <h3
            onAnimationEnd={
              leadsLabelPhase === 'revealing'
                ? () => leadsLabelDone()
                : undefined
            }
            className="e3-tp-label font-mono text-mono-sm text-primary uppercase"
          >
            FOUNDING TEAM
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {founders.map((member, idx) => (
            <MemberProfileCard
              key={member.id}
              member={member}
              variant="leadership"
              choreographed
              revealId={`team-page-lead-${member.id}`}
              desktopDelayMs={(idx % 3) * TEAM_PAGE_TIMING.cardStaggerDesktopMs}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface TeamDirectoryAndTopologyProps {
  initialTrack?: 'all' | TeamTrack;
}

export function TeamDirectoryAndTopology({
  initialTrack = 'all',
}: TeamDirectoryAndTopologyProps) {
  const [activeTrack, setActiveTrack] = useState<'all' | TeamTrack>(
    initialTrack
  );
  const [hasFiltered, setHasFiltered] = useState(initialTrack !== 'all');
  const filteredMembers = filterTeamMembers(teamRoster, activeTrack);

  const {
    ref: directoryHeaderRef,
    phase: directoryHeaderPhase,
    onFocusCapture: directoryHeaderFocus,
    onRevealComplete: directoryHeaderDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'team-page-directory-header',
    triggerLineRatio: 0.85,
  });

  const {
    ref: collectiveHeaderRef,
    phase: collectiveHeaderPhase,
    onFocusCapture: collectiveHeaderFocus,
    onRevealComplete: collectiveHeaderDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'team-page-collective-header',
    triggerLineRatio: 0.85,
  });

  const handleTrackChange = (nextTrack: 'all' | TeamTrack) => {
    setHasFiltered(true);
    setActiveTrack(nextTrack);
  };

  return (
    <>
      <section
        aria-labelledby="directory-heading"
        className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
      >
        <div
          ref={directoryHeaderRef}
          data-reveal={directoryHeaderPhase}
          data-reveal-group="team-page-directory-header"
          onFocusCapture={directoryHeaderFocus}
        >
          <SectionHeader
            eyebrow="02 // THE BUILDERS"
            title="The people behind the code."
            headingId="directory-heading"
            rightLabel="FILTER BY TEAM"
            choreographed
            signalTrace
            onHeadlineAnimationEnd={
              directoryHeaderPhase === 'revealing'
                ? () => directoryHeaderDone()
                : undefined
            }
          />
        </div>

        <FilterBar
          label="Team Categories"
          options={teamFilterOptions}
          activeId={activeTrack}
          onSelect={handleTrackChange}
        />

        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {hasFiltered
            ? `Showing ${filteredMembers.length} ${filteredMembers.length === 1 ? 'team member' : 'team members'}`
            : ''}
        </div>

        {filteredMembers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {filteredMembers.map((member, idx) => (
              <MemberProfileCard
                key={member.id}
                member={member}
                variant="roster"
                choreographed
                revealId={`team-page-member-${member.id}`}
                desktopDelayMs={(idx % 4) * TEAM_PAGE_TIMING.cardStaggerDesktopMs}
                forceRevealed={hasFiltered}
              />
            ))}
          </div>
        ) : (
          <EmptyStatePanel
            eyebrow="DIRECTORY FILTER // NO MATCHES"
            message="No team members match the selected group yet."
            icon={<Users className="w-6 h-6" aria-hidden="true" />}
            onReset={() => handleTrackChange('all')}
          />
        )}
      </section>

      <section
        aria-labelledby="collective-heading"
        className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
      >
        <div
          ref={collectiveHeaderRef}
          data-reveal={collectiveHeaderPhase}
          data-reveal-group="team-page-collective-header"
          onFocusCapture={collectiveHeaderFocus}
        >
          <SectionHeader
            eyebrow="03 // CONNECTED BY PURPOSE"
            title="Many teams. One mission."
            headingId="collective-heading"
            rightLabel="COLLABORATIVE TOPOLOGY"
            choreographed
            signalTrace
            onHeadlineAnimationEnd={
              collectiveHeaderPhase === 'revealing'
                ? () => collectiveHeaderDone()
                : undefined
            }
          />
        </div>

        <TeamCollaborationTopologySvg onSelectTrack={handleTrackChange} />

        <PageClosingBanner
          eyebrow="JOIN THE COLLECTIVE"
          title="The next great mind could be yours."
          description="Bring your curiosity, share your skills and become part of a community that builds together."
          secondaryCta={{ label: 'Explore Our Projects', to: '/projects' }}
          primaryCta={{ label: "Join Coder's Hub", to: '/join' }}
          choreographed
          bannerId="team-page-closing-banner"
        />
      </section>
    </>
  );
}
