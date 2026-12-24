# Phase F3A Responsive Integrity, Runtime Diagnostics & Performance Baseline — Coder's Hub DSPMU

- **Date:** 2026-12-24
- **Scope:** Phase F3A ONLY — mobile resize overflow investigation, `THREE.Clock` warning ownership, preload scoping across all 8 direct routes, WebGL 2-cycle lifecycle, and evidence-based performance baseline. No Phase F3B, G, or H work; no new dependencies; no `-ExecutionPolicy Bypass`; no edits to `node_modules/` or the 3 WebGL scenes.
- **Status:** **COMPLETE — READY FOR INDEPENDENT REVIEW & PHASE F3B AUTHORIZATION.**

---

## 1. Mobile Overflow Investigation (Scenario A vs Scenario B, `393 × 852`)

| Scenario / Check | Classification | Evidence |
| --- | --- | --- |
| Scenario A — Direct load at `393 × 852` | **Confirmed Clean** | `body`, `header`: `x=0, w=378` (viewport minus Windows scrollbar); `#mobile-menu-toggle`: `x=314, w=44, right=358`; `canvas`: `x=55, w=268, right=323`; `#interactive-terminal`, `.e3-team-card`, `#achievements-heading`: `x=20, w=338, right=358`. `mouse.wheel(300, 0)` left `body.x=0`. |
| Scenario B — Real viewport resize `1440×900 → 393×852` without refresh | **Partially Reproduced (Sub-defect Confirmed & Resolved) / Document-Pan Browser-Specific** | Layout shell (`body`, `header`, `#mobile-menu-toggle`, terminal, team cards, `#achievements-heading`) all resized cleanly to `378px`/`338px` with `body.x=0` and zero horizontal pan. **HOWEVER, before the F3A fix**, `<canvas>` transiently retained Three.js inline pixel widths (`636.33px`, `right=691.33px` on `1440→393`, and `460.33px`, `right=515.33px` on `1024→393`) because `SpatialStageShell` lacked `overflow-hidden` and `<canvas>` lacked `max-width: 100%; max-height: 100%` while R3F's ResizeObserver caught up. |
| Brave/Chromium DevTools Device Toolbar document-wide pan (header/terminal/Milestones clipped) | **Browser-specific / Unverified** | Document-wide clipping of header, hamburger, terminal, and Milestones did **not** reproduce during standard viewport resizing in the isolated Chromium browser. Brave's `Toggle Device Toolbar` without reload can retain desktop visual-viewport zoom/layout-viewport heuristics (and/or react to the unclipped transient `691.33px` canvas box). Re-test manually on the rebuilt preview in Brave DevTools inspecting `window.innerWidth`, `window.visualViewport.width`, `window.visualViewport.scale`, and `document.documentElement.scrollWidth`. |

### Exact Corrective Fix Applied (**Resolved**)
- [SpatialStageShell.tsx](file:///c:/Users/user/Projects/coders-hub-dspmu/src/components/visualizations/shared/SpatialStageShell.tsx): added `spatial-canvas-host` and `overflow-hidden` on the `absolute inset-0 z-10` R3F layer wrapper.
- [surfaces.css](file:///c:/Users/user/Projects/coders-hub-dspmu/src/styles/surfaces.css): added `.spatial-canvas-host canvas { max-width: 100%; max-height: 100%; }` (zero blanket `overflow-x: hidden`/`clip` added; viewport meta remains zoomable `width=device-width, initial-scale=1.0`).
- **After-fix verification:** Both `1440×900 → 393×852` and `1024×768 → 393×852` immediately measured `canvas.width = 268` (`<= parentW = 268`, `right = 323`) with zero protrusion on the very first read tick.

### Multi-Width & Breakpoint Matrix (`12/12` Widths + Breakpoint Pairs, Zero Horizontal Pan)
- **Widths (no refresh from `1440×900`):** `320`, `360`, `375`, `390`, `393`, `412`, `430`, `768`, `1024`, `1280`, `1366`, `1440px` — all `body.x=0`, `body.width = header.width = viewport - scrollbar`, zero flagged elements post-fix.
- **Exact breakpoint pairs:** `639↔640`, `767↔768`, `1023↔1024`, portrait↔landscape `393×852 ↔ 852×393` — all `body.x=0`, `#mobile-menu-toggle` toggled accurately across `1023↔1024`.

---

## 2. `THREE.Clock` Deprecation Warning (**Dependency-Owned**)
- **Installed versions (`node_modules/` & `package-lock.json`):** `three@0.187.0`, `@react-three/fiber@9.8.2` (peer dep `three: >=0.156`).
- **Application code:** `0` references to `THREE.Clock`, `new Clock`, or `state.clock` across `src/` (enforced by `tests/phase-f3a.test.ts`).
- **Exact caller:** `node_modules/@react-three/fiber/dist/events-e51d7528.esm.js:1207` (`clock: new THREE.Clock(),`; also CJS builds `events-0dab3c53.cjs.dev.js:1232` & `events-98e95d43.cjs.prod.js:1232`). Warning emitted by `node_modules/three/build/three.core.js` (`@deprecated, r183`).
- **Action taken:** None (per governance — no `node_modules` edits, no warning suppression, no unapproved dependency changes). Revisit when `@react-three/fiber` migrates internally to `THREE.Timer`.

---

## 3. Poster Preload & Direct Route Network Findings (**Confirmed**)
Direct loads of all 8 routes on `http://127.0.0.1:4173/` (`HTTP 200` on all 8):
- **`/`:** `1` `<link rel="preload" as="image" href="/assets/shield/developer-core-poster.png">`.
- **`/about`, `/events`, `/projects`, `/team`, `/achievements`, `/gallery`, `/join`:** `0` `<link rel="preload">` tags.
- `three-vendor-ROZYetLQ.js` excluded from `dist/index.html` (`THREE_IN_INDEX=False`).

---

## 4. WebGL & Route Lifecycle (**Confirmed**)
2 full SPA cycles (`Home → Achievements → Join → Events → Projects → Team → Gallery → Home` at `1440×900`):
- Strictly `1` `<canvas>` on `/`, `/achievements`, `/join` (`636.33×477.25`, `448×448`, `512×382.5` both cycles).
- Strictly `0` `<canvas>` on `/events`, `/projects`, `/team`, `/gallery`.
- Motion pause/resume (`On → Paused → On`) kept `canvasCount = 1` with zero remounts.
- Zero HUD `ConsoleErrors`, zero visual degradation on Cycle 2 Home shield (`step_13_shot_1_f3a_cycle2_home_1440.png`).

---

## 5. Performance Baseline & Bundle Comparison (F3A vs F2)

| Asset / Metric | Phase F2 | Phase F3A | Delta |
| --- | --- | --- | --- |
| `dist/index.html` | `2.51 kB` (`1.01 kB` gz) | `2.51 kB` (`1.01 kB` gz) | `0.00 kB` |
| `dist/assets/index-*.css` | `167.32 kB` (`23.68 kB` gz) | `167.40 kB` (`23.71 kB` gz) | `+0.08 kB` (`+0.03 kB` gz) |
| `dist/assets/index-*.js` | `113.35 kB` (`27.78 kB` gz) | `113.35 kB` (`27.78 kB` gz) | `0.00 kB` |
| `SpatialStageShell-*.js` | `4.06 kB` (`1.92 kB` gz) | `4.10 kB` (`1.94 kB` gz) | `+0.04 kB` (`+0.02 kB` gz) |
| Initial preloaded JS (12 chunks) | `125.33 kB` gz | `125.35 kB` gz | `+0.02 kB` gz |
| `three-vendor-*.js` (lazy-only) | `917.69 kB` (`242.37 kB` gz) | `917.69 kB` (`242.37 kB` gz) | `0.00 kB` |
| **Total `dist/assets/` footprint** | — (newly measured) | **`6.52 MB`** (`4.75 MB` img / `1.60 MB` raw JS / `167.4 kB` raw CSS) | Baseline |

### `public/assets/` Runtime Audit (`16` files, `4,752.6 kB` copied to `dist/`)
- **Unused legacy JPEGs (`1,530.5 kB` = `32.2%` of image bytes / `23.5%` of `dist/`):** `gateway_collective.jpg` (`580.8 kB`), `trophy_legacy.jpg` (`486.0 kB`), `shield-framebreaker.jpg` (`463.7 kB`, code comment only).
- **Actively loaded Gateway/Trophy/Shield/Logo PNGs (`3,222.1 kB`):** `gateway-poster.png` (`751.6 kB`), `trophy-sculpture.png` (`498.9 kB`), `gateway/layer-b-emerald.png` (`334.5 kB`), `gateway/layer-h-ground.png` (`326.3 kB`), `gateway/layer-a-armour.png` (`289.9 kB`), `developer-core-poster.png` (`243.7 kB`), `gateway/layer-c-tunnel.png` (`147.6 kB`), `trophy/masks-normals.png` (`127.3 kB`), `gateway/masks-efg.png` (`126.0 kB`), `trophy/masks-orbs.png` (`125.8 kB`), `gateway/layer-d-void.png` (`103.8 kB`), `coders-hub-logo.png` (`74.0 kB`), `trophy/masks-zone.png` (`72.6 kB`).

### Code-Inspected Runtime Safeguards
- Adaptive DPR capped at `1.75×` (`getAdaptiveDpr()`); offscreen & hidden-tab suspension (`useSceneActivity` + `AtmosphericBackdrop` per-signal `IntersectionObserver`); zero `setInterval`; passive scroll/pointer listeners with full cleanup; CSS animations use transform/opacity; `MotionProvider` guards hero trace & revealed sections via refs (zero per-frame React renders).

---

## 6. Unverified / Deferred Manual QA (Not Claimed as Passed)
- `window.visualViewport.width` / `.scale`, `document.documentElement.scrollWidth`, live Brave `Toggle Device Toolbar` without refresh, `200%` browser zoom.
- Real-user Core Web Vitals (`FCP`, `LCP`, `CLS`, `INP`), Lighthouse scores, live FPS, dropped frames, long tasks, heap growth over repeated navigation.
- Physical **HP ProBook 440 G8 (Intel Iris Xe, 8 GB RAM, Windows 11)** GPU/memory/thermals validation.
- Live DevTools Network tab check confirming zero duplicate asset downloads and inner-route preload silence in Brave.

---

## 7. Prioritized Recommendations for Phase F3B (**Deferred**)
1. **High Impact / Low Risk — Remove unused legacy JPEGs from `public/assets/` (`-1.53 MB` `dist/`):** Confirm no external fallback reference is needed, then archive `gateway_collective.jpg`, `trophy_legacy.jpg`, and `shield-framebreaker.jpg` outside `public/` (keep copies in `docs/design-references/` or `assets-src/`).
2. **High Impact / Low–Med Risk — Optimize runtime PNG posters (`gateway-poster.png` `751.6 kB`, `trophy-sculpture.png` `498.9 kB`, `developer-core-poster.png` `243.7 kB`):** Convert visual color posters/layers to high-quality WebP (with careful visual diffing and alpha check; keep data masks `masks-*.png` lossless PNG/WebP to avoid shader distortion). Expected reduction: ~`1.5–2.2 MB` across `/`, `/achievements`, `/join`.
3. **Med Impact / Low Risk — Self-host subsetted WOFF2 fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`):** Eliminates external Google Fonts stylesheet round-trip / render-blocking on slower campus Wi-Fi while preserving metric-matched fallbacks.
4. **Low Impact / Low Risk — R3F `<Canvas>` `resize={{ scroll: false }}` evaluation:** Minor main-thread reduction during scroll on integrated GPUs; verify zero resize regression before keeping.
5. **Deferred Maintenance — Track `@react-three/fiber` upgrade:** Once a release migrates off `THREE.Clock` to `THREE.Timer`, upgrade to eliminate the upstream Three.js `r183+` deprecation warning cleanly.

---

# Phase F3B — Production Performance Optimization & Pre-Deployment Hardening

- **Date:** 2026-12-24
- **Scope:** Phase F3B ONLY — legacy asset archival, safe image/font/runtime evaluation, R3F scroll-resize overhead removal, `vercel.json` / production delivery audit, and regression checks ahead of an internal club preview deployment. No deployment performed; no Phase G/H work; no new packages; no `-ExecutionPolicy Bypass`.
- **Status:** **READY FOR INTERNAL PREVIEW DEPLOYMENT AUTHORIZATION** (no hard blockers; one non-blocking hosting advisory noted below).

## F3B.1 Implemented Optimizations & Reasoning
1. **Archived 3 unused legacy JPEGs (`-1,530,572 B` / `-1.53 MB` deployment output):**
   - `public/assets/gateway_collective.jpg` (`580,821 B`, SHA-256 `E7543AC09DAB`) → `assets-src/legacy-stitch/gateway_collective.jpg`
   - `public/assets/trophy_legacy.jpg` (`486,034 B`, SHA-256 `009C56C8CB35`) → `assets-src/legacy-stitch/trophy_legacy.jpg`
   - `public/assets/shield-framebreaker.jpg` (`463,717 B`, SHA-256 `4BB074CE43F5`) → `assets-src/legacy-stitch/shield-framebreaker.jpg`
   - Updated the two isolated dev-only prototype paths (`GatewayPrototypeStage.tsx`, `TrophyPrototypeApp.tsx`) and `ASSET_INVENTORY.md`.
   - **Total deployment size vs visitor download size:** Deployment output shrank **`-1.53 MB` (`-23.5%`)**, while **initial visitor download size is unchanged (`0 kB` delta)** because production pages never requested those 3 JPEGs.
2. **Disabled avoidable R3F scroll-triggered layout reads (`SharedCanvasFrame.tsx`):**
   - Confirmed R3F `9.8.2` defaults to `resize={{ scroll: true, debounce: { scroll: 50, resize: 0 } }}` (`react-three-fiber.esm.js:43`). Confirmed `0` R3F raycasting handlers inside `<Canvas>` across all 3 stages; `SpatialStageShell` and `DigitalGatewayStage` measure their own container strictly on `pointermove`.
   - Set `resize={{ scroll: false, debounce: { resize: 0, scroll: 50 } }}`, eliminating unnecessary scroll-stop `getBoundingClientRect` work while keeping `resize: 0` instant ResizeObserver responsiveness and adaptive DPR (`<= 1.75×`).

## F3B.2 Deferred Safe Decisions (No Speculative Changes)
- **Runtime PNG → WebP compression (deferred):** Local machine has no `cwebp`, `ffmpeg`, `magick`, `oxipng`, `pngquant`, `sharp`, `jimp`, `imagemin`, `pngjs`, Python `PIL`/Pillow, or local `.venv`. All active runtime PNGs (`3,222.0 kB` across 13 files — including `gateway-poster.png`, `trophy-sculpture.png`, `developer-core-poster.png`, `gateway/layer-*.png`, and shader masks `masks-efg.png` & `trophy/masks-*.png`) remain untouched to preserve exact alpha, dark metallic gradients, and shader data accuracy.
- **Font self-hosting (deferred):** Zero licensed local `.woff2`/`.ttf`/`.otf` font files exist in the workspace. Google Fonts `<link>` + metric-adjusted local fallback `@font-face` rules remain intact; `@fontsource` self-hosting is recommended only with explicit user package authorization.
- **Upstream `THREE.Clock` warning (unchanged):** Dependency-owned (`@react-three/fiber@9.8.2` × `three@0.187.0`).

## F3B.3 Production Bundle & Output Comparison (F3B vs F3A)

| Asset / Metric | Phase F3A | Phase F3B | Delta |
| --- | --- | --- | --- |
| Total `dist/assets/` footprint | `6.52 MB` | **`4.99 MB`** (`4,985,331 B`) | **`-1.53 MB` (`-23.5%`)** |
| `dist/assets/` images (`count`) | `4,752.6 kB` (`16`) | **`3,222.0 kB` (`13`)** | **`-1,530.6 kB` (`-3` files)** |
| `dist/index.html` | `2.51 kB` (`1.01 kB` gz) | `2.51 kB` (`1.01 kB` gz) | `0.00 kB` |
| `dist/assets/index-*.css` | `167.40 kB` (`23.71 kB` gz) | `167.40 kB` (`23.71 kB` gz) | `0.00 kB` |
| `dist/assets/index-*.js` | `113.35 kB` (`27.78 kB` gz) | `113.35 kB` (`27.78 kB` gz) | `0.00 kB` |
| `SharedCanvasFrame-*.js` (lazy) | `2.40 kB` (`1.20 kB` gz) | `2.45 kB` (`1.23 kB` gz) | `+0.05 kB` (`+0.03 kB` gz) |
| Initial preloaded JS (12 chunks) | `125.35 kB` gz | `125.35 kB` gz | `0.00 kB` gz |
| `three-vendor-*.js` (lazy-only) | `917.69 kB` (`242.37 kB` gz) | `917.69 kB` (`242.37 kB` gz) | `0.00 kB` |

## F3B.4 Verification & Pre-Deployment Readiness
- **Automated:** `typecheck`, `lint`, `build` PASS (`BUILD_EXIT=0`, `1.55s`); **`77/77` tests** across **`24` files** (`2283.66ms`); `FILE_LEAKS=0`, `PROTOTYPE_CONTENT_LEAKS=0`, `APP_RAW_HTML_LEAKS=0`, `THREE_IN_INDEX=False`, `LEGACY_IN_DIST=0`, `STATIC_ASSET_REFS=13 MISSING=0`, `SRC_THREE_CLOCK_HITS=0`.
- **Responsive & WebGL regression (`http://127.0.0.1:4173/`):** `10/10` viewports (`320×568` through `1920×1080`) PASS (`body.x=0`, `canvas.width <= parentW`, zero pan); immediate `1440×900 → 393×852` shrink keeps `canvas.width = 268px`; all 3 WebGL stages (`/`, `/achievements`, `/join`) remain mounted and accurately sized after scroll down/up (`resize={{ scroll: false }}`) and motion pause/resume with zero HUD errors.
- **Pre-Deployment Readiness (`vercel.json`):** Valid SPA rewrite `/(.*) -> /index.html` confirmed. **Non-blocking hosting advisory (do not block preview deployment):** `vercel.json` applies `Cache-Control: public, max-age=31536000, immutable` to all of `/assets/(.*)`, which covers both Vite-hashed JS/CSS chunks *and* unhashed `public/assets/*.png` images. When real club images/updated posters ship in Phase G/H, either version filenames or narrow the immutable header to hashed bundles so returning visitors receive updates promptly.
- **Hard blockers for internal preview deployment:** **None.**
- **Remaining unverified manual checks:** Brave DevTools `Toggle Device Toolbar` (`393×852` without refresh), `window.visualViewport` / `document.documentElement.scrollWidth`, DevTools Network duplicate-request check, `200%` browser zoom, screen-reader speech testing, live `prefers-reduced-motion` OS toggle, and Lighthouse/CWV/FPS/heap profiling on the physical **HP ProBook 440 G8 (Intel Iris Xe, 8 GB RAM, Windows 11)**.
