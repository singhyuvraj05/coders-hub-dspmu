import { useState } from 'react';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { TeamTrack } from '@/types/content';
import { cn } from '@/utils/cn';

type CollabNodeId =
  | 'mission'
  | 'faculty'
  | 'leadership'
  | 'technical'
  | 'events'
  | 'other';

interface CollabNode {
  id: CollabNodeId;
  label: string;
  description: string;
  stroke: string;
  filterTrack?: TeamTrack;
  x: number;
  y: number;
  w: number;
  h: number;
  tx: number;
  ty: number;
}

const collabNodes: CollabNode[] = [
  {
    id: 'mission',
    label: 'ONE MISSION',
    description:
      "All faculty advisors, student leads, engineers, and organizers converge on one shared goal: advancing DSPMU's software engineering culture.",
    stroke: '#00E599',
    x: 560,
    y: 170,
    w: 108,
    h: 108,
    tx: 560,
    ty: 170,
  },
  {
    id: 'faculty',
    label: 'FACULTY GUIDANCE',
    description:
      'Provides academic mentorship, university coordination, and long-term governance continuity across cohorts.',
    stroke: '#22D3EE',
    x: 460,
    y: 24,
    w: 200,
    h: 46,
    tx: 560,
    ty: 52,
  },
  {
    id: 'leadership',
    label: 'STUDENT LEADERSHIP',
    description:
      'Coordinates strategic initiatives, onboarding cycles, and inter-team delivery across semesters.',
    stroke: '#00E599',
    filterTrack: 'core',
    x: 115,
    y: 92,
    w: 210,
    h: 46,
    tx: 220,
    ty: 115,
  },
  {
    id: 'technical',
    label: 'TECHNICAL TEAM',
    description:
      'Leads software builds, code reviews, technical mentoring, and hands-on workshop instruction.',
    stroke: '#00E599',
    filterTrack: 'technical',
    x: 795,
    y: 92,
    w: 210,
    h: 46,
    tx: 900,
    ty: 115,
  },
  {
    id: 'events',
    label: 'EVENT MANAGEMENT',
    description:
      'Plans and executes campus hackathons, CodeJam rounds, technical seminars, and participant logistics.',
    stroke: '#B5FF4D',
    filterTrack: 'events',
    x: 145,
    y: 242,
    w: 210,
    h: 46,
    tx: 250,
    ty: 265,
  },
  {
    id: 'other',
    label: 'OTHER CLUB TEAMS',
    description:
      'Design systems, documentation, photography coverage, and community outreach supporting every release.',
    stroke: '#22D3EE',
    filterTrack: 'other',
    x: 765,
    y: 242,
    w: 210,
    h: 46,
    tx: 870,
    ty: 265,
  },
];

interface TeamCollaborationTopologySvgProps {
  onSelectTrack?: (track: 'all' | TeamTrack) => void;
}

export function TeamCollaborationTopologySvg({
  onSelectTrack,
}: TeamCollaborationTopologySvgProps) {
  const [activeId, setActiveId] = useState<CollabNodeId>('mission');
  const [interacted, setInteracted] = useState(false);

  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: 'team-page-collab-svg',
      triggerLineRatio: 0.84,
    });

  const activeMeta =
    collabNodes.find((n) => n.id === activeId) ?? collabNodes[0]!;

  const selectNode = (id: CollabNodeId) => {
    setInteracted(true);
    setActiveId(id);
  };

  const isEdgeActive = (id: CollabNodeId) =>
    activeId === 'mission' || activeId === id;

  const effectiveReveal = interacted ? 'revealed' : phase;

  return (
    <div
      ref={ref}
      data-reveal={effectiveReveal}
      data-reveal-group="team-page-collab-svg"
      onFocusCapture={onFocusCapture}
      className="bg-surface-container-low border border-outline-strong rounded-sm p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
    >
      <svg
        viewBox="0 0 1120 340"
        fill="none"
        className="w-full h-auto"
        role="group"
        aria-label="Organizational collaboration network connecting Faculty Guidance, Student Leadership, Technical Team, Event Management, and Other Club Teams"
      >
        <ellipse
          cx="560"
          cy="170"
          rx="430"
          ry="132"
          stroke="#22332C"
          strokeWidth="1"
          strokeDasharray="5 5"
          className="e3-tp-ring"
        />
        <ellipse
          cx="560"
          cy="170"
          rx="270"
          ry="86"
          stroke="#324B40"
          strokeWidth="1"
          className="e3-tp-ring"
        />

        {/* Interconnected Radial Spokes */}
        {collabNodes
          .filter((n) => n.id !== 'mission')
          .map((node, idx) => (
            <line
              key={`hub-edge-${node.id}`}
              x1="560"
              y1="170"
              x2={node.tx}
              y2={node.ty}
              stroke={node.stroke}
              strokeWidth={isEdgeActive(node.id) ? 1.8 : 1}
              strokeOpacity={isEdgeActive(node.id) ? 0.85 : 0.25}
              pathLength={1}
              className={cn(
                'e3-graph-spoke',
                idx > 0 && idx <= 3 && `e3-graph-spoke-${idx + 1}`,
                idx >= 4 && 'e3-graph-spoke-4'
              )}
            />
          ))}

        {/* Lateral Cross-Team Dotted Connectors */}
        <line
          x1="220"
          y1="115"
          x2="250"
          y2="265"
          stroke="#324B40"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <line
          x1="900"
          y1="115"
          x2="870"
          y2="265"
          stroke="#324B40"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {effectiveReveal === 'revealing' ? (
          <circle
            cx="560"
            cy="170"
            r="64"
            stroke="#00E599"
            strokeWidth="1.5"
            className="e3-tp-center-ping pointer-events-none"
            onAnimationEnd={() => onRevealComplete()}
          />
        ) : null}

        {collabNodes.map((node) => {
          const isSelected = activeId === node.id;
          const activate = () => {
            selectNode(node.id);
          };

          if (node.id === 'mission') {
            return (
              <g
                key={node.id}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label="Inspect Coder's Hub One Mission center hub"
                onClick={activate}
                onMouseEnter={() => selectNode(node.id)}
                onFocus={() => selectNode(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activate();
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="54"
                  fill="#050807"
                  stroke={node.stroke}
                  strokeWidth={isSelected ? 2.25 : 1.75}
                />
                <text
                  x="560"
                  y="166"
                  textAnchor="middle"
                  fill="#F4F7F5"
                  fontFamily="Space Grotesk, sans-serif"
                  fontSize="13"
                  fontWeight="700"
                >
                  CODER&apos;S HUB
                </text>
                <text
                  x="560"
                  y="184"
                  textAnchor="middle"
                  fill="#00E599"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                >
                  {node.label}
                </text>
              </g>
            );
          }

          return (
            <g
              key={node.id}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              aria-label={`Inspect ${node.label}`}
              onClick={activate}
              onMouseEnter={() => selectNode(node.id)}
              onFocus={() => selectNode(node.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  activate();
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx="4"
                fill="#131F1A"
                stroke={node.stroke}
                strokeWidth={isSelected ? 2 : 1.25}
              />
              <text
                x={node.x + node.w / 2}
                y={node.y + 27}
                textAnchor="middle"
                fill="#F4F7F5"
                fontFamily="JetBrains Mono, monospace"
                fontSize="11"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Accessible Group Readout & Interactive Track Jump */}
      <div className="pt-gutter-md border-t border-outline flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <span className="font-mono text-mono-xs text-primary uppercase">
            GROUP // {activeMeta.label}
          </span>
          <div className="flex flex-wrap gap-gutter-xs">
            {collabNodes.map((node) => (
              <button
                key={node.id}
                type="button"
                aria-pressed={activeId === node.id}
                onClick={() => selectNode(node.id)}
                className={cn(
                  'px-2.5 sm:px-2 py-1.5 sm:py-1 min-h-[36px] sm:min-h-[28px] font-mono text-mono-xs rounded-sm border transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  activeId === node.id
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline text-on-surface-variant hover:text-on-surface'
                )}
              >
                {node.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm min-h-[36px]">
          <div className="grid flex-1 min-w-0">
            {collabNodes.map((node) => {
              const isCurrent = node.id === activeMeta.id;
              return (
                <p
                  key={node.id}
                  aria-hidden={!isCurrent}
                  className={cn(
                    'col-start-1 row-start-1 font-body text-body-md text-on-surface-variant text-pretty',
                    isCurrent ? 'visible' : 'invisible pointer-events-none select-none'
                  )}
                >
                  {node.description}
                </p>
              );
            })}
          </div>
          {onSelectTrack ? (
            <button
              type="button"
              disabled={!activeMeta.filterTrack}
              aria-hidden={!activeMeta.filterTrack}
              tabIndex={activeMeta.filterTrack ? 0 : -1}
              onClick={() => {
                if (!activeMeta.filterTrack) return;
                onSelectTrack(activeMeta.filterTrack);
                document
                  .getElementById('directory-heading')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={cn(
                'shrink-0 w-fit px-3 py-1.5 min-h-[40px] sm:min-h-[32px] bg-surface-container border border-outline-strong text-primary hover:border-primary font-mono text-mono-xs uppercase rounded-sm transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                activeMeta.filterTrack
                  ? 'visible'
                  : 'invisible pointer-events-none'
              )}
            >
              Filter Roster →
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
