import { useState } from 'react';
import { useScrollReveal } from '@/motion/useScrollReveal';
import { cn } from '@/utils/cn';

type DisciplineId =
  | 'core'
  | 'languages'
  | 'databases'
  | 'frameworks'
  | 'devtools'
  | 'aiml'
  | 'mobile';

interface DisciplineNode {
  id: DisciplineId;
  label: string;
  subtitle: string;
  description: string;
  stroke: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const disciplines: DisciplineNode[] = [
  {
    id: 'core',
    label: 'ENGINEERING',
    subtitle: 'CORE STACK',
    description:
      'Cross-discipline engineering mindset emphasizing fundamentals, maintainable code, and collaborative architecture.',
    stroke: '#00E599',
    x: 560,
    y: 170,
    w: 104,
    h: 104,
  },
  {
    id: 'languages',
    label: 'LANGUAGES',
    subtitle: 'Frontend · Systems · Scripting',
    description:
      'Strongly typed application code, algorithmic problem solving, and systems programming fundamentals.',
    stroke: '#00E599',
    x: 130,
    y: 70,
    w: 180,
    h: 50,
  },
  {
    id: 'databases',
    label: 'DATABASES',
    subtitle: 'Relational · Document · Cache',
    description:
      'Schema modeling, indexing, query optimization, and reliable persistence layers.',
    stroke: '#22D3EE',
    x: 120,
    y: 225,
    w: 180,
    h: 50,
  },
  {
    id: 'frameworks',
    label: 'FRAMEWORKS',
    subtitle: 'UI Runtimes · Web APIs',
    description:
      'Component-driven frontends, routing, and modular server/API foundations.',
    stroke: '#B5FF4D',
    x: 810,
    y: 70,
    w: 180,
    h: 50,
  },
  {
    id: 'devtools',
    label: 'DEV TOOLS',
    subtitle: 'VCS · Containers · CLI',
    description:
      'Version control workflows, reproducible environments, linting, and automated testing.',
    stroke: '#00E599',
    x: 820,
    y: 225,
    w: 180,
    h: 50,
  },
  {
    id: 'aiml',
    label: 'AI & ML',
    subtitle: 'Data & Model Workflows',
    description:
      'Exploratory data pipelines, evaluation harnesses, and applied machine learning prototypes.',
    stroke: '#22D3EE',
    x: 475,
    y: 18,
    w: 170,
    h: 40,
  },
  {
    id: 'mobile',
    label: 'MOBILE & CLOUD',
    subtitle: 'Cross-Platform · Edge',
    description:
      'Responsive mobile experiences, static edge deployments, and client performance engineering.',
    stroke: '#00E599',
    x: 475,
    y: 282,
    w: 170,
    h: 40,
  },
];

export function EngineeringEcosystemSvg() {
  const [activeId, setActiveId] = useState<DisciplineId>('core');
  const [interacted, setInteracted] = useState(false);

  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: 'projects-page-ecosystem-svg',
      triggerLineRatio: 0.84,
    });

  const activeMeta =
    disciplines.find((d) => d.id === activeId) ?? disciplines[0]!;

  const selectNode = (id: DisciplineId) => {
    setInteracted(true);
    setActiveId(id);
  };

  const isEdgeActive = (id: DisciplineId) =>
    activeId === 'core' || activeId === id;

  return (
    <div
      ref={ref}
      data-reveal={interacted ? 'revealed' : phase}
      data-reveal-group="projects-page-ecosystem-svg"
      onFocusCapture={onFocusCapture}
      className="bg-surface-container-low border border-outline-strong rounded-sm p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
    >
      <svg
        viewBox="0 0 1120 340"
        fill="none"
        className="w-full h-auto"
        role="group"
        aria-label="Illustrative technology ecosystem showing engineering disciplines around a central core"
      >
        <ellipse
          cx="560"
          cy="170"
          rx="420"
          ry="130"
          stroke="#22332C"
          strokeWidth="1"
          strokeDasharray="5 5"
        />
        <ellipse
          cx="560"
          cy="170"
          rx="260"
          ry="88"
          stroke="#324B40"
          strokeWidth="1"
        />

        {/* Connection Paths */}
        <line
          x1="560"
          y1="170"
          x2="220"
          y2="95"
          stroke="#00E599"
          pathLength="1"
          className="e3-graph-spoke"
          strokeWidth={isEdgeActive('languages') ? 1.8 : 1}
          strokeOpacity={isEdgeActive('languages') ? 0.85 : 0.25}
        />
        <line
          x1="560"
          y1="170"
          x2="210"
          y2="250"
          stroke="#22D3EE"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-2"
          strokeWidth={isEdgeActive('databases') ? 1.8 : 1}
          strokeOpacity={isEdgeActive('databases') ? 0.85 : 0.25}
        />
        <line
          x1="560"
          y1="170"
          x2="900"
          y2="95"
          stroke="#B5FF4D"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-3"
          strokeWidth={isEdgeActive('frameworks') ? 1.8 : 1}
          strokeOpacity={isEdgeActive('frameworks') ? 0.85 : 0.25}
        />
        <line
          x1="560"
          y1="170"
          x2="910"
          y2="250"
          stroke="#00E599"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-4"
          onAnimationEnd={
            !interacted && phase === 'revealing'
              ? () => onRevealComplete()
              : undefined
          }
          strokeWidth={isEdgeActive('devtools') ? 1.8 : 1}
          strokeOpacity={isEdgeActive('devtools') ? 0.85 : 0.25}
        />
        <line
          x1="560"
          y1="170"
          x2="560"
          y2="58"
          stroke="#22D3EE"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-2"
          strokeWidth={isEdgeActive('aiml') ? 1.8 : 1}
          strokeOpacity={isEdgeActive('aiml') ? 0.85 : 0.25}
        />
        <line
          x1="560"
          y1="170"
          x2="560"
          y2="282"
          stroke="#00E599"
          pathLength="1"
          className="e3-graph-spoke e3-graph-spoke-3"
          strokeWidth={isEdgeActive('mobile') ? 1.8 : 1}
          strokeOpacity={isEdgeActive('mobile') ? 0.85 : 0.25}
        />

        {disciplines.map((node) => {
          const isSelected = activeId === node.id;
          if (node.id === 'core') {
            return (
              <g
                key={node.id}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label="Inspect Engineering Core Stack"
                onClick={() => selectNode('core')}
                onMouseEnter={() => selectNode('core')}
                onFocus={() => selectNode('core')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectNode('core');
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="52"
                  fill="#050807"
                  stroke={node.stroke}
                  strokeWidth={isSelected ? 2.25 : 1.5}
                />
                <text
                  x={node.x}
                  y={node.y - 4}
                  textAnchor="middle"
                  fill="#F4F7F5"
                  fontFamily="Space Grotesk, sans-serif"
                  fontSize="14"
                  fontWeight="700"
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + 14}
                  textAnchor="middle"
                  fill="#00E599"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                >
                  {node.subtitle}
                </text>
              </g>
            );
          }

          const cx = node.x + node.w / 2;
          const isCompact = node.h === 40;

          return (
            <g
              key={node.id}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              aria-label={`Inspect ${node.label} discipline`}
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
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx="4"
                fill={isCompact ? '#0D1512' : '#131F1A'}
                stroke={node.stroke}
                strokeWidth={isSelected ? 2 : 1.15}
              />
              {isCompact ? (
                <text
                  x={cx}
                  y={node.y + 24}
                  textAnchor="middle"
                  fill="#F4F7F5"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                >
                  {node.label}
                </text>
              ) : (
                <>
                  <text
                    x={cx}
                    y={node.y + 22}
                    textAnchor="middle"
                    fill={node.stroke}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    {node.label}
                  </text>
                  <text
                    x={cx}
                    y={node.y + 39}
                    textAnchor="middle"
                    fill="#94A39C"
                    fontFamily="Inter, sans-serif"
                    fontSize="11"
                  >
                    {node.subtitle}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>

      {/* Accessible Domain Readout & Mobile Chip Selector */}
      <div className="pt-gutter-md border-t border-outline flex flex-col gap-gutter-xs">
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <span className="font-mono text-mono-xs text-primary uppercase">
            DISCIPLINE // {activeMeta.label}
          </span>
          <div className="flex flex-wrap gap-gutter-xs">
            {disciplines.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={activeId === d.id}
                onClick={() => selectNode(d.id)}
                className={cn(
                  'px-2.5 sm:px-2 py-1.5 sm:py-1 min-h-[36px] sm:min-h-[28px] font-mono text-mono-xs rounded-sm border transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  activeId === d.id
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline text-on-surface-variant hover:text-on-surface'
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">
          {activeMeta.description}
        </p>
      </div>
    </div>
  );
}
