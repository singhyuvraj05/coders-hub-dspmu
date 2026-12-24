import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { GatewayPrototypeCanvas, type PrototypePointerState } from './GatewayPrototypeCanvas';

type ViewMode = 'prototype' | 'original' | 'reconstruction';

function checkWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function GatewayPrototypeApp() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<PrototypePointerState>({ x: 0, y: 0, isInteracting: false });

  const [viewMode, setViewMode] = useState<ViewMode>('prototype');
  const [parallaxPreset, setParallaxPreset] = useState<'auto' | 'left' | 'right' | 'max'>('auto');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [webglOk, setWebglOk] = useState<boolean>(() =>
    typeof window !== 'undefined' ? checkWebGL() : false
  );
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [isTabActive, setIsTabActive] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [fpsDisplay, setFpsDisplay] = useState<string>('Sampling...');
  const [pointerCoords, setPointerCoords] = useState<string>('0.00, 0.00');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    const onVis = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const el = stageRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry) setIsVisible(entry.isIntersecting);
        },
        { threshold: 0.05 }
      );
      observer.observe(el);
    }

    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
      observer?.disconnect();
    };
  }, []);

  // Measure live rAF frame pacing for honest runtime reporting
  useEffect(() => {
    if (viewMode !== 'prototype' || reducedMotion || !webglOk || !isVisible || !isTabActive) {
      return;
    }
    let frames = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - lastTime;
      if (elapsed >= 1000) {
        const fps = Math.round((frames * 1000) / elapsed);
        setFpsDisplay(`${fps} FPS (${(elapsed / frames).toFixed(1)} ms)`);
        frames = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, reducedMotion, webglOk, isVisible, isTabActive]);

  const applyPresetPointer = useCallback((preset: 'auto' | 'left' | 'right' | 'max') => {
    setParallaxPreset(preset);
    if (preset === 'left') {
      pointerRef.current = { x: -1.0, y: 0.0, isInteracting: true };
      setPointerCoords('-1.00, 0.00 (Left)');
    } else if (preset === 'right') {
      pointerRef.current = { x: 1.0, y: 0.0, isInteracting: true };
      setPointerCoords('+1.00, 0.00 (Right)');
    } else if (preset === 'max') {
      pointerRef.current = { x: 1.0, y: 1.0, isInteracting: true };
      setPointerCoords('+1.00, +1.00 (Max)');
    } else {
      pointerRef.current = { x: 0.0, y: 0.0, isInteracting: false };
      setPointerCoords('0.00, 0.00 (Rest)');
    }
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return; // Preserve normal mobile scrolling
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));
    pointerRef.current = { x: clampedX, y: clampedY, isInteracting: true };
    setParallaxPreset('auto');
    setPointerCoords(`${clampedX.toFixed(2)}, ${clampedY.toFixed(2)}`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (parallaxPreset === 'auto') {
      pointerRef.current = { x: 0, y: 0, isInteracting: false };
      setPointerCoords('0.00, 0.00 (Rest)');
    }
  }, [parallaxPreset]);

  const canRender3D = viewMode === 'prototype' && webglOk && !reducedMotion;
  const activeCanvasLoop = canRender3D && isVisible && isTabActive;
  const clampedDpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;

  return (
    <div className="proto-page proto-grid-bg">
      <div className="proto-shell">
        <header className="proto-header">
          <div>
            <div className="proto-mono" style={{ color: 'var(--primary)' }}>
              DEV PROTOTYPE // EXCLUDED FROM PRODUCTION BUILD
            </div>
            <div className="proto-mono" style={{ color: 'var(--on-variant)', marginTop: 4 }}>
              PHASE D3.1 — LAYERED DIGITAL GATEWAY FEASIBILITY
            </div>
          </div>
          <div className="proto-mono" style={{ color: 'var(--cyan-rim)' }}>
            JOIN HERO EQUIVALENT FRAMING (4:3 / MAX 512PX)
          </div>
        </header>

        <section className="proto-hero-grid" aria-label="Isolated Join Hero Framing">
          <div>
            <div className="proto-mono" style={{ color: 'var(--primary)' }}>
              MEMBERSHIP // ENTER THE COLLECTIVE
            </div>
            <h1 className="proto-heading">
              Your curiosity. Your code.{' '}
              <span style={{ color: 'var(--primary)' }}>Your community.</span>
            </h1>
            <p className="proto-subcopy">
              Isolated development verification canvas matching Join Us Hero proportions. Move
              pointer across the gateway or use test presets below to evaluate architectural depth,
              bleed margins, and silhouette fidelity against the original Stitch render.
            </p>

            <div className="proto-controls" role="group" aria-label="Display Mode">
              <button
                type="button"
                className="proto-btn"
                aria-pressed={viewMode === 'prototype'}
                onClick={() => {
                  setIsReady(false);
                  setWebglOk(checkWebGL());
                  setViewMode('prototype');
                }}
              >
                Layered R3F Prototype
              </button>
              <button
                type="button"
                className="proto-btn"
                aria-pressed={viewMode === 'original'}
                onClick={() => {
                  setIsReady(false);
                  setViewMode('original');
                }}
              >
                Original Artwork
              </button>
              <button
                type="button"
                className="proto-btn"
                aria-pressed={viewMode === 'reconstruction'}
                onClick={() => {
                  setIsReady(false);
                  setViewMode('reconstruction');
                }}
              >
                Static Composite
              </button>
            </div>

            <div className="proto-controls" role="group" aria-label="Parallax Position Presets">
              <button
                type="button"
                className="proto-btn"
                aria-pressed={parallaxPreset === 'auto'}
                onClick={() => applyPresetPointer('auto')}
              >
                Rest (0, 0)
              </button>
              <button
                type="button"
                className="proto-btn"
                aria-pressed={parallaxPreset === 'left'}
                onClick={() => applyPresetPointer('left')}
              >
                Left (-1, 0)
              </button>
              <button
                type="button"
                className="proto-btn"
                aria-pressed={parallaxPreset === 'right'}
                onClick={() => applyPresetPointer('right')}
              >
                Right (+1, 0)
              </button>
              <button
                type="button"
                className="proto-btn"
                aria-pressed={parallaxPreset === 'max'}
                onClick={() => applyPresetPointer('max')}
              >
                Max Corner (+1, +1)
              </button>
            </div>
          </div>

          <div
            ref={stageRef}
            className="proto-stage-wrap"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            aria-label="Digital Gateway Feasibility Stage"
          >
            {/* Fallback / Static modes */}
            {!canRender3D || !isReady ? (
              <img
                src={
                  viewMode === 'reconstruction'
                    ? '/assets-src/gateway/output/recon_composite_cleaned.png'
                    : '/assets-src/legacy-stitch/gateway_collective.jpg'
                }
                alt="Coder's Hub Digital Gateway artwork"
                width={1200}
                height={896}
                className="proto-gateway-mask"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  mixBlendMode: 'lighten',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              />
            ) : null}

            {/* Isolated Layered R3F Canvas */}
            {canRender3D ? (
              <div
                className="proto-gateway-mask"
                style={{
                  position: 'absolute',
                  inset: 0,
                  mixBlendMode: 'lighten',
                  opacity: isReady ? 1 : 0,
                  transition: 'opacity 300ms ease',
                }}
              >
                <GatewayPrototypeCanvas
                  isActive={activeCanvasLoop}
                  pointerRef={pointerRef}
                  maxParallaxScale={parallaxPreset === 'max' ? 1.15 : 1.0}
                  onReady={() => setIsReady(true)}
                  onContextLost={() => setWebglOk(false)}
                />
              </div>
            ) : null}
          </div>
        </section>

        <section className="proto-telemetry" aria-label="Runtime Metrics">
          <div>
            <div className="proto-mono" style={{ color: 'var(--on-variant)' }}>Mode</div>
            <div className="proto-mono" style={{ marginTop: 4, color: 'var(--primary)' }}>
              {canRender3D ? 'LAYERED R3F ACTIVE' : viewMode.toUpperCase()}
            </div>
          </div>
          <div>
            <div className="proto-mono" style={{ color: 'var(--on-variant)' }}>Frame Rate</div>
            <div className="proto-mono" style={{ marginTop: 4 }}>
              {canRender3D ? fpsDisplay : 'STATIC (0 FPS)'}
            </div>
          </div>
          <div>
            <div className="proto-mono" style={{ color: 'var(--on-variant)' }}>Effective DPR</div>
            <div className="proto-mono" style={{ marginTop: 4 }}>{clampedDpr.toFixed(2)} (Cap 1.50)</div>
          </div>
          <div>
            <div className="proto-mono" style={{ color: 'var(--on-variant)' }}>Pointer Offset</div>
            <div className="proto-mono" style={{ marginTop: 4 }}>{pointerCoords}</div>
          </div>
          <div>
            <div className="proto-mono" style={{ color: 'var(--on-variant)' }}>Motion / WebGL</div>
            <div className="proto-mono" style={{ marginTop: 4 }}>
              {reducedMotion ? 'REDUCED' : 'STANDARD'} / {webglOk ? 'WEBGL OK' : 'FALLBACK'}
            </div>
          </div>
        </section>

        <section className="proto-compare-grid" aria-label="Asset Extraction Diagnostic Sheets">
          <div className="proto-card">
            <div className="proto-mono" style={{ color: 'var(--primary)', marginBottom: 10 }}>
              Static Composite vs Original (Native Ratio)
            </div>
            <img
              src="/assets-src/gateway/output/cmp_original_vs_reconstructed.png"
              alt="Side-by-side Original vs Raw Composite vs Cleaned Composite"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
          <div className="proto-card">
            <div className="proto-mono" style={{ color: 'var(--primary)', marginBottom: 10 }}>
              Extracted Layers & Contrasting Backgrounds
            </div>
            <img
              src="/assets-src/gateway/output/contact_sheet_layers.png"
              alt="Extracted gateway depth layers A through H"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
