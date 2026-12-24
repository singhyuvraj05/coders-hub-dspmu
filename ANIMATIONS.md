# ANIMATIONS.md — Motion System Architecture

This document governs all UI, SVG, CSS, and WebGL motion in **Coder's Hub DSPMU — The Developer Collective**.

---

## 1. Design Principles
- **Architectural Precision:** Motion echoes precision drafting tools and signal traces along existing `1px` hairlines — never bouncy springs, floaty SaaS cards, or neon glow blobs.
- **Immediate Availability:** Primary headlines, navigation links, and CTAs render immediately at full contrast with zero loading curtain or blocking entrance gate.
- **GPU-First Compositing:** Prefer `transform` and `opacity`. Avoid animating `width`, `height`, `top`, `left`, or full-screen `filter: blur()`.
- **One Source of Truth:** Timing constants live in [`src/motion/tokens.ts`](src/motion/tokens.ts) and mirror the CSS custom properties in [`src/styles/tokens.css`](src/styles/tokens.css).

---

## 2. Timing, Easing & Stagger Tokens

| Token | Duration / Value | Intended Role |
| :--- | :--- | :--- |
| `stateChange` | `120ms`, `cubic-bezier(0.2, 0, 0, 1)` | Button, link, chip, and border hover/focus feedback |
| `uiFeedback` | `180ms`, `cubic-bezier(0.2, 0, 0, 1)` | Filter indicators, drawer states, subtle disclosures |
| `surfaceEnter` | `400ms`, `cubic-bezier(0.16, 1, 0.3, 1)` | Future section & card entrances (Phase E2+) |
| `architecturalMobile` | `920ms`, `cubic-bezier(0.22, 1, 0.36, 1)` | Simplified coordinated mobile hero entrance |
| `architecturalDesktop` | `1550ms`, `cubic-bezier(0.22, 1, 0.36, 1)` | Coordinated desktop hero entrance + energy trace + shield sheen |
| `orbitalDrift` | `12000ms`, `linear` | Ambient ring rotation baseline |

**Stagger Intervals:** `tight` `45ms` | `normal` `75ms` | `editorial` `110ms`.

**Motion Intensity Envelopes (`MOTION_INTENSITY`):**
- `subtle`: `8px` travel, `0.01` scale delta, `0.85` initial opacity.
- `standard`: `14px` travel, `0.02` scale delta, `0.0` initial opacity.
- `cinematic`: `22px` travel, `0.03` scale delta, `0.0` initial opacity.

---

## 3. Global Motion Preference & Suspension System
Implemented via [`MotionProvider`](src/motion/MotionProvider.tsx) and `useMotionPreference()`:
- **OS Preference (`prefers-reduced-motion: reduce`):** Listens live via `matchMedia(...).addEventListener('change', ...)`. Forces static high-fidelity fallbacks for WebGL scenes and disables CSS animations and smooth scrolling. Cannot be overridden by manual resume.
- **Manual Pause / Resume:** Subtle accessible control ([`MotionToggleButton`](src/components/ui/MotionToggleButton.tsx)) in the shared `Footer` utility strip beside `Back to Top`. Persists `'auto' | 'paused'` safely in `localStorage` (`coders-hub-dspmu:motion-preference`), falling back silently if storage is blocked or unavailable.
- **Non-Destructive WebGL Pausing:** When manually paused (without OS reduced motion), [`SpatialStageShell`](src/components/visualizations/shared/SpatialStageShell.tsx) keeps `<Canvas>` mounted and switches `isActive` to `false` (`frameloop="demand"`). Zero unmount, zero blank canvas, zero brightness flash, and zero texture reload on resume.
- **Background Tab & Offscreen Suspension:** `visibilitychange` updates `isTabHidden` (`data-tab-hidden="true"` on `<html>`) without altering the user's saved preference, while `IntersectionObserver` inside `useSceneActivity` pauses offscreen canvases.
- **Coordinated DOM Attributes:** `<html>` exposes `data-motion-state="active" | "paused" | "reduced"` and `data-tab-hidden="true" | "false"` so CSS rules (`html { scroll-behavior }`, `.terminal-cursor-blink`, and hairline traces) pause uniformly alongside React state.

---

## 4. `motion/react` Evaluation (Phase E1 Decision)
- **Status:** Not installed in Phase E1.
- **Rationale:** Phase E1 requires only the global preference architecture and one GPU-composited hairline energy trace on existing DOM rails. Pure TypeScript + React Context + CSS `transform`/`opacity` keyframes deliver `60 FPS` execution with `0 kB` added dependency weight.
- **Future Evaluation:** Revisit `motion/react` in Phase E2/E3 only if scroll-linked choreography, shared-element layout transitions, or route exit animations exceed what lightweight CSS/SVG hooks express cleanly.

---

## 5. Phase E2 Coordinated Homepage Entrance & Continuity Fixes

### Continuity Improvements
- **Matched WebGL Shield Poster:** `public/assets/shield/developer-core-poster.png` (`1024×768`, transparent RGBA) is captured directly from the live `DeveloperCore` Three.js scene at its initial pose, camera, scale, orbital angle, and PMREM environment. `SharedCanvasFrame` supports `deferReadyUntilEnv` so WebGL waits for `scene.environment` + 2 rendered frames before handing off via `SpatialStageShell`'s `instantHandoff` — eliminating double-shield ghosting and background opacity dips.
- **Font Swap Stability:** Metric-adjusted local `@font-face` fallbacks (`Space Grotesk Fallback`, `Inter Fallback`, `JetBrains Mono Fallback`) plus `font-synthesis-weight: none` prevent visible text reflow during webfont load.
- **Eager Homepage Shell:** `HomePage` is statically imported in `src/App.tsx` while the 7 inner routes remain lazily loaded inside `AppLayout`'s `<Suspense>`, eliminating the black `INITIALIZING VIEW...` curtain on homepage refreshes while keeping `three-vendor` outside the initial entry bundle.

### Coordinated Entrance Choreography (`1550ms` desktop / `920ms` mobile)
Built directly on Phase E1's [`ArchitecturalFrame`](src/components/ui/ArchitecturalFrame.tsx) trace and shared via `recordHeroEntranceStart()` in [`MotionProvider`](src/motion/MotionProvider.tsx):
- **`0.00s – 0.38s` (`0–24.5%`):** Emerald highlight travels left-to-right across the `w-2/5` left hairline and sparks the inner emerald tick.
- **`0.05s – 0.56s`:** Three staggered `<h1>` lines (`Code.`, `Create.`, `Conquer.`) settle upward (`10px` desktop / `6px` mobile; readable from frame 0 at `opacity >= 0.72`).
- **`0.35s – 0.65s`:** The emerald period of `Conquer.` receives a controlled `#00E599 → #B5FF4D → #00E599` spark aligned with the rail endpoint.
- **`0.38s – 0.50s`:** Quiet anticipation pause across the empty architectural gap (zero beam crosses the gap).
- **`0.50s – 0.95s`:** Shield-side cyan endpoint sparks and transmits a cyan hairline trace along the `w-5/12` right rail.
- **`0.65s – 1.38s`:** A transient directional studio `directionalLight` inside [`ShieldLighting`](src/components/visualizations/shield/ShieldLighting.tsx) sweeps across the shield's upper bevel and raised lettering (`computeShieldEntranceSheen`). If WebGL initializes after `1.38s`, sheen returns `0` — late WebGL never triggers a second entrance.
- **`1.20s – 1.55s`:** Composition settles cleanly into the resting exhibition state; `onAnimationEnd` unmounts transient pulse overlays.
- **Playback Guards:** Plays at most once per fresh page load on `/` with no URL hash anchor. Skipped on direct hash anchors, skipped on SPA returns, latched permanently off if paused/reduced mid-trace (never replays on resume), and safe under React Strict Mode double-effects.

---

## 6. Phase E3.1 & E3.2 Scroll Choreography & Reusable Primitives

### Reusable Hooks & Modules
- [`src/motion/scrollReveal.ts`](src/motion/scrollReveal.ts): Authoritative timing contracts (`INTRO_SECTION_TIMING`, `INTRO_LEDGER_TIMING`, `DISCIPLINES_SECTION_TIMING`, `EVENTS_SECTION_TIMING`, `PROJECTS_SECTION_TIMING`), pure eligibility (`shouldRevealImmediately`, `matchesHashTarget`), leading-edge viewport evaluation (`evaluateViewportRevealState`, `buildTriggerRootMargin`), effective phase override (`resolveEffectiveRevealPhase`), and honest stat formatter (`formatVerifiedStatValue`).
- [`src/motion/useScrollReveal.ts`](src/motion/useScrollReveal.ts): One-shot `IntersectionObserver` hook tied to `MotionProvider`'s session-scoped `revealedSectionsRef`. Uses leading-edge viewport activation (`83%–85%` of viewport height, derived `rootMargin` `-15%` to `-17%`, `threshold: [0]`) so large parent sections never prematurely trigger lower children. Adds a passive `scrollend` + debounced settled-scroll fallback (no polling) while `'pending'` so instant jumps directly past a section latch straight to `'revealed'`. Supports `hashTargets` so direct `#club-introduction` / `#disciplines` anchors immediately reveal every decoupled child group. Disarms immediately after trigger so sections never replay on reverse scroll, resize, or SPA return.
- [`src/motion/usePointerSpotlight.ts`](src/motion/usePointerSpotlight.ts): `requestAnimationFrame`-throttled fine-pointer spotlight updating `--spot-x`, `--spot-y`, and `--spot-opacity` directly on DOM nodes (`0` React re-renders per frame; strictly gated to `(hover: hover) and (pointer: fine)`).

### Section 01A — `intro-header` (*Editorial Drafting Continuation*, trigger `85%`)
- Desktop `~920ms` / Mobile `~680ms` (`data-reveal-group="intro-header"`):
  - `InterruptedRule` sweeps an emerald hairline across `w-1/3` (`0–380ms`) with a quiet gap and cyan endpoint response (`264–480ms`).
  - Left vertical hairline draws downward (`scaleY(0 → 1)`, `40–360ms`), eyebrow activates (`60ms`), and line-masked heading lines (`overflow-hidden` with descender padding) settle upward (`100ms` / `210ms`, `18px` desktop / `10px` mobile).
  - Narrative copy (`280ms`) and institution row (`370ms`) settle cleanly.

### Section 01B — `intro-ledger` (*Sequential Data Activation*, trigger `84%`)
- Decoupled from `intro-header` so timing starts at the ledger's **own** viewport entry (`t = 0ms`). All timing values flow directly from `INTRO_LEDGER_TIMING` into inline CSS custom properties (single authoritative source of truth; cell surfaces remain permanently opaque; unverified `—` metrics never run fake count-ups):
  - Upper divider signal sweep: `0–420ms`.
  - Cell starts: Desktop **`120 / 205 / 290 / 375ms`** (`85ms` stagger) | Mobile **`120 / 175 / 230 / 285ms`** (`55ms` stagger).
  - Per-cell offsets: Accent bar `scaleX(0→1)` `+0ms` (`240ms`), icon/label head `+50ms` (`240ms`), icon color spark `+80ms` (`320ms`), value & sublabel `+115ms` (`280ms`).
  - Total sequence from ledger activation: **Desktop `775ms`** (`375 + 80 + 320ms`, target `650–850ms`) | **Mobile `685ms`**.

### Section 02 — `disciplines-header` & Per-Card Bento (`02 // DISCIPLINES & WHAT WE DO`, *Asymmetric Modular Assembly*)
- `disciplines-header` triggers independently at `85%` (`380ms` bottom rule draw + eyebrow/title/meta).
- Each `<article>` card has its own `useScrollReveal` (`discipline-*`, trigger `83%`, `hashTargets: ['disciplines']`) so mobile stacked cards never finish offscreen below the fold:
  - Desktop row stagger: Row 1 `[0, 115ms]`, Row 2 `[40, 155ms]`; Mobile: `0ms` per card.
  - Desktop directional offset: Left column (`idx 0, 2`) enters from `(-12px, 14px)`, right column (`idx 1, 3`) from `(+12px, 14px)` with `scale(0.988 → 1)` (`540ms` wide / `480ms` narrow; `opacity: 0.24 → 1`). Mobile uses straight vertical motion.
  - Corner bracket draw (`+150ms`, `300ms`), top accent bar (`+120ms`, `300ms`), icon boot (`+110ms`, `360ms`).
  - Desktop fine-pointer spotlight and `:focus-visible` ring preserved; informational `<article>` semantics remain non-clickable.

### Section 03 — `03 // FEATURED EVENTS` (*Scheduled Sequence Activation*)
- **`events-header` (trigger `85%`, `590ms`):** Existing `SectionHeader` bottom divider receives a single directional emerald trace (`0–420ms`) + `scaleX(0→1)` draw, followed by eyebrow, masked headline, and `View All Events` CTA.
- **`events-featured` (trigger `84%`, `1020ms` desktop):** Shell settle (`0–480ms`, `opacity: 0.35 → 1`), `MediaFrame` corner brackets draw diagonally (`tl 90ms`, `tr/bl 165ms`, `br 240ms`, `260ms`), slot label (`180ms`), metadata row (`300ms`), single-settle `StatusBadge` (`370ms`, zero blinking), title (`420ms`), summary (`510ms`), CTA (`600ms`), directional arrow nudge (`680–1020ms`).
- **`event-row-0..2` (trigger `83%`, `920ms` desktop cascade):** Per-row decoupled triggers (`0 / 160 / 320ms` desktop stagger, `0ms` mobile) with opaque row backgrounds, transient `1px` colored top hairline sweep (`380ms`), metadata (`+0ms`), body (`+95ms`), schedule footer (`+190ms`), and arrow nudge (`+280ms`, `320ms`).

### Section 04 — `04 // STUDENT PROJECTS` (*Engineering Case-Study Assembly*)
- **`projects-header` (trigger `85%`):** Existing `InterruptedRule` trace (`w-1/4`, `0–480ms`) + choreographed `SectionHeader`.
- **`projects-flagship` (trigger `84%`, `1070ms` desktop):** Shell settle (`0–420ms`), `MediaFrame` brackets draw from corner origins (`tl 80ms`, `tr/bl 140ms`, `br 200ms`, `280ms`), **single-pass** diagonal emerald/cyan highlight sweep (`260–940ms`, `1` iteration only — zero continuous scanning), case-study meta (`240ms`), masked title (`310ms`), summary (`420ms`), staggered tech tags (`520 / 575 / 630ms`), divider draw (`620ms`), contributors (`660ms`), and actions (`720ms` / `790–1070ms`).
- **`projects-alpha` & `projects-beta` (trigger `84%`, `800ms` / `820ms` desktop):** Individually triggered supporting cards; Alpha runs cyan corner brackets + single-pass cyan highlight sweep (`180–780ms`), Beta follows with `+140ms` desktop offset (`0ms` mobile) + `Cpu` icon boot + staggered tech tags and footer.

### Visibility Safety Guarantee
- `html[data-motion-state="paused"]`, `html[data-motion-state="reduced"]`, `html[data-tab-hidden="true"]`, and `@media (prefers-reduced-motion: reduce)` unconditionally force `opacity: 1 !important; transform: none !important; animation: none !important;` on every revealed content/structural node, and `opacity: 0 !important;` on every transient pulse/sweep/aperture/trace/spotlight layer.

---

## 7. Phase E3.3 Scroll Choreography — Sections 06–09

### Scroll Trigger Enhancement (`src/motion/useScrollReveal.ts`)
- Derives explicit pixel `rootMargin` (`buildPixelRootMargin(viewportHeight, triggerLineRatio)`) matching the target leading-edge viewport height line (`82%–85%`), rebuilt safely via a `150ms` debounced `resize` listener for portrait/landscape orientation changes.
- Supports `allowBottomReveal: true` (used on Section 09 `closing-cta`): when scrolled within `24px` of maximum document scroll (`isNearDocumentBottom`) and the element's top edge is onscreen (`rect.top < vh`), reveal triggers immediately so bottom-of-page content can never stay pending.

### Section 06 — `06 // THE COLLECTIVE` (*Collective Formation*)
- **`team-header` (`85%`):** Choreographed `SectionHeader` + directional nudge on `Meet the Team ↗` arrow.
- **`team-member-0..3` (`83%`, `910ms` desktop / `670ms` mobile):** Per-card `useScrollReveal` (`80ms` desktop stagger `0 / 80 / 160 / 240ms`, `0ms` mobile) with vertical settle (`14px` desktop / `10px` mobile; `opacity: 0.28 → 1`), corner bracket draws (`+90ms`, `+160ms`), real-photo `scale(1.025 → 1.0)` settle (placeholders remain static), and staggered track (`+190ms`), name (`+270ms`), and role (`+350ms`, `320ms`).
- **Fine-pointer interaction:** Accent border illumination, subtle corner bracket extension (`scale(1.2)`), and `scale(1.022)` photo zoom strictly when `data-has-photo="true"` on fine pointers (zero tilt/rotation, inert on touch).

### Section 07 — `07 // MILESTONES` (*Achievement Ledger*)
- **`achievements-header` (`85%`):** `SectionHeader` with single emerald→lime divider `signalTrace`.
- **`milestone-0..2` (`83%`, `780ms` desktop / `560ms` mobile):** Per-row opaque `bg-surface-container-low` cells (`0 / 110 / 220ms` desktop stagger, `0ms` mobile), transient colored top hairline trace (`360ms`), horizontal progression: year (`+0ms`, `-8px → 0`), category icon/label (`+80ms`, brief highlight spark, no spin), title (`+160ms`), and award metadata (`+240ms`, `+6px → 0`).

### Section 08 — `08 // IN THE FRAME` (*Cinematic Photographic Reveal*)
- **`gallery-header` (`85%`):** Existing `InterruptedRule` trace + choreographed `SectionHeader`.
- **`gallery-primary` (`84%`, `1060ms` desktop):** Corner brackets draw diagonally (`60 / 135 / 135 / 210ms`), lightweight GPU `scaleY(1 → 0)` twin aperture shutter overlay parts once (`160–680ms`, subtle emerald seam, unmounted at rest), real-photo `scale(1.035 → 1.0)` settle when supplied, caption (`620ms`), and `ARCHIVE // 01` index (`740–1060ms`). Phase B caption-wrapping layout preserved verbatim.
- **`gallery-support-0..1` (`83%`, `810–920ms` desktop):** Complementary `translateX(10px → 0)` desktop entry (`90ms` / `200ms` offsets, `0ms` mobile), cyan/lime corner brackets, single-pass aperture shutter (`+140ms`, `420ms`), caption, and archive index.

### Section 09 — `closing-cta` (*The Closing Signature* — Phase E3.4A Tip-Triggered Refinement)
- **Content Reveal (`closing-cta-content`, trigger `85%`, `allowBottomReveal: true`):** Immediately accessible eyebrow (`40ms`), masked headline (`100–580ms`), supporting copy (`240–640ms`), and CTAs (`0–320ms`, `opacity: 0.72 → 1`, clickable from frame 0).
- **Shield Convergence (`closing-cta-shield`, lower-tip sentinel `(200, 422)`):** Uses `buildShieldTipRootMargin(vh)` (`28px` inset on standard viewports, `16px` on `< 720px` short viewports, plus `allowBottomReveal: true` at max scroll) so drawing begins strictly once the full shield silhouette enters view (**Desktop `1680ms`** / **Mobile `1100ms`**):
  - `0.00–0.26s`: Crown origin spark at `(200, 42)`.
  - `0.06–0.56s`: Symmetric `#B5FF4D` light signals travel down De Casteljau-split crown curves (`strokeWidth="2.4"`, `pathLength="1"`).
  - `0.54–1.10s`: Symmetric `#00E599` lower-arc signals converge on `(200, 422)`.
  - `1.04–1.40s`: Convergence spark at lower tip `(200, 422)` paired with subtle radial atmosphere pulse (`0.92–1.46s`).
  - `1.12–1.68s`: Single diagonal highlight sweep crosses inside `Join Coder's Hub ↗` and unmounts all transient SVG traces cleanly.
- **CTA Interaction:** Hovering or keyboard-focusing `Join Coder's Hub ↗` toggles `data-cta-active="true"`, gently lifting the resting shield outline (`opacity: 0.25 → 0.44`) and brightening its crown stroke (`#00E599 → #B5FF4D`), while preserving the unclipped `#B5FF4D` focus ring with `#050807` offset gap.

---

## 8. Phase E3.4A Inner Routes — `/about`, `/events`, `/projects`
All inner-route choreography uses opt-in props (`choreographed`, `heroMotionId`, `timelineIdPrefix`, `bannerId`) and route-prefixed IDs so E3.4B routes (`/team`, `/achievements`, `/gallery`, `/join`) remain completely untouched and zero session IDs collide with homepage sections.

- **About Us (`/about` — *Editorial, Human, Chronological*):**
  - `about-hero` (`980ms` desktop): Directional interrupted frame rails, masked typography, editorial aperture shutter over the 4:3 community frame (`about-hero-media`).
  - `about-mission` / `about-vision`: Editorial label settle + vertical spine rule draw (`scaleY`) + quote & note reveal.
  - `about-value-0..3` (`75ms` desktop stagger) & `about-community-graph` (one-shot spoke draw; immediate cancel on user node click/focus).
  - `ChronologicalTimeline` (`about-milestone-*`, `83%` per item): Individual milestone spine segment extension (`460ms`), square node pulse, chronological year → phase → title → description order, and companion `MediaFrame` bracket draw.
- **Events (`/events` — *Anticipation & Event Protocol*):**
  - `events-page-hero` + `EventProtocolSvg` (`1260ms` desktop / `920ms` mobile): Origin ring pulse at `PROTOCOL` → outward colored signal traces (`IDEATE` → `SPRINT` → `CODEJAM` → `SHIP`) → sequential destination ring pings. Clicking/hovering/focusing any node or chip immediately cancels entrance and gives user control priority.
  - `events-page-spotlight`: Dominant 7/5 card with corner brackets, single-pass sweep, metadata, title, date/venue divider, summary, and actions.
  - `events-page-explorer-grid`: One-shot initial latch (`hasFiltered` bypasses animations on filter/reset changes so filtering is instant with zero replay).
  - `events-page-archive-*`: Alternating per-row reveals + `PageClosingBanner`.
- **Projects (`/projects` — *Construction & Bottom-Up Stack Assembly*):**
  - `projects-page-hero` + `ExplodedStackSvg` (`1400ms` desktop / `980ms` mobile): Outer wrapper isolates bottom-up layer entrance (`Data 0ms → Service 250ms → Interface 500ms`) from selection offset `transform`, followed by upward vertical signal pulses (`750–1200ms`) and label readout (`1100–1400ms`). Immediate cancel on user layer selection/focus.
  - `projects-page-flagship`: Single-pass sweep, corner brackets, masked title, problem/solution & capabilities reveal, staggered tech tags, divider, contributors, and actions.
  - `projects-page-explorer-grid`: One-shot initial latch (instant category filter switches with zero replay).
  - `EngineeringEcosystemSvg`: Subtle one-shot spoke draw (immediate cancel on interact) + `PageClosingBanner`.

---

## 9. Phase E3.4B Inner Routes — `/team`, `/achievements`, `/gallery`, `/join`
All Phase E3.4B choreography uses opt-in props (`choreographed`, `heroMotionId`, `timelineIdPrefix`, `bannerId`) and route-prefixed IDs (`team-page-*`, `achievements-page-*`, `gallery-page-*`, `join-page-*`) so zero collisions occur with homepage or Phase E3.4A session keys. `LegacyTrophyStage` (Phase D4.2) and `DigitalGatewayStage` (Phase D3.3) remain completely untouched with unobstructed mounting from frame 0.

- **Our Team (`/team` — *The Collective Assembles*):**
  - `team-page-hero` + `TeamHeroTopologySvg` (`1180ms` desktop / `840ms` mobile): Concentric rings settle, 5 perimeter mesh lines and 5 radial spokes draw inward (`e3-spoke-draw`), outer nodes stagger into place, central `PEOPLE / COLLECTIVE` ring pings once (`e3-svg-ring-ping`). Any pointer click/hover/focus cancels immediately.
  - `MemberProfileCard` (opt-in `choreographed`, `revealId`, `desktopDelayMs`, `forceRevealed`): Individual per-card viewport triggers (`83%`, `65ms` column stagger on desktop, `0ms` mobile) — shell settle → corner brackets → vertical portrait aperture (`e3-tp-aperture`, `380ms`, unmounted at rest; real-photo `scale(1.028 → 1.0)` ready) → member name → department/role & links. `hasFiltered` latch makes track filtering instant with zero replay.
  - `TeamCollaborationTopologySvg` (`920ms` desktop) + `PageClosingBanner` (`team-page-closing-banner`): One-shot spoke draw into `ONE MISSION` center ping (immediate cancel on interact).
- **Achievements (`/achievements` — *The Exhibition of Excellence*):**
  - `achievements-page-hero`: Surrounding `InnerHero` rails, eyebrow, masked headline, and description coordinate with the untouched Phase D4.2 Titanium Trophy (`1200ms` envelope).
  - `HallOfFameSection` & `RecognitionArchiveSection`: Per-card/per-row exhibition reveals (`83%`, `85ms` card stagger / `90ms` row stagger desktop, `0ms` mobile) with colored top hairline trace (`e3-ach-trace`), single-pass metallic diagonal sheen (`e3-ach-sheen`) on the flagship Hall of Fame card, corner brackets, metadata → title → body → credits → action. `hasFiltered` latch prevents replay on filter switches or `AchievementDetailModal` open/close.
  - `LegacyTimelineSection`: Reuses `ChronologicalTimeline` (`achievements-milestone-*`) + `PageClosingBanner` (`achievements-page-closing-banner`).
- **Gallery (`/gallery` — *Cinematic Contact Sheet*):**
  - `gallery-page-hero` (`1080ms` desktop / `720ms` mobile): 4 floating desktop perimeter frames register sequentially (`90ms` stagger, settling cleanly to `opacity: 0.8`), sparse dots settle, masked 2-line heading + interactive `#captured-moments` CTA.
  - `GalleryExperience`: Selective twin opposing shutter panels (`e3-gal-shutter`, `540ms`) + 4-corner registration marks strictly on featured/wide frames (`idx === 0` or `aspect === '21/9'`); lighter staggered contact-sheet settle (`55ms` column stagger desktop, `0ms` mobile, no shutter) on standard thumbnails. `hasFiltered` latch ensures instant category switching and zero replay after `GalleryLightbox` close; `hashTargets: ['captured-moments']` protects direct hash navigation.
  - Curated Collections (`gallery-page-col-*`, `85ms` stagger desktop) + `PageClosingBanner` (`gallery-page-closing-banner`).
- **Join Us (`/join` — *Enter the Collective*):**
  - `join-page-hero`: Interrupted architectural corner rails, masked 3-line headline, description, and CTAs (readable/interactive from frame 0, preserving Gateway hover/focus coupling) coordinate beside the untouched Phase D3.3 Digital Gateway.
  - `WhyJoinSection`: Per-card benefit activation (`75ms` desktop stagger, `0ms` mobile) with top accent rule draw (`scaleX`), icon spark, eyebrow, title, and body.
  - `OnboardingJourneySection` (`#onboarding`): Horizontal desktop connecting rail draw (`480ms`) + independent per-step reveals (`95ms` desktop stagger, `0ms` mobile). All groups pass `hashTargets: ['onboarding']` for instant deep-link visibility.
  - `ChannelsAndStatusSection` (`#channels`), `JoinFaqSection`, `JoinClosingSection`: `hashTargets: ['channels']` protects direct links; honest `ANNOUNCEMENT PENDING` panel stays non-interactive; `FaqAccordion` remains unwrapped and instantly interactive; closing hexagonal shield `<svg>` receives a one-shot emerald/lime perimeter trace overlay (`1280ms` desktop / `880ms` mobile) over its quiet `0.25` resting wireframe.

---

## 10. Phase E4 — Cinematic Route Transitions (`Architectural Signal Transfer`)

### Transition Architecture
Navigation across all 8 routes uses **Architectural Signal Transfer** along the existing `Navbar` lower hairline seam (`border-b border-outline`). It never wraps `<Outlet />` or the three WebGL stages in whole-page `opacity`, `scale`, `blur`, or `transform` animations, never delays navigation with exit timers, and keeps `AppLayout`, `Navbar`, and `Footer` stably mounted without pathname keys.

- **Modules:**
  - [`src/routing/routeDirection.ts`](src/routing/routeDirection.ts): Canonical route order (`/`=`0` … `/join`=`7`), directional helper (`getRouteDirection`), pure eligibility guard (`shouldTriggerRouteTransition`), and authoritative timing contract (`ROUTE_TRANSITION_TIMING`).
  - [`src/routing/routeLoaders.ts`](src/routing/routeLoaders.ts): Shared lazy import factories used by `App.tsx` plus idempotent hover/focus `prefetchRoute` (honors `navigator.connection.saveData`; never preloads `three-vendor`).
  - [`src/components/layout/RouteSignalOverlay.tsx`](src/components/layout/RouteSignalOverlay.tsx): Non-interactive GPU-only overlay (`transform` + `opacity`) mounted strictly while a transition signal is active and self-cleared on `onAnimationEnd`.

### Exact Timing & Direction
| Phase | Desktop (`>= 1024px`) | Mobile (`< 1024px`) | Treatment |
| :--- | :--- | :--- | :--- |
| Origin Acknowledgement | `0–95ms` | `0–95ms` | Restrained `#B5FF4D → #00E599` corner flare at entry side |
| Emerald Signal Transfer | `35–285ms` | `0–190ms` | Directional `translateX` sweep along Navbar lower seam |
| Cyan Destination Response | `120–360ms` | `70–240ms` | Offset `1px` `#22D3EE` trail settling cleanly to rest |
| Active Nav Indicator | `0–200ms` | — | Incoming `scaleX(0.2 → 1)` register on the active `Navbar` underline |

- **Direction:** Forward route index changes sweep **left-to-right**; backward changes sweep **right-to-left**.
- **Interruption Safety:** Each eligible pathname change increments a monotonic `signalId` (`key={signalId}`), instantly superseding and unmounting any prior in-flight overlay. Pausing motion, switching to reduced motion, or hiding the tab clears the signal immediately.
- **Guards (Zero Replay):** Skipped on initial document load, browser refresh, identical pathname clicks, same-page hash anchors (`/#club-introduction`, `/gallery#captured-moments`, `/join#onboarding`, `/join#channels`), browser Back/Forward (`POP`), filters, modals, lightboxes, FAQ toggles, and window resize.

### Baseline Loading & Continuity Fixes
- **Quiet Blueprint Suspense Fallback:** Replaces the stark centered `INITIALIZING VIEW...` slab with a full-height `technical-blueprint-grid` skeleton (`min-h-[calc(100vh-5rem)]`) plus a restrained `1px` hairline pulse (`.e4-fallback-rail`, disabled under reduced/paused/hidden states) and `sr-only` status text, preventing Footer layout jumps during cold chunk fetches.
- **Inner Hero Frame-0 Readability:** Updates `.e3-ih-eyebrow`, `.e3-ih-line`, and `.e3-ih-desc` pending states to stay readable from frame 0 (`opacity: 0.78 → 1`, `0 / 55 / 105ms` stagger via `e4-ih-line-in`) so the headline never appears invisible beside the already-visible Titanium Trophy, Digital Gateway, or Team Topology SVG.
- **Lazy Hash Anchor Restoration:** Upgrades [`ScrollManager`](src/components/layout/ScrollManager.tsx) with a bounded `MutationObserver` (`3000ms` cap, zero polling) so cross-route links to `/join#onboarding` or `/gallery#captured-moments` scroll once the lazy route mounts, and preserves browser scroll restoration on `POP`. Adds `tabIndex={-1}` on `<main id="main-content">` so the skip link moves focus reliably.

---

## 11. Phase E5 — Interactive Developer Terminal (`Section 05`)
- **Pure Command Engine:** [`src/utils/terminalEngine.ts`](src/utils/terminalEngine.ts) extracts normalization, allowlisted command dispatch (`help`, `whoami`, `about`, `events`, `projects`, `team`, `achievements`, `gallery`, `join`, `open <route>`, `clear`), history push/dedupe/cap (`25`), output cap (`30`), Up/Down draft preservation, and help-column parsing for pure unit testing and zero-DOM execution.
- **One-Shot Console Activation (`interactive-terminal`, trigger `84%`):** Active CSS settles in `800ms` (`440ms + 360ms`) within the `TERMINAL_SECTION_TIMING` envelope (`980ms` desktop / `740ms` mobile in [`src/motion/scrollReveal.ts`](src/motion/scrollReveal.ts)):
  - `0–180ms`: Transient emerald→cyan hairline signal sweeps the top terminal edge (`e5-term-boot-rail`, unmounts on `onAnimationEnd` without cutting short the remaining layers).
  - `120–350ms`: Header indicators, `codershub@dspmu` title, and `TTY // CONNECTED` status settle in.
  - `240–600ms`: Output buffer settles softly (content readable from frame 0, never autofocuses on scroll).
  - `440–800ms`: Prompt bar settles cleanly and invokes `onRevealComplete()` on `e5-term-soft-in` completion. Any click, focus, typing, key press, or chip click immediately cancels the entrance to `'revealed'`.
- **Command Execution Feedback (`~380ms` total, zero blocking):** Keyed monotonic `ackPulse.seq` fires a `110ms` top input hairline sweep (emerald default / cyan `nav` / lime `error`) + single dot ack pulse, `220ms` entry settle, and `32ms` desktop line stagger (disabled on `<640px`). Complete text renders immediately with zero typewriter delays and zero simulated latency.
- **Cursor, Input & Accessibility:** Detached duplicate cursor removed — idle block cursor displays only when unfocused & empty (`!isInputFocused && inputValue.length === 0`); focused typing uses the crisp native emerald caret (`caret-primary`). Drag-selecting output text never steals focus. `Memo`-ized `TerminalEntryRow` avoids re-rendering history rows per keystroke. All new `.e5-term-*` rules carry full `prefers-reduced-motion`, `data-motion-state="paused"`, `data-motion-state="reduced"`, and `data-tab-hidden="true"` safety nets.

---

## 12. Phase E6 — Atmospheric Depth & Architectural Background Motion
- **Shared Primitive & Profiles:** [`src/components/layout/AtmosphericBackdrop.tsx`](src/components/layout/AtmosphericBackdrop.tsx) and pure config [`src/motion/atmosphere.ts`](src/motion/atmosphere.ts) unify all 8 routes over their permanent static `.technical-blueprint-grid` (`64px × 64px`) and route-specific static washes (`*-atmosphere`) with zero extra WebGL canvases, zero `will-change`, zero CSS `blur()`, and zero new dependencies.
- **Mobile Terminal Placeholder Refinement:** [`InteractiveTerminalSection.tsx`](src/components/sections/home/InteractiveTerminalSection.tsx) uses a responsive `matchMedia('(max-width: 639px)')` listener to display `Type a command…` below `640px` and the full `enter command (try 'whoami' or 'open events')...` on `>= 640px` at unchanged font size.
- **Ambient Illumination (`18–35s` localized radial drifts):** Small bounded radial gradients (`transform: translate3d(...)` + `opacity` only, fading to `transparent 68%`) drift independently without moving content or creating dark rectangular seams:
  - `HeroSection.tsx` adds `.e6-hero-rim-drift` (`28s`, `opacity 0.86 ↔ 1.0`, `±12px / +8px`) directly on the existing `.core-ambient-rim` layer.
  - Sections 01–09 and inner routes use `24–34s` cycles (`peakOpacity 0.04–0.075`). Secondary layers are `hidden lg:block`; `< 768px` disables all drifts/signals to preserve static obsidian-pine clarity on mobile.
- **Architectural Grid Signals (`64px` lattice-locked):** Sparse horizontal/vertical `1px` segments travel across `~16%` of each `13.5–18.5s` loop (`~2.16–2.96s` visible, `~84%` quiet), paired with optional left-measured `5px` intersection nodes placed on exact `64px` multiples (`left: N * 64px`, `top: M * 64px`) so alignment stays exact across all viewport widths (`768px`–`1920px+`).
- **Damped Fine-Pointer Studio Light:** Enabled selectively on `home` (`0.055`, `±42px`), `events` (`0.045`, `±36px`), and `projects` (`0.045`, `±36px`) strictly for desktop `>= 1024px` fine-pointer hover devices. Uses passive `pointermove`/`pointerleave` listeners and a self-stopping `requestAnimationFrame` loop writing CSS vars directly (`--atmo-px`, `--atmo-py`) with zero React re-renders per frame. Disabled on `about`, `team`, `achievements` (Trophy), `gallery` (photography/lightbox), and `join` (Digital Gateway).
- **Route Calibration:** `home` (`signature`), `events` (`restrained`), `projects` (`restrained`), `join` (`restrained`, lower-section only away from Gateway), `about` (`quiet`), `team` (`quiet`, clear of topology lines), `achievements` (`quiet`, offset from Trophy), `gallery` (`quietest`, zero grid signals, zero pointer light).
- **Suspension & Safety Nets:** `IntersectionObserver` (`rootMargin: '120px 0px'`) pauses offscreen animations via `data-atmo-inview="false"` with zero scroll listeners. Full static/paused coverage exists across `@media (max-width: 767px)`, `@media (prefers-reduced-motion: reduce)`, `html[data-motion-state="paused"]`, `html[data-motion-state="reduced"]`, and `html[data-tab-hidden="true"]`.

---

## 13. Phase E7 — Premium Micro-Interactions & Interaction Polish
- **Shared Timing Contracts (`INTERACTION_TIMING` in [`src/motion/tokens.ts`](src/motion/tokens.ts)):** Press `90ms` (`70–110ms`), standard hover `180ms` (`140–220ms`), card feedback `220ms` (`180–260ms`), dialog/lightbox entrance `220ms` (`180–260ms`, dismissal envelope `150ms`), FAQ accordion `210ms`.
- **Zero `transition: all`, zero `will-change`, zero continuous loops:** Every control uses targeted CSS properties (`background-color`, `border-color`, `color`, `transform`, `opacity`, `grid-template-rows`).
- **Tactile Press & Directional Arrows:**
  - `.e7-press` delivers immediate `90ms` `translate3d(0, 1px, 0) scale(0.985)` press response without delaying actions or leaving sticky mobile states.
  - `.e7-arrow-r/l/u/d/ur` (`2–3px` directional shift) are gated strictly inside `@media (hover: hover) and (pointer: fine)` across `Button.tsx`, `HeroSection.tsx`, `ClosingCtaSection.tsx`, `Navbar.tsx`, `Footer.tsx`, `TeamPreviewSection.tsx`, `FeaturedEventsSection.tsx`, `EventsSections.tsx`, `ProjectsSections.tsx`, `JoinSections.tsx`, `AchievementDetailModal.tsx`, and `GalleryLightbox.tsx`. Digital Gateway CTA hover/focus coupling on `/join` remains intact.
- **Static vs Interactive Card Distinction:**
  - `MemberProfileCard.tsx`, `TeamPreviewSection.tsx`, and `.e3-team-card` in `surfaces.css` now gate hover border illumination and corner-bracket emphasis strictly behind `data-interactive="true"` (verified profile links present). Cards displaying `PROFILE LINKS PENDING` stay calm and non-misleading.
  - `EventsSections.tsx` explorer cards gate `hover:border-primary` to confirmed `registrationUrl` entries; `ProjectsSections.tsx` explorer cards gate hover borders to cards with verified `githubUrl` or `liveDemoUrl` links and add explicit `focus-visible` emerald rings on those links.
  - `GallerySections.tsx` tiles remain interactive lightbox triggers (`e7-gallery-trigger e7-press`) with subtle corner emphasis on fine-pointer hover.
- **Filters, Modals, Lightbox, Drawer & Accordions:**
  - `FilterBar.tsx` renders a crisp square active indicator dot (`w-1.5 h-1.5`) alongside `aria-pressed` on both `primary` and `compact` variants so selected state is clear independently of color or hover.
  - `AchievementDetailModal.tsx` (`bg-surface/95`) and `GalleryLightbox.tsx` (opaque `bg-surface`) add restrained `e7-modal-backdrop` (`180ms`) + `e7-modal-panel` (`220ms`) entrances while preserving `useAccessibleDialog` focus containment, restoration, Escape dismissal, and Left/Right arrow navigation.
  - `MobileNavDrawer.tsx` adds `e7-drawer-panel` (`180ms`) entrance and `e7-press` link response while preserving Escape focus return.
  - `FaqAccordion.tsx` upgrades from `hidden` snap to pure-CSS `grid-template-rows: 0fr ↔ 1fr` + `opacity` (`210ms`, `aria-hidden`, `inert`), supporting varying answer heights with zero JS timers or clipping.
- **Safety Nets:** All `.e7-*` animations and transitions are disabled cleanly under `@media (prefers-reduced-motion: reduce)`, `html[data-motion-state="paused"]`, `html[data-motion-state="reduced"]`, and `html[data-tab-hidden="true"]`, preserving instant state feedback and visible `:focus-visible` rings.

---

## 14. Phase E8 — Integrated Motion, Graphics, Accessibility & QA Refinements
- **GLSL Spec Compliance (`trophyShaders.ts`):** Converted the remaining 2 descending `smoothstep` calls (`(0.42, 0.22)` and `(emHead + 0.03, emHead - 0.30)`) to mathematically equivalent ascending inverted forms (`1.0 - smoothstep(edge0, edge1, x)`). All production shaders now contain zero descending `smoothstep` calls.
- **FilterBar Stability (`0.00px` Shift):** Always mounts the `w-1.5 h-1.5` active square indicator in both `primary` and `compact` variants (`opacity-100` / `opacity-0`), eliminating horizontal neighbor shifting when switching filters.
- **Rapid-Scroll Legibility:** Pending `.e3-team-card`, `.e3-tp-card`, `.e3-ach-*`, and related cards now start at `opacity: 0.72` with `0.55` inner text (instead of `opacity: 0` / `0.28–0.35`), and `useScrollReveal.ts` tightens the settled-scroll fallback timer from `140ms` to `60ms` while preserving normal-speed reveal choreography.
- **Responsive Framing & Typography:** `InnerHero.tsx` passes `compactVerticalRail` so `/about` and peer inner routes maintain rail-to-heading clearance at `1280×720`; `JoinSections.tsx` allocates the full `lg:col-span-7` width to the headline and cleanly stacks institutional coordinates below `1520px` so `"Your community."` and coordinate labels avoid awkward wrapping.
- **Per-Signal Offscreen Suspension:** `GridSignalItem` inside `AtmosphericBackdrop.tsx` uses its own lightweight `IntersectionObserver` (`rootMargin: '80px 0px'`, `data-sig-inview`) so distant grid signals pause independently on tall pages without scroll listeners.
- **Phase E Status:** Complete pending final independent review before Phase F.

---

## 15. Phase F1 — Universal Rapid-Scroll Legibility Floor & Touch-Target Polish
- **Shared Keyframes & Universal Pending Floor (`src/styles/surfaces.css`):** Raised `from` opacity on shared E3 reveal keyframes (`e3-eyebrow-enter`, `e3-narrative-enter`, `e3-narrative-enter-desktop`, `e3-ms-slide-left`, `e3-ms-slide-right` → `0.55`; `e3-shell-enter`, `e3-team-card-enter`, `e3-team-card-enter-desktop` → `0.72`) and `[data-reveal="pending"] .e3-close-copy` (`0.55`), then added a universal F1 pending floor after E3.4A/B pending blocks (ahead of reduced-motion `!important` safety nets) covering Events, Projects, Timeline, Milestones, Gallery, and Home sections (`0.55` text / `0.72` shells). Keyframe names remain unchanged (`e3-narrative-enter` animation-end listeners intact).
- **Touch Target Refinement (Zero Motion Regression):** Mobile/tablet target heights increased on `Navbar` mobile `Join Us` (`44px`), `AchievementDetailModal` close button (`44×44px`), `MotionToggleButton` & `Footer` `Back to Top` (`40px` / `sm:32px`), `FilterBar` (`44px`/`40px` mobile, `40px`/`36px` desktop with `0.00px` neighbor jitter retained), `InteractiveTerminalSection` (`RUN` `44px`, chips `40px`/`sm:36px`), `EmptyStatePanel` (`44px`/`sm:40px`), and `TeamHeroTopologySvg` chips (`36px`/`sm:32px`).
- **Root-Scoped Poster Preload (`index.html`):** Injects the high-priority `developer-core-poster.png` preload exclusively when `window.location.pathname === '/'`, avoiding wasted preloads on inner routes while keeping Home hero startup unchanged.
