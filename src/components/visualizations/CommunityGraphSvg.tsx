import { useState } from 'react';
import { useScrollReveal } from '@/motion/useScrollReveal';
import { cn } from '@/utils/cn';

type GraphNodeId = 'hub' | 'students' | 'ideas' | 'skills' | 'projects';

interface GraphNodeMeta {
  id: GraphNodeId;
  label: string;
  description: string;
  stroke: string;
  cx: number;
  cy: number;
  r: number;
}

const graphNodes: GraphNodeMeta[] = [
  {
    id: 'hub',
    label: "CODER'S HUB",
    description:
      'Central student collective connecting learners, ideas, technical craft, and shipped campus software.',
    stroke: '#00E599',
    cx: 280,
    cy: 140,
    r: 34,
  },
  {
    id: 'students',
    label: 'STUDENTS',
    description:
      'Curious DSPMU students across departments collaborating beyond classroom boundaries.',
    stroke: '#00E599',
    cx: 110,
    cy: 80,
    r: 26,
  },
  {
    id: 'ideas',
    label: 'IDEAS',
    description:
      'Campus challenges, experimental prototypes, and open engineering questions.',
    stroke: '#22D3EE',
    cx: 450,
    cy: 72,
    r: 26,
  },
  {
    id: 'skills',
    label: 'SKILLS',
    description:
      'Algorithms, systems engineering, code reviews, and hands-on technical workshops.',
    stroke: '#B5FF4D',
    cx: 130,
    cy: 215,
    r: 26,
  },
  {
    id: 'projects',
    label: 'PROJECTS',
    description:
      'Team-built applications, open-source repositories, and hackathon demos.',
    stroke: '#00E599',
    cx: 440,
    cy: 210,
    r: 26,
  },
];

export function CommunityGraphSvg() {
  const [activeNode, setActiveNode] = useState<GraphNodeId>('hub');
  const [interacted, setInteracted] = useState(false);
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: 'about-community-graph',
      triggerLineRatio: 0.84,
    });

  const activeMeta =
    graphNodes.find((n) => n.id === activeNode) ?? graphNodes[0]!;

  const selectNode = (id: GraphNodeId) => {
    setInteracted(true);
    setActiveNode(id);
  };

  const isEdgeHighlighted = (from: GraphNodeId, to: GraphNodeId) =>
    activeNode === 'hub' || activeNode === from || activeNode === to;

  return (
    <div
      ref={ref}
      data-reveal={interacted ? 'revealed' : phase}
      data-reveal-group="about-community-graph"
      onFocusCapture={onFocusCapture}
      className="relative bg-surface-container-low border border-outline-strong rounded-sm p-gutter-lg overflow-hidden flex flex-col gap-gutter-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-mono text-mono-xs text-primary uppercase">
          COMMUNITY GRAPH // TOPOLOGY
        </span>
        <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
          SELECT OR FOCUS A NODE
        </span>
      </div>

      <svg
        viewBox="0 0 560 280"
        fill="none"
        className="w-full h-auto"
        role="group"
        aria-label="Network diagram showing Students, Ideas, Skills, and Projects connected within Coder's Hub"
      >
        {/* Primary Spokes to Hub */}
        <line
          x1="110"
          y1="80"
          x2="280"
          y2="140"
          stroke="#00E599"
          pathLength="1"
          className="e3-graph-spoke"
          strokeWidth={isEdgeHighlighted('students', 'hub') ? 2 : 1}
          strokeOpacity={isEdgeHighlighted('students', 'hub') ? 0.9 : 0.25}
        />
        <line
          x1="450"
          y1="72"
          x2="280"
          y2="140"
          stroke="#22D3EE"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-2"
          strokeWidth={isEdgeHighlighted('ideas', 'hub') ? 2 : 1}
          strokeOpacity={isEdgeHighlighted('ideas', 'hub') ? 0.9 : 0.25}
        />
        <line
          x1="130"
          y1="215"
          x2="280"
          y2="140"
          stroke="#B5FF4D"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-3"
          strokeWidth={isEdgeHighlighted('skills', 'hub') ? 2 : 1}
          strokeOpacity={isEdgeHighlighted('skills', 'hub') ? 0.9 : 0.25}
        />
        <line
          x1="440"
          y1="210"
          x2="280"
          y2="140"
          stroke="#00E599"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-4"
          onAnimationEnd={
            !interacted && phase === 'revealing'
              ? () => onRevealComplete()
              : undefined
          }
          strokeWidth={isEdgeHighlighted('projects', 'hub') ? 2 : 1}
          strokeOpacity={isEdgeHighlighted('projects', 'hub') ? 0.9 : 0.25}
        />

        {/* Cross Edges */}
        <line
          x1="110"
          y1="80"
          x2="450"
          y2="72"
          stroke="#22332C"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <line
          x1="130"
          y1="215"
          x2="440"
          y2="210"
          stroke="#22332C"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <line x1="110" y1="80" x2="130" y2="215" stroke="#22332C" strokeWidth="1" />
        <line x1="450" y1="72" x2="440" y2="210" stroke="#22332C" strokeWidth="1" />

        {graphNodes.map((node) => {
          const isSelected = activeNode === node.id;
          return (
            <g
              key={node.id}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              aria-label={`Inspect ${node.label} node`}
              onClick={() => selectNode(node.id)}
              onMouseEnter={() => selectNode(node.id)}
              onFocus={() => selectNode(node.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectNode(node.id);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              {isSelected ? (
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r + 6}
                  stroke={node.stroke}
                  strokeWidth="1"
                  strokeOpacity="0.45"
                  strokeDasharray="3 3"
                />
              ) : null}
              <circle
                cx={node.cx}
                cy={node.cy}
                r={node.r}
                fill={node.id === 'hub' ? '#0D1512' : '#131F1A'}
                stroke={node.stroke}
                strokeWidth={isSelected ? 2 : 1.25}
              />
              {node.id === 'hub' ? (
                <>
                  <text
                    x={node.cx}
                    y={node.cy - 3}
                    textAnchor="middle"
                    fill="#F4F7F5"
                    fontFamily="Space Grotesk, sans-serif"
                    fontSize="12"
                    fontWeight="700"
                  >
                    CODER&apos;S
                  </text>
                  <text
                    x={node.cx}
                    y={node.cy + 12}
                    textAnchor="middle"
                    fill="#00E599"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    HUB
                  </text>
                </>
              ) : (
                <text
                  x={node.cx}
                  y={node.cy + 4}
                  textAnchor="middle"
                  fill="#F4F7F5"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                >
                  {node.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Accessible Touch/Keyboard Node Descriptor */}
      <div className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-xs">
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <span className="font-mono text-mono-xs text-primary uppercase">
            NODE // {activeMeta.label}
          </span>
          <div className="flex flex-wrap gap-gutter-xs">
            {graphNodes.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-pressed={activeNode === n.id}
                onClick={() => selectNode(n.id)}
                className={cn(
                  'px-2.5 sm:px-2 py-1.5 sm:py-1 min-h-[36px] sm:min-h-[28px] font-mono text-mono-xs rounded-sm border transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  activeNode === n.id
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline text-on-surface-variant hover:text-on-surface'
                )}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid">
          {graphNodes.map((node) => {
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
      </div>
    </div>
  );
}
