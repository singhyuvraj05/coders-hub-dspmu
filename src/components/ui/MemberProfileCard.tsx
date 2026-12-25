import type { CSSProperties, FocusEventHandler, RefObject } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { TEAM_PAGE_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { RevealPhase } from '@/motion/scrollReveal';
import type { TeamMember } from '@/types/content';
import { cn } from '@/utils/cn';

const trackStyle: Record<
  TeamMember['track'],
  {
    label: string;
    textClass: string;
    hoverBorderClass: string;
    corner: 'primary' | 'cyan' | 'lime';
  }
> = {
  faculty: {
    label: 'FACULTY // MENTOR',
    textClass: 'text-cyan-rim',
    hoverBorderClass: 'hover:border-cyan-rim',
    corner: 'cyan',
  },
  leadership: {
    label: 'FOUNDING TEAM',
    textClass: 'text-primary',
    hoverBorderClass: 'hover:border-primary',
    corner: 'primary',
  },
  core: {
    label: 'CORE COMMITTEE',
    textClass: 'text-primary',
    hoverBorderClass: 'hover:border-primary',
    corner: 'primary',
  },
  technical: {
    label: 'TECHNICAL TEAM',
    textClass: 'text-cyan-rim',
    hoverBorderClass: 'hover:border-cyan-rim',
    corner: 'cyan',
  },
  events: {
    label: 'EVENT MANAGEMENT',
    textClass: 'text-lime-highlight',
    hoverBorderClass: 'hover:border-lime-highlight',
    corner: 'lime',
  },
  management: {
    label: 'MANAGEMENT',
    textClass: 'text-lime-highlight',
    hoverBorderClass: 'hover:border-lime-highlight',
    corner: 'lime',
  },
  other: {
    label: 'OTHER TEAMS',
    textClass: 'text-primary',
    hoverBorderClass: 'hover:border-primary',
    corner: 'primary',
  },
  media: {
    label: 'MEDIA',
    textClass: 'text-primary',
    hoverBorderClass: 'hover:border-primary',
    corner: 'primary',
  },
};

function ProfileLinksBar({ member }: { member: TeamMember }) {
  const hasLinks = Boolean(
    member.linkedinUrl || member.githubUrl || member.profileUrl
  );

  if (!hasLinks && !member.isPlaceholder) return null;
  if (!hasLinks) {
    return (
      <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-gutter-sm">
        <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
          {member.isPlaceholder ? 'PROFILE LINKS PENDING' : 'PUBLIC LINKS UNAVAILABLE'}
        </span>
      </div>
    );
  }

  return (
    <div className="pt-gutter-sm border-t border-outline flex flex-wrap items-center gap-gutter-md">
      {member.linkedinUrl ? (
        <a
          href={member.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-center gap-gutter-xs font-mono text-mono-xs text-on-surface-variant hover:text-primary uppercase transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          <span>LinkedIn</span>
          <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
        </a>
      ) : null}
      {member.githubUrl ? (
        <a
          href={member.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-center gap-gutter-xs font-mono text-mono-xs text-on-surface-variant hover:text-primary uppercase transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          <span>GitHub</span>
          <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
        </a>
      ) : null}
      {member.profileUrl ? (
        <a
          href={member.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-center gap-gutter-xs font-mono text-mono-xs text-on-surface-variant hover:text-cyan-rim uppercase transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          <span>{member.track === 'faculty' ? 'Faculty Profile' : 'Profile'}</span>
          <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

interface MemberProfileCardProps {
  member: TeamMember;
  variant?: 'faculty' | 'leadership' | 'roster';
  className?: string;
  /** Opt-in Phase E3.4B per-card editorial portrait choreography. */
  choreographed?: boolean;
  revealId?: string;
  desktopDelayMs?: number;
  /** Forces immediate settled display (e.g., after directory filtering). */
  forceRevealed?: boolean;
}

interface MemberCardViewProps {
  member: TeamMember;
  variant: 'faculty' | 'leadership' | 'roster';
  className?: string;
  choreographed: boolean;
  revealId?: string;
  cardRef?: RefObject<HTMLElement | null>;
  revealPhase?: RevealPhase;
  onFocusCapture?: FocusEventHandler<HTMLElement>;
  onRevealComplete?: () => void;
  styleVars?: CSSProperties;
}

function MemberCardView({
  member,
  variant,
  className,
  choreographed,
  revealId,
  cardRef,
  revealPhase,
  onFocusCapture,
  onRevealComplete,
  styleVars,
}: MemberCardViewProps) {
  const style = trackStyle[member.track];
  const hasLinks = Boolean(
    member.linkedinUrl || member.githubUrl || member.profileUrl
  );
  const showAperture = choreographed && revealPhase === 'revealing';
  const seamColor =
    style.corner === 'cyan'
      ? 'rgba(34, 211, 238, 0.45)'
      : style.corner === 'lime'
        ? 'rgba(181, 255, 77, 0.45)'
        : 'rgba(0, 229, 153, 0.45)';

  const apertureSlot = showAperture ? (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <div
        className="e3-tp-aperture w-full h-full origin-top"
        style={{ borderBottomColor: seamColor }}
      />
    </div>
  ) : undefined;

  if (variant === 'faculty') {
    return (
      <article
        ref={cardRef}
        data-reveal={choreographed ? revealPhase : undefined}
        data-reveal-group={choreographed ? revealId : undefined}
        data-has-photo={member.portraitSrc ? 'true' : undefined}
        data-interactive={hasLinks ? 'true' : 'false'}
        onFocusCapture={onFocusCapture}
        style={styleVars}
        className={cn(
          'bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12 transition-colors duration-[220ms]',
          hasLinks && style.hoverBorderClass,
          choreographed && 'e3-tp-card',
          className
        )}
      >
        <MediaFrame
          src={member.portraitSrc}
          alt={member.name}
          aspect="4/5"
          placeholderLabel="PORTRAIT PENDING"
          placeholderKind="portrait"
        initials={!member.portraitSrc && !member.isPlaceholder ? member.name.split(/\s+/).map(word => word[0]).join('').toUpperCase() : undefined}
          cornerAccent="cyan"
          choreographed={choreographed}
          overlaySlot={apertureSlot}
          className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-outline"
        />
        <div className="sm:col-span-7 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span
              className={cn(
                'font-mono text-mono-xs text-cyan-rim uppercase',
                choreographed && 'e3-tp-meta'
              )}
            >
              {member.department ?? 'DEPARTMENT PENDING'}
            </span>
            <h4
              className={cn(
                'type-headline-fluid text-on-surface',
                choreographed && 'e3-tp-name'
              )}
            >
              {member.name}
            </h4>
            <p
              onAnimationEnd={
                showAperture ? () => onRevealComplete?.() : undefined
              }
              className={cn(
                'font-body text-body-md text-on-surface-variant text-pretty',
                choreographed && 'e3-tp-role'
              )}
            >
              {member.role}
            </p>
          </div>
          <div className={cn(choreographed && 'e3-tp-links')}>
            <ProfileLinksBar member={member} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      ref={cardRef}
      data-reveal={choreographed ? revealPhase : undefined}
      data-reveal-group={choreographed ? revealId : undefined}
      data-has-photo={member.portraitSrc ? 'true' : undefined}
      data-interactive={hasLinks ? 'true' : 'false'}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className={cn(
        'group bg-surface-container-low border rounded-sm overflow-hidden flex flex-col justify-between transition-colors duration-[220ms]',
        variant === 'leadership' ? 'border-outline-strong' : 'border-outline',
        hasLinks && style.hoverBorderClass,
        choreographed && 'e3-tp-card',
        className
      )}
    >
      <MediaFrame
        src={member.portraitSrc}
        alt={member.name}
        aspect="4/5"
        placeholderLabel="PORTRAIT PENDING"
        placeholderKind="portrait"
        initials={!member.portraitSrc && !member.isPlaceholder ? member.name.split(/\s+/).map(word => word[0]).join('').toUpperCase() : undefined}
        cornerAccent={style.corner}
        allCorners={variant === 'leadership'}
        choreographed={choreographed}
        overlaySlot={apertureSlot}
        className="border-b border-outline"
      />
      <div className="p-gutter-lg flex flex-col justify-between gap-gutter-md grow">
        <div className="flex flex-col gap-gutter-xs">
          <span
            className={cn(
              'font-mono text-mono-xs uppercase',
              style.textClass,
              choreographed && 'e3-tp-meta'
            )}
          >
            {variant === 'leadership'
              ? member.department ?? style.label
              : style.label}
          </span>
          <h3
            className={cn(
              'font-display text-title-md text-on-surface',
              choreographed && 'e3-tp-name'
            )}
          >
            {member.name}
          </h3>
          <p
            onAnimationEnd={
              showAperture ? () => onRevealComplete?.() : undefined
            }
            className={cn(
              'font-body text-body-md text-on-surface-variant text-pretty',
              choreographed && 'e3-tp-role'
            )}
          >
            {member.role}
          </p>
          {member.bio && <p className="font-body text-body-sm text-on-surface-variant text-pretty">{member.bio}</p>}
        </div>
        <div className={cn(choreographed && 'e3-tp-links')}>
          <ProfileLinksBar member={member} />
        </div>
      </div>
    </article>
  );
}

function ChoreographedMemberCard({
  member,
  variant = 'roster',
  className,
  revealId,
  desktopDelayMs = 0,
  forceRevealed = false,
}: Omit<MemberProfileCardProps, 'choreographed' | 'revealId'> & {
  revealId: string;
}) {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      triggerLineRatio: TEAM_PAGE_TIMING.cardTriggerLineRatio,
    });

  const effectivePhase: RevealPhase = forceRevealed ? 'revealed' : phase;
  const styleVars = {
    '--tp-delay-desktop': `${desktopDelayMs}ms`,
    '--tp-delay-mobile': '0ms',
  } as CSSProperties;

  return (
    <MemberCardView
      member={member}
      variant={variant}
      className={className}
      choreographed
      revealId={revealId}
      cardRef={ref}
      revealPhase={effectivePhase}
      onFocusCapture={onFocusCapture}
      onRevealComplete={onRevealComplete}
      styleVars={styleVars}
    />
  );
}

export function MemberProfileCard({
  member,
  variant = 'roster',
  className,
  choreographed = false,
  revealId,
  desktopDelayMs = 0,
  forceRevealed = false,
}: MemberProfileCardProps) {
  if (choreographed && revealId) {
    return (
      <ChoreographedMemberCard
        member={member}
        variant={variant}
        className={className}
        revealId={revealId}
        desktopDelayMs={desktopDelayMs}
        forceRevealed={forceRevealed}
      />
    );
  }

  return (
    <MemberCardView
      member={member}
      variant={variant}
      className={className}
      choreographed={false}
    />
  );
}
