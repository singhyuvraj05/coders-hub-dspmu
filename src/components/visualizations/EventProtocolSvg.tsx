import { useState } from 'react';
import { useScrollReveal } from '@/motion/useScrollReveal';
import { cn } from '@/utils/cn';

type ProtocolStageId = 'protocol' | 'ideate' | 'sprint' | 'codejam' | 'ship';

interface ProtocolStage {
  id: ProtocolStageId;
  label: string;
  description: string;
  stroke: string;
  cx: number;
  cy: number;
  r: number;
}

const protocolStages: ProtocolStage[] = [
  {
    id: 'protocol',
    label: 'PROTOCOL',
    description:
      'The complete event lifecycle connecting campus ideation, timed sprints, algorithmic CodeJams, and live project demos.',
    stroke: '#00E599',
    cx: 240,
    cy: 220,
    r: 42,
  },
  {
    id: 'ideate',
    label: 'IDEATE',
    description:
      'Problem framing, team formation, and technical scoping around real campus and engineering challenges.',
    stroke: '#00E599',
    cx: 115,
    cy: 120,
    r: 24,
  },
  {
    id: 'sprint',
    label: 'SPRINT',
    description:
      'Focused build cycles where squads turn architectural sketches into working software prototypes.',
    stroke: '#22D3EE',
    cx: 375,
    cy: 130,
    r: 24,
  },
  {
    id: 'codejam',
    label: 'CODEJAM',
    description:
      'Algorithmic problem-solving rounds testing data structures, speed, and edge-case precision.',
    stroke: '#B5FF4D',
    cx: 125,
    cy: 325,
    r: 24,
  },
  {
    id: 'ship',
    label: 'SHIP',
    description:
      'Live demonstrations, peer code reviews, and archival documentation of shipped student work.',
    stroke: '#00E599',
    cx: 365,
    cy: 315,
    r: 24,
  },
];

export function EventProtocolSvg() {
  const [activeStage, setActiveStage] = useState<ProtocolStageId>('protocol');
  const [interacted, setInteracted] = useState(false);

  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: 'events-page-protocol-svg',
      triggerLineRatio: 0.88,
    });

  const activeMeta =
    protocolStages.find((s) => s.id === activeStage) ?? protocolStages[0]!;

  const selectStage = (id: ProtocolStageId) => {
    setInteracted(true);
    setActiveStage(id);
  };

  const isHighlighted = (id: ProtocolStageId) =>
    activeStage === 'protocol' || activeStage === id;

  const effectiveReveal = interacted ? 'revealed' : phase;

  return (
    <div
      ref={ref}
      data-reveal={effectiveReveal}
      data-reveal-group="events-page-protocol-svg"
      onFocusCapture={onFocusCapture}
      className="relative w-full max-w-[440px] lg:max-w-[460px] flex flex-col gap-gutter-sm"
    >
      <svg
        viewBox="0 0 480 440"
        fill="none"
        className="w-full h-auto"
        role="group"
        aria-label="Spatial network of interconnected event nodes and orbital rings"
      >
        {/* Orbital Rings */}
        <ellipse
          cx="240"
          cy="220"
          rx="205"
          ry="92"
          transform="rotate(-24 240 220)"
          stroke="#00E599"
          strokeWidth="1"
          strokeOpacity="0.55"
        />
        <ellipse
          cx="240"
          cy="220"
          rx="172"
          ry="74"
          transform="rotate(28 240 220)"
          stroke="#22D3EE"
          strokeWidth="1"
          strokeOpacity="0.45"
          strokeDasharray="5 5"
        />
        <circle cx="240" cy="220" r="142" stroke="#22332C" strokeWidth="1" />

        {/* Resting Interconnecting Vectors */}
        <line
          x1="240"
          y1="220"
          x2="115"
          y2="120"
          stroke="#00E599"
          strokeWidth={isHighlighted('ideate') ? 1.8 : 1}
          strokeOpacity={isHighlighted('ideate') ? 0.9 : 0.25}
        />
        <line
          x1="240"
          y1="220"
          x2="375"
          y2="130"
          stroke="#22D3EE"
          strokeWidth={isHighlighted('sprint') ? 1.8 : 1}
          strokeOpacity={isHighlighted('sprint') ? 0.9 : 0.25}
        />
        <line
          x1="240"
          y1="220"
          x2="125"
          y2="325"
          stroke="#B5FF4D"
          strokeWidth={isHighlighted('codejam') ? 1.8 : 1}
          strokeOpacity={isHighlighted('codejam') ? 0.9 : 0.25}
        />
        <line
          x1="240"
          y1="220"
          x2="365"
          y2="315"
          stroke="#00E599"
          strokeWidth={isHighlighted('ship') ? 1.8 : 1}
          strokeOpacity={isHighlighted('ship') ? 0.9 : 0.25}
        />
        <line
          x1="115"
          y1="120"
          x2="375"
          y2="130"
          stroke="#324B40"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <line
          x1="125"
          y1="325"
          x2="365"
          y2="315"
          stroke="#324B40"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* One-shot outward signal propagation from PROTOCOL center (unmounted at rest / on interact) */}
        {effectiveReveal === 'revealing' ? (
          <>
            <circle
              cx="240"
              cy="220"
              r="48"
              stroke="#00E599"
              strokeWidth="2"
              className="e3-proto-origin-pulse"
            />
            <line
              x1="240"
              y1="220"
              x2="115"
              y2="120"
              stroke="#00E599"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength="1"
              className="e3-proto-signal e3-proto-signal-1"
            />
            <line
              x1="240"
              y1="220"
              x2="375"
              y2="130"
              stroke="#22D3EE"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength="1"
              className="e3-proto-signal e3-proto-signal-2"
            />
            <line
              x1="240"
              y1="220"
              x2="125"
              y2="325"
              stroke="#B5FF4D"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength="1"
              className="e3-proto-signal e3-proto-signal-3"
            />
            <line
              x1="240"
              y1="220"
              x2="365"
              y2="315"
              stroke="#00E599"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength="1"
              className="e3-proto-signal e3-proto-signal-4"
            />
          </>
        ) : null}

        {/* Central Ring Halo */}
        <circle
          cx="240"
          cy="220"
          r="52"
          stroke="#00E599"
          strokeWidth="0.75"
          strokeOpacity="0.35"
        />

        {protocolStages.map((stage, idx) => {
          const isSelected = activeStage === stage.id;
          return (
            <g
              key={stage.id}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              aria-label={`Inspect ${stage.label} event stage`}
              onClick={() => selectStage(stage.id)}
              onMouseEnter={() => selectStage(stage.id)}
              onFocus={() => selectStage(stage.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectStage(stage.id);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              {effectiveReveal === 'revealing' && stage.id !== 'protocol' ? (
                <circle
                  cx={stage.cx}
                  cy={stage.cy}
                  r={stage.r + 5}
                  stroke={stage.stroke}
                  strokeWidth="1.8"
                  onAnimationEnd={
                    idx === protocolStages.length - 1
                      ? () => onRevealComplete()
                      : undefined
                  }
                  className={`e3-proto-node-ping e3-proto-node-ping-${idx}`}
                />
              ) : null}
              <circle
                cx={stage.cx}
                cy={stage.cy}
                r={stage.r}
                fill={stage.id === 'protocol' ? '#0D1512' : '#131F1A'}
                stroke={stage.stroke}
                strokeWidth={isSelected ? 2 : 1.25}
              />
              {stage.id === 'protocol' ? (
                <>
                  <text
                    x={stage.cx}
                    y={stage.cy - 4}
                    textAnchor="middle"
                    fill="#F4F7F5"
                    fontFamily="Space Grotesk, sans-serif"
                    fontSize="13"
                    fontWeight="700"
                  >
                    PROTOCOL
                  </text>
                  <text
                    x={stage.cx}
                    y={stage.cy + 12}
                    textAnchor="middle"
                    fill="#00E599"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="9"
                  >
                    DSPMU // CYCLE
                  </text>
                </>
              ) : (
                <text
                  x={stage.cx}
                  y={stage.cy + 4}
                  textAnchor="middle"
                  fill="#F4F7F5"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="9"
                >
                  {stage.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Accessible Touch & Keyboard Stage Readout (CSS grid-stacked for zero layout shift) */}
      <div className="bg-surface-container-low/90 border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <span className="font-mono text-mono-xs text-primary uppercase whitespace-nowrap">
            STAGE // {activeMeta.label}
          </span>
          <div className="flex flex-wrap gap-gutter-xs">
            {protocolStages.map((stage) => (
              <button
                key={stage.id}
                type="button"
                aria-pressed={activeStage === stage.id}
                onClick={() => selectStage(stage.id)}
                className={cn(
                  'px-2.5 sm:px-2 py-1.5 sm:py-0.5 min-h-[36px] sm:min-h-[28px] font-mono text-mono-xs rounded-sm border transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap',
                  activeStage === stage.id
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline text-on-surface-variant hover:text-on-surface'
                )}
              >
                {stage.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid">
          {protocolStages.map((stage) => {
            const isCurrent = stage.id === activeMeta.id;
            return (
              <p
                key={stage.id}
                aria-hidden={!isCurrent}
                className={cn(
                  'col-start-1 row-start-1 font-body text-body-md text-on-surface-variant text-pretty',
                  isCurrent ? 'visible' : 'invisible pointer-events-none select-none'
                )}
              >
                {stage.description}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
