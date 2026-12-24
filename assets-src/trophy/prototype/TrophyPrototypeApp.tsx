import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  TrophyPrototypeCanvas,
  type MotionVariant,
  type TrophyPointerState,
} from './TrophyPrototypeCanvas';

type PreviewMode = 'hero-interactive' | 'original' | 'side-by-side';

function checkWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

export function TrophyPrototypeApp() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<TrophyPointerState>({ x: 0, y: 0, isInteracting: false });

  const [mode, setMode] = useState<PreviewMode>('hero-interactive');
  const [motionVariant, setMotionVariant] = useState<MotionVariant>('refined');
  const [replayCounter, setReplayCounter] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [previewReducedMotion, setPreviewReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [webglOk, setWebglOk] = useState<boolean>(() =>
    typeof window !== 'undefined' ? checkWebGL() : false
  );
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [isTabActive, setIsTabActive] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [fpsText, setFpsText] = useState<string>('Sampling...');
  const [stageText, setStageText] = useState<string>('INITIALIZING');
  const [pointerText, setPointerText] = useState<string>('0.00, 0.00 (Rest)');

  useEffect(() => {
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
      document.removeEventListener('visibilitychange', onVis);
      observer?.disconnect();
    };
  }, []);

  const canRender3D =
    mode !== 'original' && webglOk && !previewReducedMotion;
  const activeLoop = canRender3D && isVisible && isTabActive && !isPaused;

  useEffect(() => {
    if (!activeLoop) return;
    let frames = 0;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - last;
      if (elapsed >= 1000) {
        const fps = Math.round((frames * 1000) / elapsed);
        setFpsText(`${fps} FPS (${(elapsed / frames).toFixed(1)} ms)`);
        frames = 0;
        last = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeLoop]);

  const handlePointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)));
    pointerRef.current = { x: nx, y: ny, isInteracting: true };
    setPointerText(`${nx.toFixed(2)}, ${ny.toFixed(2)}`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current = { x: 0, y: 0, isInteracting: false };
    setPointerText('0.00, 0.00 (Rest)');
  }, []);

  const handleReset = useCallback(() => {
    pointerRef.current = { x: 0, y: 0, isInteracting: false };
    setPointerText('0.00, 0.00 (Reset)');
  }, []);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    if (mode === 'original') {
      setIsReady(false);
      setWebglOk(checkWebGL());
      setMode('hero-interactive');
    }
    setReplayCounter((c) => c + 1);
    stageRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [mode]);

  const clampedDpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;

  const renderInteractiveSquare = () => (
    <div
      ref={stageRef}
      className="t-stage-square"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive Titanium Trophy Feasibility Stage"
    >
      {!canRender3D || !isReady ? (
        <img
          src="/assets-src/trophy/output/trophy_sculpture_c.png"
          alt="Coder's Hub DSPMU Titanium Trophy clean alpha static fallback"
          width={1024}
          height={1024}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {canRender3D ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: isReady ? 1 : 0,
            transition: 'opacity 260ms ease',
          }}
        >
          <TrophyPrototypeCanvas
            isActive={activeLoop}
            isPaused={isPaused}
            replayCounter={replayCounter}
            motionVariant={motionVariant}
            pointerRef={pointerRef}
            onReady={() => setIsReady(true)}
            onContextLost={() => setWebglOk(false)}
            onStageReport={setStageText}
          />
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="t-page t-blueprint">
      <div className="t-shell">
        <header className="t-topbar">
          <div>
            <div className="t-mono" style={{ color: 'var(--primary)' }}>
              DEV PROTOTYPE // EXCLUDED FROM PRODUCTION BUILD
            </div>
            <div className="t-mono" style={{ color: 'var(--on-variant)', marginTop: 4 }}>
              PHASE D4.1C — ORBITAL RIBBON RESTORATION &amp; MOTION VERIFICATION
            </div>
          </div>
          <div className="t-mono" style={{ color: 'var(--cyan-rim)' }}>
            ACHIEVEMENTS HERO EQUIVALENT (SQUARE MAX 448PX)
          </div>
        </header>

        <div className="t-controls-bar" role="toolbar" aria-label="Prototype Verification Controls">
          <button
            type="button"
            className="t-btn"
            aria-pressed={mode === 'hero-interactive'}
            onClick={() => {
              setIsReady(false);
              setWebglOk(checkWebGL());
              setMode('hero-interactive');
            }}
          >
            Interactive Hero Preview
          </button>
          <button
            type="button"
            className="t-btn"
            aria-pressed={mode === 'side-by-side'}
            onClick={() => {
              setIsReady(false);
              setWebglOk(checkWebGL());
              setMode('side-by-side');
            }}
          >
            Side-by-Side Comparison
          </button>
          <button
            type="button"
            className="t-btn"
            aria-pressed={mode === 'original'}
            onClick={() => {
              setIsReady(false);
              setMode('original');
            }}
          >
            Original Artwork Only
          </button>
          <button type="button" className="t-btn" onClick={handleReplay}>
            Replay Entrance
          </button>
          <button
            type="button"
            className="t-btn"
            aria-pressed={isPaused}
            onClick={() => setIsPaused((p) => !p)}
          >
            {isPaused ? 'Resume Motion' : 'Pause Motion'}
          </button>
          <button type="button" className="t-btn" onClick={handleReset}>
            Reset Pointer
          </button>
          <button
            type="button"
            className="t-btn"
            aria-pressed={motionVariant === 'baseline'}
            onClick={() => setMotionVariant('baseline')}
          >
            D4.1 Baseline
          </button>
          <button
            type="button"
            className="t-btn"
            aria-pressed={motionVariant === 'refined'}
            onClick={() => setMotionVariant('refined')}
          >
            D4.1B Refined
          </button>
          <button
            type="button"
            className="t-btn"
            aria-pressed={previewReducedMotion}
            onClick={() => {
              setIsReady(false);
              setPreviewReducedMotion((r) => !r);
            }}
          >
            Reduced-Motion Preview
          </button>
        </div>

        {mode === 'side-by-side' ? (
          <section className="t-sbs-grid" aria-label="Original vs Prototype Side-by-Side Comparison">
            <div className="t-sbs-card">
              <div className="t-mono" style={{ color: 'var(--on-variant)', marginBottom: 12 }}>
                REFERENCE ARTWORK (trophy_legacy.jpg)
              </div>
              <div className="t-stage-square t-achievements-atmo">
                <img
                  src="/assets-src/legacy-stitch/trophy_legacy.jpg"
                  alt="Original Titanium Trophy reference artwork"
                  width={1024}
                  height={1024}
                  className="t-fallback-blend"
                  style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                />
              </div>
            </div>
            <div className="t-sbs-card">
              <div className="t-mono" style={{ color: 'var(--primary)', marginBottom: 12 }}>
                INTERACTIVE EXHIBITION ({motionVariant === 'refined' ? 'D4.1B REFINED' : 'D4.1 BASELINE'})
              </div>
              <div className="t-achievements-atmo" style={{ borderRadius: 2 }}>
                {renderInteractiveSquare()}
              </div>
            </div>
          </section>
        ) : (
          <section className="t-hero-section t-achievements-atmo" aria-label="Achievements Hero Display Equivalent">
            <div
              aria-hidden="true"
              className="t-spatial-floor"
              style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 220, pointerEvents: 'none' }}
            />
            <div className="t-hero-grid">
              <div>
                <div className="t-mono" style={{ color: 'var(--primary)' }}>
                  ■ ACHIEVEMENTS // THE LEGACY ARCHIVE
                </div>
                <h1 className="t-title">
                  <span style={{ display: 'block' }}>Beyond the challenge.</span>
                  <span style={{ display: 'block', color: 'var(--primary)' }}>Beyond the ordinary.</span>
                </h1>
                <p className="t-desc">
                  Every breakthrough begins with curiosity. Every achievement tells a story of
                  dedication, collaboration and the courage to build.
                </p>
              </div>
              <div>
                {mode === 'original' ? (
                  <div className="t-stage-square">
                    <img
                      src="/assets-src/legacy-stitch/trophy_legacy.jpg"
                      alt="Original Titanium Trophy artwork"
                      width={1024}
                      height={1024}
                      className="t-fallback-blend"
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                    />
                  </div>
                ) : (
                  renderInteractiveSquare()
                )}
              </div>
            </div>
          </section>
        )}

        <section className="t-telemetry" aria-label="Trophy Prototype Runtime Metrics">
          <div>
            <div className="t-mono" style={{ color: 'var(--on-variant)' }}>Render State</div>
            <div className="t-mono" style={{ marginTop: 4, color: 'var(--primary)' }}>
              {canRender3D ? stageText : previewReducedMotion ? 'REDUCED-MOTION STATIC' : 'ORIGINAL STATIC'}
            </div>
          </div>
          <div>
            <div className="t-mono" style={{ color: 'var(--on-variant)' }}>Frame Rate</div>
            <div className="t-mono" style={{ marginTop: 4 }}>
              {activeLoop ? fpsText : 'STATIC (0 FPS)'}
            </div>
          </div>
          <div>
            <div className="t-mono" style={{ color: 'var(--on-variant)' }}>Effective DPR</div>
            <div className="t-mono" style={{ marginTop: 4 }}>{clampedDpr.toFixed(2)} (Cap 1.50)</div>
          </div>
          <div>
            <div className="t-mono" style={{ color: 'var(--on-variant)' }}>Pointer Offset</div>
            <div className="t-mono" style={{ marginTop: 4 }}>{pointerText}</div>
          </div>
          <div>
            <div className="t-mono" style={{ color: 'var(--on-variant)' }}>Active Motion Mode</div>
            <div
              className="t-mono"
              data-testid="active-motion-mode"
              style={{
                marginTop: 4,
                color: motionVariant === 'refined' ? 'var(--primary)' : 'var(--cyan-rim)',
              }}
            >
              {canRender3D
                ? motionVariant === 'refined'
                  ? 'D4.1B REFINED'
                  : 'D4.1 BASELINE'
                : 'STATIC FALLBACK'}
            </div>
          </div>
          <div>
            <div className="t-mono" style={{ color: 'var(--on-variant)' }}>Capabilities</div>
            <div className="t-mono" style={{ marginTop: 4 }}>
              {previewReducedMotion ? 'REDUCED' : 'STANDARD'} / {webglOk ? 'WEBGL OK' : 'FALLBACK'}
            </div>
          </div>
        </section>

        <section style={{ marginTop: 24 }} className="t-sbs-card" aria-label="D4.1C Extraction Before/After and Ribbon Diagnostics">
          <div className="t-mono" style={{ color: 'var(--primary)', marginBottom: 10 }}>
            D4.1C EXTRACTION COMPARISON (B vs C), MULTI-BG AUDIT &amp; CONTINUOUS SPLINE ORBITAL MASKS
          </div>
          <img
            src="/assets-src/trophy/output/diag_extraction_b_vs_c.png"
            alt="Before and after comparison showing D4.1B fragmented ribbons versus D4.1C continuous fitted spline ribbons"
            style={{ width: '100%', height: 'auto', display: 'block', marginBottom: 16 }}
          />
          <div className="t-sbs-grid" style={{ gap: 16 }}>
            <img
              src="/assets-src/trophy/output/diag_artifact_audit_c.png"
              alt="Clean alpha D4.1C trophy composite tested across pure black, hero dark emerald, contrasting gray, and checkerboard"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
            <img
              src="/assets-src/trophy/output/trophy_masks_orbs_c.png"
              alt="Continuous spline orbital masks Band A (red), Band B (green), and bevel edges (blue)"
              style={{ width: '100%', height: 'auto', display: 'block', background: '#050807' }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
