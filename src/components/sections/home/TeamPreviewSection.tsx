import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { homeTeamPreviewSlots } from '@/data/team';
import { TEAM_SECTION_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { TeamMember } from '@/types/content';
import { cn } from '@/utils/cn';

const trackBadge: Record<
  TeamMember['track'],
  { label: string; colorClass: string; corner: 'primary' | 'cyan' | 'lime'; accentHex: string }
> = {
  core: {
    label: 'CORE // LEAD',
    colorClass: 'text-primary',
    corner: 'primary',
    accentHex: '#00E599',
  },
  technical: {
    label: 'SYSTEMS // TECH',
    colorClass: 'text-cyan-rim',
    corner: 'cyan',
    accentHex: '#22D3EE',
  },
  events: {
    label: 'EVENTS // OPS',
    colorClass: 'text-lime-highlight',
    corner: 'lime',
    accentHex: '#B5FF4D',
  },
  management: {
    label: 'MANAGEMENT',
    colorClass: 'text-lime-highlight',
    corner: 'lime',
    accentHex: '#B5FF4D',
  },
  other: {
    label: 'DESIGN // WEB',
    colorClass: 'text-primary',
    corner: 'primary',
    accentHex: '#00E599',
  },
  media: {
    label: 'MEDIA',
    colorClass: 'text-primary',
    corner: 'primary',
    accentHex: '#00E599',
  },
  faculty: {
    label: 'FACULTY // MENTOR',
    colorClass: 'text-cyan-rim',
    corner: 'cyan',
    accentHex: '#22D3EE',
  },
  leadership: {
    label: 'LEADERSHIP',
    colorClass: 'text-primary',
    corner: 'primary',
    accentHex: '#00E599',
  },
};

interface TeamPortraitCardProps {
  member: TeamMember;
  idx: number;
}

function TeamPortraitCard({ member, idx }: TeamPortraitCardProps) {
  const badge = trackBadge[member.track];
  const hasLinks = Boolean(
    member.linkedinUrl || member.githubUrl || member.profileUrl
  );
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: `team-member-${member.id}`,
      triggerLineRatio: TEAM_SECTION_TIMING.cardTriggerLineRatio,
    });

  const cardStyle = {
    '--team-delay-desktop': `${idx * TEAM_SECTION_TIMING.cardStaggerDesktopMs}ms`,
    '--team-delay-mobile': '0ms',
    '--team-accent-color': badge.accentHex,
    '--team-track-offset': `${TEAM_SECTION_TIMING.trackOffsetMs}ms`,
    '--team-name-offset': `${TEAM_SECTION_TIMING.nameOffsetMs}ms`,
    '--team-role-offset': `${TEAM_SECTION_TIMING.roleOffsetMs}ms`,
    '--team-role-duration': `${TEAM_SECTION_TIMING.roleDurationMs}ms`,
    '--team-hover-scale': String(TEAM_SECTION_TIMING.maxPortraitHoverScale),
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={phase}
      data-reveal-group={`team-member-${idx}`}
      data-has-photo={member.portraitSrc ? 'true' : 'false'}
      data-interactive={hasLinks ? 'true' : 'false'}
      style={cardStyle}
      onFocusCapture={onFocusCapture}
      className="e3-team-card group bg-surface-container-low border border-outline rounded-sm overflow-hidden flex flex-col"
    >
      <MediaFrame
        src={member.portraitSrc}
        alt={member.name}
        aspect="4/5"
        placeholderLabel="PORTRAIT PENDING"
        placeholderKind="portrait"
        initials={!member.portraitSrc && !member.isPlaceholder ? member.name.split(/\s+/).map(word => word[0]).join('').toUpperCase() : undefined}
        cornerAccent={badge.corner}
        choreographed
        className="border-b border-outline"
      />
      <div className="p-gutter-lg flex flex-col gap-gutter-xs">
        <span
          className={cn(
            'e3-team-track font-mono text-mono-xs uppercase',
            badge.colorClass
          )}
        >
          {badge.label}
        </span>
        <h3 className="e3-team-name font-display text-title-md text-on-surface">
          {member.name}
        </h3>
        <p
          className="e3-team-role font-body text-body-md text-on-surface-variant"
          onAnimationEnd={
            phase === 'revealing'
              ? (event) => {
                  if (event.animationName === 'e3-narrative-enter') {
                    onRevealComplete();
                  }
                }
              : undefined
          }
        >
          {member.role}
        </p>
      </div>
    </article>
  );
}

export function TeamPreviewSection() {
  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocusCapture,
    onRevealComplete: onHeaderRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'team-header',
    triggerLineRatio: TEAM_SECTION_TIMING.headerTriggerLineRatio,
  });

  return (
    <section
      aria-labelledby="team-heading"
      data-section-motion="team"
      className="relative flex flex-col gap-gutter-xl"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="team-header"
        onFocusCapture={onHeaderFocusCapture}
      >
        <SectionHeader
          eyebrow="06 // THE COLLECTIVE"
          title="People behind the code."
          headingId="team-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing'
              ? () => onHeaderRevealComplete()
              : undefined
          }
          rightSlot={
            <LinkButton to="/team" variant="secondary" size="md" className="px-5 py-2.5">
              <span>Meet the Team</span>
              <ArrowUpRight className="e3-header-arrow e7-arrow-ur w-4 h-4" aria-hidden="true" />
            </LinkButton>
          }
        />
      </div>

      {/* 4-Column Editorial Roster (per-card triggered; coordinated 80ms desktop stagger) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
        {homeTeamPreviewSlots.map((member, idx) => (
          <TeamPortraitCard key={member.id} member={member} idx={idx} />
        ))}
      </div>
    </section>
  );
}
