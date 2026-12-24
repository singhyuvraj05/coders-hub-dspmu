import { useState } from 'react';
import { useScrollReveal } from '@/motion/useScrollReveal';
import { cn } from '@/utils/cn';

type HeroNodeId =
  | 'collective'
  | 'mentors'
  | 'builders'
  | 'leads'
  | 'events'
  | 'design';

interface HeroNodeMeta {
  id: HeroNodeId;
  label: string;
  description: string;
  stroke: string;
  cx: number;
  cy: number;
}

const heroNodes: HeroNodeMeta[] = [
  {
    id: 'collective',
    label: 'COLLECTIVE',
    description:
      'Faculty mentors, student coordinators, builders, event ops, and design collaborating as one DSPMU collective.',
    stroke: '#00E599',
    cx: 240,
    cy: 220,
  },
  {
    id: 'mentors',
    label: 'MENTORS',
    description:
      'Faculty guidance anchoring academic alignment, continuity, and institutional club support.',
    stroke: '#00E599',
    cx: 240,
    cy: 70,
  },
  {
    id: 'builders',
    label: 'BUILDERS',
    description:
      'Technical members architecting campus software, open-source tools, and workshop curricula.',
    stroke: '#22D3EE',
    cx: 380,
    cy: 165,
  },
  {
    id: 'leads',
    label: 'LEADS',
    description:
      'Student leadership coordinating vision, member mentorship, and cross-track execution.',
    stroke: '#B5FF4D',
    cx: 335,
    cy: 345,
  },
  {
    id: 'events',
    label: 'EVENTS',
    description:
      'Operations coordinators orchestrating hackathons, CodeJams, seminars, and logistics.',
    stroke: '#00E599',
    cx: 145,
    cy: 345,
  },
  {
    id: 'design',
    label: 'DESIGN',
    description:
      'Interface craft, media communication, and visual identity across every club touchpoint.',
    stroke: '#22D3EE',
    cx: 100,
    cy: 165,
  },
];

export function TeamHeroTopologySvg() {
  const [activeId, setActiveId] = useState<HeroNodeId>('collective');
  const [interacted, setInteracted] = useState(false);

  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: 'team-page-hero-svg',
      triggerLineRatio: 0.88,
    });

  const activeNode =
    heroNodes.find((node) => node.id === activeId) ?? heroNodes[0]!;

  const selectNode = (id: HeroNodeId) => {
    setInteracted(true);
    setActiveId(id);
  };

  const isEdgeActive = (id: HeroNodeId) =>
    activeId === 'collective' || activeId === id;

  const effectiveReveal = interacted ? 'revealed' : phase;

  return (
    <div
      ref={ref}
      data-reveal={effectiveReveal}
      data-reveal-group="team-page-hero-svg"
      onFocusCapture={onFocusCapture}
      className="relative w-full max-w-[440px] lg:max-w-[460px] flex flex-col gap-gutter-sm"
    >
      <svg
        viewBox="0 0 480 440"
        fill="none"
        className="w-full h-auto"
        role="group"
        aria-label="Dimensional network of interconnected human and team collaboration nodes"
      >
        <circle
          cx="240"
          cy="220"
          r="175"
          stroke="#22332C"
          strokeWidth="1"
          strokeDasharray="5 5"
          className="e3-tp-ring"
        />
        <circle
          cx="240"
          cy="220"
          r="120"
          stroke="#324B40"
          strokeWidth="1"
          className="e3-tp-ring"
        />

        {/* Perimeter Mesh Connections */}
        <line
          x1="240"
          y1="70"
          x2="380"
          y2="165"
          stroke="#00E599"
          strokeWidth="1.25"
          strokeOpacity="0.45"
          pathLength={1}
          className="e3-tp-mesh e3-tp-mesh-1"
        />
        <line
          x1="380"
          y1="165"
          x2="335"
          y2="345"
          stroke="#22D3EE"
          strokeWidth="1.25"
          strokeOpacity="0.45"
          pathLength={1}
          className="e3-tp-mesh e3-tp-mesh-2"
        />
        <line
          x1="335"
          y1="345"
          x2="145"
          y2="345"
          stroke="#B5FF4D"
          strokeWidth="1.25"
          strokeOpacity="0.4"
          pathLength={1}
          className="e3-tp-mesh e3-tp-mesh-3"
        />
        <line
          x1="145"
          y1="345"
          x2="100"
          y2="165"
          stroke="#00E599"
          strokeWidth="1.25"
          strokeOpacity="0.45"
          pathLength={1}
          className="e3-tp-mesh e3-tp-mesh-4"
        />
        <line
          x1="100"
          y1="165"
          x2="240"
          y2="70"
          stroke="#22D3EE"
          strokeWidth="1.25"
          strokeOpacity="0.45"
          pathLength={1}
          className="e3-tp-mesh e3-tp-mesh-5"
        />

        {/* Radial Spokes to Center */}
        {heroNodes
          .filter((n) => n.id !== 'collective')
          .map((node, idx) => (
            <line
              key={`spoke-${node.id}`}
              x1={node.cx}
              y1={node.cy}
              x2="240"
              y2="220"
              stroke={node.stroke}
              strokeWidth={isEdgeActive(node.id) ? 1.6 : 1}
              strokeOpacity={isEdgeActive(node.id) ? 0.8 : 0.25}
              pathLength={1}
              className={cn('e3-tp-spoke', `e3-tp-spoke-${idx + 1}`)}
            />
          ))}

        {/* Transient center convergence ring rendered only while revealing */}
        {effectiveReveal === 'revealing' ? (
          <circle
            cx="240"
            cy="220"
            r="46"
            stroke="#00E599"
            strokeWidth="1.5"
            className="e3-tp-center-ping pointer-events-none"
            onAnimationEnd={() => onRevealComplete()}
          />
        ) : null}

        {/* Interactive Nodes */}
        {heroNodes.map((node, idx) => {
          const isSelected = activeId === node.id;
          const isCenter = node.id === 'collective';
          const radius = isCenter ? 36 : 22;

          return (
            <g
              key={node.id}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              aria-label={`Inspect ${node.label} team pillar`}
              onClick={() => selectNode(node.id)}
              onMouseEnter={() => selectNode(node.id)}
              onFocus={() => selectNode(node.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectNode(node.id);
                }
              }}
              className={cn(
                'cursor-pointer focus:outline-none',
                isCenter ? 'e3-tp-node-center' : `e3-tp-node e3-tp-node-${idx}`
              )}
            >
              <circle
                cx={node.cx}
                cy={node.cy}
                r={radius}
                fill={isCenter ? '#0D1512' : '#131F1A'}
                stroke={node.stroke}
                strokeWidth={isSelected ? 2.25 : 1.25}
              />
              {isCenter ? (
                <>
                  <text
                    x={node.cx}
                    y={node.cy - 4}
                    textAnchor="middle"
                    fill="#F4F7F5"
                    fontFamily="Space Grotesk, sans-serif"
                    fontSize="11"
                    fontWeight="700"
                  >
                    PEOPLE
                  </text>
                  <text
                    x={node.cx}
                    y={node.cy + 12}
                    textAnchor="middle"
                    fill="#00E599"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="9"
                  >
                    COLLECTIVE
                  </text>
                </>
              ) : (
                <text
                  x={node.cx}
                  y={node.cy + 3.5}
                  textAnchor="middle"
                  fill="#F4F7F5"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8.5"
                >
                  {node.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Accessible Interactive Readout (balanced 6-up / 2x3 selector grid & zero-shift description) */}
      <div className="e3-tp-readout bg-surface-container-low border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-xs">
          <span className="font-mono text-mono-xs text-primary uppercase whitespace-nowrap">
            TOPOLOGY // {activeNode.label}
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-[1.45fr_1.05fr_1.15fr_0.85fr_0.9fr_0.9fr] gap-1">
          {heroNodes.map((node) => (
            <button
              key={node.id}
              type="button"
              aria-pressed={activeId === node.id}
              onClick={() => selectNode(node.id)}
              className={cn(
                'min-w-0 px-1.5 sm:px-1 py-1 min-h-[36px] sm:min-h-[32px] font-mono text-[10px] leading-none tracking-wide rounded-sm border transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap text-center',
                activeId === node.id
                  ? 'bg-primary text-on-primary border-primary font-semibold'
                  : 'bg-surface border-outline text-on-surface-variant hover:text-on-surface'
              )}
            >
              {node.label}
            </button>
          ))}
        </div>
        <div className="grid">
          {heroNodes.map((node) => {
            const isCurrent = node.id === activeNode.id;
            return (
              <p
                key={node.id}
                aria-hidden={!isCurrent}
                className={cn(
                  'col-start-1 row-start-1 font-body text-label-md text-on-surface-variant text-pretty',
                  isCurrent ? 'visible' : 'invisible pointer-events-none select-none'
                )}
              >
                {node.description}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
