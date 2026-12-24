import { useCallback, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { GatewayLayeredAssembly } from './legacy-d33/GatewayLayeredAssembly';
import {
  GATEWAY_CAM_FOV,
  GATEWAY_CAM_Z,
} from './legacy-d33/gatewayMotion';
import {
  Gateway3DMonument,
  type GatewayTelemetry,
} from './Gateway3DMonument';
import { GATEWAY_3D_CAM_FOV, GATEWAY_3D_CAM_Z } from './gateway3dGeometry';

type ViewMode = 'candidate-3d' | 'production-d33' | 'reference';
type CamPreset = 'live' | 'left' | 'right' | 'up' | 'down';

const PRESET_MAP: Record<CamPreset, { x: number; y: number; active: boolean }> = {
  live: { x: 0, y: 0, active: false },
  left: { x: -1, y: 0, active: true },
  right: { x: 1, y: 0, active: true },
  up: { x: 0, y: 1, active: true },
  down: { x: 0, y: -1, active: true },
};

export function GatewayE41PrototypeApp() {
  const [mode, setMode] = useState<ViewMode>('candidate-3d');
  const [preset, setPreset] = useState<CamPreset>('live');
  const [entranceToken, setEntranceToken] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ctaForced, setCtaForced] = useState(false);
  const [telemetry, setTelemetry] = useState<GatewayTelemetry>({
    yawDeg: 0,
    pitchDeg: 0,
    fps: 0,
    ctaBoost: 0,
  });

  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const d33PointerRef = useRef({ x: 0, y: 0, isInteracting: false });
  const ctaEngagedRef = useRef(false);

  const applyPreset = (next: CamPreset) => {
    setPreset(next);
    const p = PRESET_MAP[next];
    pointerRef.current = { x: p.x, y: p.y, active: p.active };
    d33PointerRef.current = { x: p.x, y: p.y, isInteracting: p.active };
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (preset !== 'live' || reducedMotion) return;
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)));
    pointerRef.current = { x: nx, y: ny, active: true };
    d33PointerRef.current = { x: nx, y: ny, isInteracting: true };
  };

  const handleHeroPointerLeave = () => {
    if (preset !== 'live') return;
    pointerRef.current = { x: 0, y: 0, active: false };
    d33PointerRef.current = { x: 0, y: 0, isInteracting: false };
  };

  const setCtaState = useCallback(
    (engaged: boolean) => {
      ctaEngagedRef.current = engaged || ctaForced;
    },
    [ctaForced]
  );

  const toggleCtaForced = () => {
    setCtaForced((prev) => {
      const next = !prev;
      ctaEngagedRef.current = next;
      return next;
    });
  };

  return (
    <div className="proto-shell">
      <div className="proto-bar" role="toolbar" aria-label="Gateway E4.1 comparison controls">
        <div className="proto-bar-group">
          <span className="proto-tag">DEV ONLY // E4.1 GATEWAY</span>
          <button
            type="button"
            className={`proto-btn ${mode === 'candidate-3d' ? 'proto-btn--active' : ''}`}
            onClick={() => setMode('candidate-3d')}
          >
            New 3D Candidate
          </button>
          <button
            type="button"
            className={`proto-btn proto-btn--cyan ${mode === 'production-d33' ? 'proto-btn--active' : ''}`}
            onClick={() => setMode('production-d33')}
          >
            Existing D3.3
          </button>
          <button
            type="button"
            className={`proto-btn ${mode === 'reference' ? 'proto-btn--active' : ''}`}
            onClick={() => setMode('reference')}
          >
            Original Reference
          </button>
        </div>

        <div className="proto-bar-group">
          {(['live', 'left', 'right', 'up', 'down'] as CamPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              className={`proto-btn ${preset === p ? 'proto-btn--active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              {p === 'live' ? 'Live Pointer' : p}
            </button>
          ))}
          <button
            type="button"
            className="proto-btn"
            onClick={() => setEntranceToken((t) => t + 1)}
          >
            Replay Entrance
          </button>
          <button
            type="button"
            className={`proto-btn ${ctaForced ? 'proto-btn--active' : ''}`}
            onClick={toggleCtaForced}
          >
            CTA Surge: {ctaForced ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            className={`proto-btn ${reducedMotion ? 'proto-btn--active' : ''}`}
            onClick={() => setReducedMotion((r) => !r)}
          >
            Reduced: {reducedMotion ? 'On' : 'Off'}
          </button>
        </div>

        <div className="proto-telemetry">
          YAW {telemetry.yawDeg > 0 ? '+' : ''}
          {telemetry.yawDeg.toFixed(1)}° · PITCH {telemetry.pitchDeg > 0 ? '+' : ''}
          {telemetry.pitchDeg.toFixed(1)}° · CTA {telemetry.ctaBoost.toFixed(2)} · {telemetry.fps} FPS
        </div>
      </div>

      <section
        className="hero-frame"
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
      >
        <div className="hero-grid-floor" aria-hidden="true" />
        <div className="hero-rails" aria-hidden="true">
          <div className="hero-rail-tl" />
          <div className="hero-rail-tr" />
          <div className="hero-rail-bl" />
          <div className="hero-rail-br" />
        </div>

        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span className="hero-dot" aria-hidden="true" />
              <span>MEMBERSHIP // ENTER THE COLLECTIVE</span>
            </div>
            <h1 className="hero-h1">
              <span>Your curiosity.</span>
              <span>Your code.</span>
              <span className="accent">Your community.</span>
            </h1>
            <p className="hero-desc">
              You don&apos;t have to know everything to start. Bring your
              curiosity, find your people and build something extraordinary.
            </p>
            <div className="hero-ctas">
              <button
                type="button"
                className="cta-primary"
                onMouseEnter={() => setCtaState(true)}
                onMouseLeave={() => setCtaState(false)}
                onFocus={() => setCtaState(true)}
                onBlur={() => setCtaState(false)}
              >
                Join Coder&apos;s Hub →
              </button>
              <button type="button" className="cta-secondary">
                Meet the Community
              </button>
            </div>
            <div className="hero-meta">
              <span>Dr. Shyama Prasad Mukherjee University // Ranchi</span>
              <span className="cyan">
                {mode === 'candidate-3d'
                  ? 'MODE // TRUE 3D EXTRUDED CANDIDATE'
                  : mode === 'production-d33'
                    ? 'MODE // EXISTING D3.3 LAYERED'
                    : 'MODE // ORIGINAL REFERENCE ARTWORK'}
              </span>
            </div>
          </div>

          <div className="hero-stage">
            <svg
              aria-hidden="true"
              viewBox="0 0 560 440"
              className="hud-corners"
            >
              <path
                d="M 40 44 L 68 44 M 40 44 L 40 72"
                stroke="#324B40"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                d="M 520 396 L 492 396 M 520 396 L 520 368"
                stroke="#00E599"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>

            {mode === 'reference' ? (
              <img
                src="/assets/gateway/gateway-poster.png"
                alt="Original approved Digital Gateway reference artwork"
              />
            ) : mode === 'production-d33' ? (
              <Canvas
                key="d33-canvas"
                dpr={[1, 1.5]}
                camera={{ position: [0, 0, GATEWAY_CAM_Z], fov: GATEWAY_CAM_FOV, near: 0.1, far: 30 }}
                gl={{
                  alpha: true,
                  antialias: true,
                  powerPreference: 'default',
                  toneMapping: THREE.NoToneMapping,
                }}
              >
                <GatewayLayeredAssembly
                  pointerRef={d33PointerRef}
                  isCtaEngagedRef={ctaEngagedRef}
                  onLoaded={() => undefined}
                  onContextLost={() => undefined}
                />
              </Canvas>
            ) : (
              <Canvas
                key="e41-3d-canvas"
                dpr={[1, 1.5]}
                camera={{ position: [0, 0, GATEWAY_3D_CAM_Z], fov: GATEWAY_3D_CAM_FOV, near: 0.1, far: 30 }}
                gl={{
                  alpha: true,
                  antialias: true,
                  powerPreference: 'default',
                  toneMapping: THREE.NoToneMapping,
                }}
              >
                <Gateway3DMonument
                  pointerRef={pointerRef}
                  ctaEngagedRef={ctaEngagedRef}
                  entranceToken={entranceToken}
                  reducedMotion={reducedMotion}
                  onTelemetry={setTelemetry}
                />
              </Canvas>
            )}
          </div>
        </div>
      </section>

      <footer className="proto-notes">
        <span>
          HYBRID 3D RECONSTRUCTION: Outer Brushed-Titanium Armour (Ring A) + Single Dominant Emerald Entrance Arch (Ring B) + Deep Z-Attenuated Metallic Tunnel Sleeves (Rings B–D) + Atmospheric Chamber Mist + 2 Hairline 3D Orbital Filaments + 48-Particle Funnel.
        </span>
        <span>
          Move pointer anywhere across the hero stage or click Left / Right / Up / Down presets to inspect real recessed sidewalls and internal occlusion.
        </span>
      </footer>
    </div>
  );
}
