import { useState } from 'react';
import { useScrollReveal } from '@/motion/useScrollReveal';
import { cn } from '@/utils/cn';

type StackLayerId = 'interface' | 'service' | 'data';

interface StackLayerSpec {
  id: StackLayerId;
  title: string;
  description: string;
  points: string;
  stroke: string;
  fill: string;
  textY: number;
  textColor: string;
  offsetY: number;
  assembleClass: string;
}

const stackLayers: StackLayerSpec[] = [
  {
    id: 'interface',
    title: '01 // INTERFACE LAYER',
    description:
      'Accessible client interfaces, interactive visualizations, and responsive design systems crafted for students and campus users.',
    points: '240,75 400,130 240,185 80,130',
    stroke: '#00E599',
    fill: '#0D1512',
    textY: 148,
    textColor: '#00E599',
    offsetY: -6,
    assembleClass: 'e3-stack-layer-interface',
  },
  {
    id: 'service',
    title: '02 // SERVICE & LOGIC LAYER',
    description:
      'Application APIs, state orchestration, domain validation, and deterministic workflows connecting user actions to data.',
    points: '240,180 400,235 240,290 80,235',
    stroke: '#22D3EE',
    fill: '#131F1A',
    textY: 256,
    textColor: '#F4F7F5',
    offsetY: 0,
    assembleClass: 'e3-stack-layer-service',
  },
  {
    id: 'data',
    title: '03 // DATA & INFRASTRUCTURE',
    description:
      'Structured schemas, persistent storage models, build pipelines, and reliable deployment tooling.',
    points: '240,285 400,340 240,395 80,340',
    stroke: '#B5FF4D',
    fill: '#0D1512',
    textY: 344,
    textColor: '#94A39C',
    offsetY: 6,
    assembleClass: 'e3-stack-layer-data',
  },
];

export function ExplodedStackSvg() {
  const [activeLayer, setActiveLayer] = useState<StackLayerId>('interface');
  const [interacted, setInteracted] = useState(false);

  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: 'projects-page-stack-svg',
      triggerLineRatio: 0.88,
    });

  const activeSpec =
    stackLayers.find((layer) => layer.id === activeLayer) ?? stackLayers[0]!;

  const selectLayer = (id: StackLayerId) => {
    setInteracted(true);
    setActiveLayer(id);
  };

  const effectiveReveal = interacted ? 'revealed' : phase;

  return (
    <div
      ref={ref}
      data-reveal={effectiveReveal}
      data-reveal-group="projects-page-stack-svg"
      onFocusCapture={onFocusCapture}
      className="relative w-full max-w-[440px] lg:max-w-[460px] flex flex-col gap-gutter-sm"
    >
      <svg
        viewBox="0 0 480 460"
        fill="none"
        className="w-full h-auto"
        role="group"
        aria-label="Exploded-view three-dimensional software architecture layers and connected engineering nodes"
      >
        {/* Vertical Spatial Axis Connectors */}
        <line
          x1="240"
          y1="390"
          x2="240"
          y2="75"
          stroke="#00E599"
          strokeWidth="1"
          strokeDasharray="4 4"
          strokeOpacity="0.65"
        />
        <line
          x1="120"
          y1="340"
          x2="120"
          y2="125"
          stroke="#22D3EE"
          strokeWidth="1"
          strokeDasharray="3 5"
          strokeOpacity="0.45"
        />
        <line
          x1="360"
          y1="340"
          x2="360"
          y2="125"
          stroke="#B5FF4D"
          strokeWidth="1"
          strokeDasharray="3 5"
          strokeOpacity="0.45"
        />

        {/* One-shot upward emerald inter-layer signal pulse (unmounted at rest / on interact) */}
        {effectiveReveal === 'revealing' ? (
          <>
            <line
              x1="240"
              y1="390"
              x2="240"
              y2="75"
              stroke="#00E599"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength="1"
              className="e3-stack-signal"
            />
            <line
              x1="120"
              y1="340"
              x2="120"
              y2="125"
              stroke="#22D3EE"
              strokeWidth="1.8"
              strokeLinecap="round"
              pathLength="1"
              className="e3-stack-signal e3-stack-signal-side"
            />
            <line
              x1="360"
              y1="340"
              x2="360"
              y2="125"
              stroke="#B5FF4D"
              strokeWidth="1.8"
              strokeLinecap="round"
              pathLength="1"
              className="e3-stack-signal e3-stack-signal-side"
            />
          </>
        ) : null}

        {/* Render bottom to top; outer wrapper isolates entrance animation from selection offset */}
        {[...stackLayers].reverse().map((layer) => {
          const isSelected = activeLayer === layer.id;
          return (
            <g key={layer.id} className={layer.assembleClass}>
              <g
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`Inspect ${layer.title}`}
                onClick={() => selectLayer(layer.id)}
                onMouseEnter={() => selectLayer(layer.id)}
                onFocus={() => selectLayer(layer.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectLayer(layer.id);
                  }
                }}
                transform={isSelected ? `translate(0, ${layer.offsetY})` : undefined}
                className="cursor-pointer focus:outline-none transition-transform duration-state-change"
              >
                <polygon
                  points={layer.points}
                  fill={layer.fill}
                  fillOpacity={isSelected ? 0.98 : 0.88}
                  stroke={isSelected ? layer.stroke : '#324B40'}
                  strokeWidth={isSelected ? 2 : 1.15}
                />

                {layer.id === 'interface' ? (
                  <>
                    <polygon
                      points="240,90 365,130 240,170 115,130"
                      fill="none"
                      stroke="#00E599"
                      strokeWidth="0.75"
                      strokeOpacity="0.5"
                    />
                    <circle cx="240" cy="130" r="5" fill="#00E599" />
                    <circle cx="80" cy="130" r="4" fill="#00E599" />
                    <circle cx="400" cy="130" r="4" fill="#00E599" />
                  </>
                ) : null}

                {layer.id === 'service' ? (
                  <>
                    <circle cx="240" cy="235" r="6" fill="#22D3EE" />
                    <circle cx="170" cy="235" r="3.5" fill="#00E599" />
                    <circle cx="310" cy="235" r="3.5" fill="#B5FF4D" />
                    <line
                      x1="170"
                      y1="235"
                      x2="310"
                      y2="235"
                      stroke="#22D3EE"
                      strokeWidth="0.9"
                      strokeOpacity="0.6"
                    />
                    <circle cx="80" cy="235" r="4" fill="#22D3EE" />
                    <circle cx="400" cy="235" r="4" fill="#22D3EE" />
                  </>
                ) : null}

                {layer.id === 'data' ? (
                  <>
                    <polygon
                      points="240,297 372,340 240,383 108,340"
                      fill="none"
                      stroke="#22332C"
                      strokeWidth="1"
                    />
                    <circle cx="80" cy="340" r="4" fill="#B5FF4D" />
                    <circle cx="400" cy="340" r="4" fill="#B5FF4D" />
                  </>
                ) : null}

                <text
                  x="240"
                  y={layer.textY}
                  textAnchor="middle"
                  fill={isSelected ? '#F4F7F5' : layer.textColor}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  fontWeight="600"
                  className="e3-stack-label"
                >
                  {layer.title}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Touch & Keyboard Layer Readout (CSS grid-stacked for zero layout shift) */}
      <div
        onAnimationEnd={
          effectiveReveal === 'revealing'
            ? () => onRevealComplete()
            : undefined
        }
        className="e3-stack-readout bg-surface-container-low/90 border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <span className="font-mono text-mono-xs text-primary uppercase whitespace-nowrap">
            {activeSpec.title}
          </span>
          <div className="flex flex-wrap gap-gutter-xs">
            {stackLayers.map((layer, idx) => (
              <button
                key={layer.id}
                type="button"
                aria-pressed={activeLayer === layer.id}
                onClick={() => selectLayer(layer.id)}
                className={cn(
                  'px-2.5 sm:px-2 py-1.5 sm:py-0.5 min-h-[36px] sm:min-h-[28px] font-mono text-mono-xs rounded-sm border transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap',
                  activeLayer === layer.id
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline text-on-surface-variant hover:text-on-surface'
                )}
              >
                L0{idx + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="grid">
          {stackLayers.map((layer) => {
            const isCurrent = layer.id === activeSpec.id;
            return (
              <p
                key={layer.id}
                aria-hidden={!isCurrent}
                className={cn(
                  'col-start-1 row-start-1 font-body text-body-md text-on-surface-variant text-pretty',
                  isCurrent ? 'visible' : 'invisible pointer-events-none select-none'
                )}
              >
                {layer.description}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
