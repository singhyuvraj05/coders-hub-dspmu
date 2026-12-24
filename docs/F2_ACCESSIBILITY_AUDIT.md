# Phase F2 Accessibility, Usability & Interaction Audit — Coder's Hub DSPMU

- **Date:** 2026-12-24
- **Scope:** Phase F2 — Accessibility, Keyboard Usability, Interaction Refinement, WCAG 2.2 AA targeting (no formal certification claimed), and Phase F1 Residual Resolutions. No Phase F3, G, or H work; no new dependencies; all 3 WebGL scenes untouched; no Git history/remote operations.
- **Status:** **COMPLETE — READY FOR INDEPENDENT VISUAL REVIEW & PHASE F3 AUTHORIZATION.**

---

## 1. Existing Accessibility Architecture (Source-Inspected Baseline)
- Single shared shell (`AppLayout.tsx`) with skip-to-main-content link, `<Navbar />`, `<main id="main-content" tabIndex={-1}>`, and `<Footer />`.
- Route-specific `document.title` and `<meta name="description">` via `useDocumentTitle` on all 8 routes plus `NotFoundPage`.
- Relative non-sticky `<header>`, so focus rings and anchor targets are never obscured by fixed navigation.
- Accessible dialog hook (`useAccessibleDialog.ts`) with Escape dismissal, Tab trap, scroll lock, and trigger focus restoration (upgraded in F2 with portal + `#root` `inert`/`aria-hidden` isolation).
- Mobile navigation (`MobileNavDrawer.tsx`) implemented as an **inline disclosure** (`<nav id="mobile-nav-drawer">`), not a modal overlay, so focus containment is intentionally omitted.
- `FaqAccordion.tsx` uses pure-CSS `grid-template-rows: 0fr ↔ 1fr` with `aria-expanded`, `aria-controls`, `aria-hidden`, and `inert`.
- `MotionProvider` honors OS `prefers-reduced-motion`, user pause toggle, and hidden-tab suspension; `ScrollReveal` supports `onFocusCapture` and hash targets.

---

## 2. Issues Identified & Resolved

| ID | Severity | Area / File(s) | Finding | Fix Implemented |
| --- | --- | --- | --- | --- |
| F2-01 | HIGH | `src/styles/surfaces.css` (F1 residual 4.3) | `e3-headline-line`, `e3-headline-line-desktop`, `e3-close-headline-mobile`, `e3-close-headline-desktop` still started at `opacity: 0` with `fill-mode: both` inside `overflow-hidden` `<h2>` masks, creating brief blank heading areas on fast scroll (Home Featured Events, `/events` Featured Event, `/team` Builders). | Raised `from` opacity to `0.55` across all 4 keyframes and tightened desktop `translateY` (`18px`/`22px → 14px`) so headings stay visible inside their clip during entrance delays. |
| F2-02 | MEDIUM | `AchievementDetailModal.tsx` (F1 residual 4.1) | `truncate` cut off `"AWARD / POSITION PENDING VER…"` at `393×852`. | Removed `truncate`, switched header alignment to `items-start sm:items-center`, added `break-words leading-snug text-pretty`, preserving the `44×44px` close button with clean clearance. |
| F2-03 | LOW | `PageClosingBanner.tsx` (F1 residual 4.2) | `/about` closing heading `"Ready to write the next milestone with us?"` left lone orphan `"us?"` at `1440×900`. | Added `text-balance` to `<h3>` (no hardcoded `<br />`). |
| F2-04 | HIGH | `useAccessibleDialog.ts`, `AchievementDetailModal.tsx`, `GalleryLightbox.tsx` | Modals rendered inside `<main>` without background `inert`/`aria-hidden` isolation, allowing screen-reader browse mode to escape behind open dialogs. | Rendered both dialogs via `createPortal(..., document.body)` and isolated `#root` with `inert` + `aria-hidden="true"` while open, restoring attributes synchronously in cleanup before returning focus. |
| F2-05 | HIGH | All 6 interactive SVGs + `src/styles/surfaces.css` | `<svg role="img">` wrapped interactive `<g role="button">` nodes (flattening children under ARIA 1.2); `focus:outline-none` suppressed visible focus rings; `EngineeringEcosystemSvg` & `CommunityGraphSvg` lacked `aria-pressed` on chip buttons; initial `<g>` CSS outline wasn't clearly distinguishable in Chromium. | Switched `<svg role="img">` → `role="group"`, added `aria-pressed` on missing chip buttons, and styled `svg g[role="button"]:focus-visible > circle/rect/polygon` with Acid Lime `#B5FF4D` (`3px` stroke + `2px` offset outline, `16.64:1` contrast on `#050807`). |
| F2-06 | MEDIUM | `ScrollManager.tsx` | Internal SPA route transitions scrolled to top without moving keyboard/SR focus to `#main-content`. | Moves focus to `#main-content` (`preventScroll: true`) strictly on genuine non-initial, non-`POP`, non-hash pathname changes. |
| F2-07 | MEDIUM | `Navbar.tsx` | Resizing from mobile with an open drawer to desktop (`>= 1024px`) and back could reopen a stale drawer. | Added `matchMedia('(min-width: 1024px)')` listener resetting `openForPath` to `null`. |
| F2-08 | MEDIUM | `InteractiveTerminalSection.tsx` | `aria-label` overrode visible `<label>` (WCAG 2.5.3 label-in-name); `#terminal-input` lacked a clear keyboard focus ring. | Moved descriptive text into `<span className="sr-only">` inside `<label htmlFor="terminal-input">` (removed redundant `aria-label`) and added `has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-inset has-[input:focus-visible]:ring-primary` on the prompt form. |
| F2-09 | MEDIUM | `Footer.tsx` | `Pending link` labels used `text-on-surface-variant/75` on `#0D1512` (`4.49:1`, marginal AA fail for `11px` text). | Raised to `text-on-surface-variant/80` (`4.93:1` AA pass), matching `Footer.tsx` email label and `MediaFrame.tsx`. |
| F2-10 | MEDIUM | `GalleryLightbox.tsx` + 5 filterable pages | Gallery slide counter lacked live announcement; Events/Projects/Team/Achievements/Gallery filter changes lacked polite result-count announcements. | Added `aria-live="polite" aria-atomic="true"` + `<span className="sr-only">Photograph </span>` on `#gallery-lightbox-counter`, `role="status" aria-live="polite"` on `#photo-count`, and concise `sr-only` live regions on Events, Projects, Team, and Achievements (silent until `hasFiltered`). |
| F2-11 | MEDIUM | Compact touch targets across 5 SVGs + card actions | SVG readout chips (`20–24px`), `Filter Roster →`, and card links (`View Achievement`, `View Details`, `Explore Collection`, `View Gallery`, `Event Details`) were compact on mobile. | Raised mobile hit areas via `min-h-[36px] sm:min-h-[28px]` (SVG chips), `min-h-[40px] sm:min-h-[32px]` (`Filter Roster →`), `min-h-[44px] sm:min-h-[36px]` (text links/buttons), and `min-h-[44px] sm:min-h-[40px]` (`View Details` button). |

---

## 3. Contrast Measurements (Calculated sRGB Luminance Ratios)

| Pair | Hex Foreground / Background | Ratio | Target |
| --- | --- | --- | --- |
| Primary CTA text | `#050807` / `#00E599` | `12.13:1` | AAA |
| Focus ring / Lime on Surface | `#B5FF4D` / `#050807` | `16.64:1` | AAA |
| Primary text on Surface / Low / Container / High | `#F4F7F5` / `#050807`–`#1B2B24` | `13.73–18.64:1` | AAA |
| Secondary text on Surface / Low / Container / High | `#94A39C` / `#050807`–`#1B2B24` | `5.63–7.64:1` | AA/AAA |
| Emerald / Cyan / Lime text on all 4 surfaces | `#00E599` / `#22D3EE` / `#B5FF4D` | `8.20–16.64:1` | AAA |
| Footer `Pending link` (before F2 → after F2) | `/75` (`#72807a`) → `/80` (`#798780`) on `#0D1512` | `4.49:1` → **`4.93:1`** | FAIL → **AA** |
| Terminal helper text `/75` | `#707c77` / `#050807` | `4.63:1` | AA |
| Primary focus ring on High | `#00E599` / `#1B2B24` | `8.94:1` | AAA |
| Decorative icons `/60` (`aria-hidden="true"`) | `#5e6a65` / `#0D1512` | `3.29:1` | ≥3.0 UI |
| Rapid-scroll floor (`onSurface` / `primary` @ `0.55`) | `#8c918f` / `#06875c` on `#0D1512` | `5.79:1` / `4.08:1` | Transient |

---

## 4. Verification Breakdown (Strictly Categorized)
- **Runtime-verified (real browser, `http://127.0.0.1:4173/` + parity `http://localhost:5173/`):**
  - Residual fixes: `AchievementDetailModal` wraps `"Award / Position Pending Verification"` cleanly into 2 lines beside `44×44px` close button (`393×852`); `/about` closing banner balances onto 2 lines with no orphan `"us?"` (`1440×900`); rapid-scroll headings immediately visible on `/` Section 03, `/events` Section 01, `/team` Section 02 (`1440×900`).
  - Keyboard & focus: Skip link revealed on first `Tab`; SPA `Enter` on `Events` focused `#main-content` and next `Tab` landed inside `<main>`; mobile drawer Escape + focus return + `393 → 1024 → 393` auto-close verified; modal & lightbox focus traps, `#root` `inert`/`aria-hidden` isolation, `ArrowRight`/`ArrowLeft` (`1 / 8 → 2 / 8 → 1 / 8`), `Escape` restoration; FAQ `Enter`/`Space` + `inert` skip; Terminal focus ring, `whoami`, `unknowncmd`, `ArrowUp` history; Acid Lime `#B5FF4D` SVG focus ring visually confirmed on `IDEATE` (`step_64_shot_1_f2_svg_focus_verified_1440.png`).
  - Touch targets (`393×852`): SVG chips `36px`, `Filter Roster →` `40px`, Gallery Lightbox `Prev`/`Next`/close `44px`, Achievement modal triggers `44px`, Filters `44px` (`primary`) / `40px` (`compact`).
  - Reflow/overflow (`10/10` PASS): `320×568`, `360×800`, `393×852`, `768×1024`, `844×390`, `1023×768`, `1024×768`, `1280×720`, `1440×900`, `1920×1080`.
  - Pending honesty (`/join`): `0` fake `href="#"` links, `0` interactive controls on pending social/email/registration cards.
  - Dev parity (`localhost:5173`): HTTP `200`, WebGL shield `<canvas>` `512×384px`, zero HUD errors.
- **Automated-test-verified:** `70/70` tests pass across `22` files (`tests/phase-c1.test.ts` → `tests/phase-f2.test.ts`), `BUILD_EXIT=0`, `0` typecheck/lint errors/warnings, `FILE_LEAKS=0`, `PROTOTYPE_CONTENT_LEAKS=0`, `APP_RAW_HTML_LEAKS=0`, `THREE_IN_INDEX=False`, `SRC_THREE_CLOCK_HITS=0`.
- **Source-code-inspected:** Landmark structure, single `h1` per route, `useDocumentTitle` on all 8 routes + 404, non-sticky `<header>`, decorative `aria-hidden="true"` isolation, calculated sRGB contrast ratios.
- **Unverified / manual & deferred to Phase F3:**
  - Actual screen-reader speech testing (NVDA / VoiceOver / TalkBack).
  - Live `prefers-reduced-motion` OS toggle, `200%` browser zoom & enlarged font-size text-scaling checks (browser sandbox lacks `emulateMedia` and zoom API).
  - Live console-warning re-verification (`developer-core-poster.png` preload scoped to `/`, upstream R3F `THREE.Clock` warning, extension noise), `document.scrollWidth`, Core Web Vitals (`FCP`/`LCP`/`CLS`/`INP`), FPS, and physical HP ProBook 440 G8 (Intel Iris Xe, 8 GB RAM) profiling — **explicitly deferred to Phase F3**.
