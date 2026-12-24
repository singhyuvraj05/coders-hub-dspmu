# DESIGN.md — Coder's Hub DSPMU ("The Developer Collective")

> **Source of Truth:** Extracted via read-only inspection from Stitch project `projects/6881669129117931821` (*Coder's Hub DSPMU — The Developer Collective*), Design System asset `assets/canvas_node_node_8601047054156505079`, and all 12 approved HTML design screens in [`docs/design-references/`](docs/design-references/).
>
> **Epistemic Convention:** Properties verified directly in the Stitch Design System JSON or exported HTML artboards are marked **[Observed]**. Architectural extrapolations, responsive adaptations for un-designed breakpoints, and engineering recommendations are marked **[Inferred / Recommended]**.

---

## 1. Brand Identity & Design Philosophy **[Observed]**

- **Project Title:** Coder's Hub DSPMU — The Developer Collective
- **Institution:** Dr. Shyama Prasad Mukherjee University, Ranchi, Jharkhand, India (`23.38° N · 85.32° E`, `EST. DSPMU`)
- **Target Audience:** Ambitious student engineers, builders, open-source contributors, and university collaborators.
- **Brand Personality:** Confident, architectural, curious, technically rigorous.
- **Explicit Anti-Patterns (from Stitch `designMd`):**
  - No generic purple SaaS gradients.
  - No excessive glassmorphism or backdrop-blur panels.
  - No gaming/esports clutter.
  - No decorative pills (interactive controls use crisp `2px`–`6px` chamfered rectangles).
  - No neon glow blobs.
- **Voice & Content Rules:**
  - Direct, ambitious, technical, grounded in real student engineering culture.
  - Title Case for primary CTAs and navigation labels; uppercase tracked `JetBrains Mono` for eyebrows and institutional coordinates.
  - Strict factual restraint: never fabricate member counts, event dates, hackathon metrics, or buzzword filler (`[PLACEHOLDER]` or `—` slots are used in the Stitch artboards wherever real club data is pending).

---

## 2. Reconciliation Against Proposed Design Direction

The previously proposed design direction matches the approved Stitch design system **verbatim** across all core colors and font families, with additional tonal surface/outline tokens defined in Stitch:

| Concept | Proposed Value | Stitch Observed Token & Value | Status |
| :--- | :--- | :--- | :--- |
| Obsidian Black | `#050807` | `surface` / `on-primary`: `#050807` | **Exact Match** |
| Carbon Green | `#0D1512` | `surface-container-low`: `#0D1512` | **Exact Match** |
| Elevated Green Surfaces | *(not specified)* | `surface-container`: `#131F1A`, `surface-container-high`: `#1B2B24` | **Extended in Stitch** |
| Electric Emerald | `#00E599` | `primary`: `#00E599` | **Exact Match** |
| Acid Lime | `#B5FF4D` | `lime-highlight`: `#B5FF4D` | **Exact Match** |
| Digital Cyan | `#22D3EE` | `cyan-rim`: `#22D3EE` | **Exact Match** |
| Text Tokens | *(not specified)* | `on-surface`: `#F4F7F5`, `on-surface-variant`: `#94A39C` | **Defined in Stitch** |
| Structural Borders | *(not specified)* | `outline`: `#22332C`, `outline-strong`: `#324B40` | **Defined in Stitch** |
| Display / Headline Font | `Space Grotesk` | `Space Grotesk` (weights `600`, `700`) | **Exact Match** |
| Body / UI Font | `Inter` | `Inter` (weights `400`, `500`, `600`, `700`) | **Exact Match** |
| Technical / Mono Font | `JetBrains Mono` | `JetBrains Mono` (weights `400`, `500`, `600`) | **Exact Match** |

---

## 3. Color Palette & Design Tokens **[Observed]**

All 12 HTML screens share an identical Tailwind configuration (`tailwind-config`) matching the Stitch Design System JSON.

| Token Name | Hex Value | Usage Observed in Stitch Screens |
| :--- | :--- | :--- |
| `surface` | `#050807` | Root page canvas, global `<header>`, terminal output viewport, hero frame-breaker backing (`bg-surface`), footer logo frame |
| `surface-container-low` | `#0D1512` | Secondary button fills, cards, stats ledger, section banners, global `<footer>`, mobile nav drawer |
| `surface-container` | `#131F1A` | Media/portrait placeholder frames, nested bento modules, tag chips, suggested command bar, secondary benefit cards |
| `surface-container-high` | `#1B2B24` | Defined in token palette for elevated hover/active container states *(rarely invoked directly in static HTML)* |
| `on-surface` | `#F4F7F5` | Primary headings, active navigation links, primary body emphasis |
| `on-surface-variant` | `#94A39C` | Supporting copy, inactive nav links, metadata labels, placeholder captions |
| `primary` | `#00E599` | Dominant interactive accent: primary CTAs, active nav underline, eyebrow squares, headline emphasis spans, corner ticks |
| `on-primary` | `#050807` | Text/icon color inside solid `bg-primary` buttons and text selection (`selection:text-on-primary`) |
| `lime-highlight` | `#B5FF4D` | Hover fill on primary emerald buttons (`hover:bg-lime-highlight`), `UPCOMING` event status indicator, selected bento/track accents |
| `cyan-rim` | `#22D3EE` | Selective spatial rim lighting, technical annotations (`THE DEVELOPER COLLECTIVE`, `PROBLEM STATEMENT`, `FACULTY COORDINATORS`), node accents |
| `outline` | `#22332C` | Default 1px structural hairlines, card borders, grid dividers (`divide-outline`), header/footer separators |
| `outline-strong` | `#324B40` | Emphasized 1px containers (flagship cards, secondary CTAs, terminal frame, interrupted hero rails) |

> **[Observed SVG & Gradient Colors]** Inline gradients and SVG strokes use `#00E599`, `#22D3EE`, `#B5FF4D`, `#324B40`, `#22332C`, `#0D1512`, `#131F1A`, `#050807`, `#F4F7F5`, and `#94A39C` exclusively. No off-palette colors exist anywhere in the 12 screens.

---

## 4. Typography System **[Observed]**

### 4.1 Font Families & Google Fonts Weights
Loaded across all 12 screens:
- **Display / Headline / Title (`font-display`, `font-headline`, `font-title`):** `"Space Grotesk", sans-serif` — Google Fonts loads weights `600`, `700`.
- **Body / Label (`font-body`, `font-label`):** `"Inter", sans-serif` — Google Fonts loads weights `400`, `500`, `600`, `700`.
- **Mono (`font-mono`):** `"JetBrains Mono", monospace` — Google Fonts loads weights `400`, `500`, `600` (tokens use `500`).
- **Icons:** `Material Symbols Outlined` (`wght,FILL@100..700,0..1`, `display=block`).

### 4.2 Exact Type Scale Tokens
| Token | Font Family | Size | Line Height | Letter Spacing | Weight | Observed Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `display-xl` | Space Grotesk | `96px` | `92px` | `-3.5px` | `700` | Desktop Hero `<h1>` (Home, Events, Projects, Team, Achievements, Gallery), Home closing CTA `<h2>`, Footer watermark |
| `display-xl-mobile` | Space Grotesk | `32px` | `36px` | `-1px` | `700` | Mobile Hero `<h1>` (`02-home-hero-mobile.html`) |
| `display-lg` | Space Grotesk | `76px` | `74px` | `-2.5px` | `700` | Major section `<h2>` headings; also used as `<h1>` on About Us (`06`) and Join Us (`12`) |
| `display-lg-mobile` | Space Grotesk | `32px` | `36px` | `-1px` | `700` | Mobile token defined in config *(not yet applied to inner pages)* |
| `headline-lg` | Space Grotesk | `44px` | `48px` | `-1.5px` | `700` | Flagship card `<h3>`, Mission/Vision lead text, Bento 1 & 4 `<h3>`, CTA block `<h3>`, Join Us section `<h2>` |
| `headline-lg-mobile` | Space Grotesk | `28px` | `32px` | `-0.75px` | `700` | Mobile token defined in config |
| `title-md` | Space Grotesk | `20px` | `26px` | `-0.3px` | `600` | Brand wordmark, card `<h3>` titles, FAQ triggers, Bento 2 & 3 `<h3>`, countdown numerals |
| `body-lg` | Inter | `18px` | `28px` | `0px` | `400` | Hero subheadlines, section introduction paragraphs |
| `body-md` | Inter | `15px` | `24px` | `0px` | `400` | Card descriptions, FAQ answers, footer links, mobile hero supporting copy |
| `label-lg` | Inter | `14px` | `20px` | `0.1px` | `600` | Active nav link, primary & secondary large CTA buttons, mobile brand wordmark |
| `label-md` | Inter | `13px` | `18px` | `0.2px` | `500` | Inactive nav links, filter buttons, inline card action links |
| `mono-sm` | JetBrains Mono | `12px` | `16px` | `1.4px` | `500` | Section eyebrows (`04 // STUDENT PROJECTS`), terminal prompt & output, institutional footer rail |
| `mono-xs` | JetBrains Mono | `11px` | `14px` | `1.2px` | `500` | Metadata tags, status indicators, card category headers, placeholder labels, legal footer text |

---

## 5. Layout, Grid, Spacing & Elevation **[Observed]**

### 5.1 Viewport & Grid Architecture
- **Desktop Canvas Target:** `1440px` width (`<meta name="viewport" content="width=1440, initial-scale=1.0">` in Stitch HTML; full-bleed `w-full` with `px-page-margin` = `64px` horizontal padding, yielding `1312px` content width).
- **Grid Columns:** 12-column CSS Grid (`grid-cols-12`) with `gap-gutter-lg` (`24px`) or `gap-gutter-xl` (`32px`). Secondary grids use `grid-cols-2`, `grid-cols-3`, and `grid-cols-4`.
- **Mobile Canvas Target (`02-home-hero-mobile.html`):** `390px` width with `px-page-margin-mobile` (`20px` outer margins) and vertical single-column flex stacking.

### 5.2 Spacing Tokens
- `gutter-xs`: `4px` | `gutter-sm`: `8px` | `gutter-md`: `16px` | `gutter-lg`: `24px` | `gutter-xl`: `32px`
- `section`: `48px` (also inner sections frequently use `py-20` = `80px` or `py-24` = `96px`, with `border-t border-outline` or `border-b border-outline` separating major bands)
- `page-margin`: `64px` | `page-margin-mobile`: `20px`

### 5.3 Corner Radii & Borders
- **Radii Scale:** `none: 0px`, `sm: 2px`, `DEFAULT: 4px`, `md: 6px`, `lg: 8px`, `full: 9999px`.
- **Observed Usage:** Virtually all cards, buttons, inputs, tag chips, logo frames, and modal containers use `rounded-sm` (`2px`). `rounded-full` is restricted strictly to tiny status dots (`w-1.5 h-1.5` or `w-2 h-2`) and Join Us onboarding milestone circles (`w-8 h-8`).
- **Elevation:** Zero heavy box shadows or frosted blur (`backdrop-filter`). Depth relies on tonal surface stepping (`#050807` -> `#0D1512` -> `#131F1A`) and `1px` borders (`#22332C` / `#324B40`).

---

## 6. Signature Visual Treatments & Component Patterns **[Observed]**

### 6.1 Background Treatments
1. **Perspective Spatial Grid Floor (`.spatial-grid-floor`):** `56px × 56px` emerald hairline grid (`rgba(0, 229, 153, 0.09)` or `0.08`) transformed with `perspective(720px) rotateX(68deg)` (`transform-origin: center bottom`) and faded via elliptical radial mask (`radial-gradient(ellipse 75% 85% at 50% 80%, black 15%, transparent 78%)`). Used in Home Hero (Desktop & Mobile at `40px`/`480px`) and Inner Hero sections (Events, Projects, Team, Achievements, Gallery, Join Us).
2. **Continuous Blueprint Micro-Grid (`.technical-blueprint-grid`):** Flat `64px × 64px` grid (`rgba(0, 229, 153, 0.045)`) spanning full page height across Home continuation sections and all inner pages.
3. **Atmospheric Radial Washes:** Low-opacity (`0.03`–`0.12`) directional radial gradients in `#00E599`, `#22D3EE`, and `#B5FF4D` positioned behind hero focal points and sections (`.core-ambient-rim`, `.ambient-emerald-wash`, `.about-atmosphere`, etc.).

### 6.2 Interrupted Architectural Perimeter Frame ("Frame-Breaker")
- Outer hairline frame inset by `px-page-margin` (`64px`) with broken top horizontal lines (`bg-outline-strong` + `2px`-wide emerald/cyan accent ticks) and a left vertical hairline (`left-8`) intentionally interrupted by the `<h1>` headline (`-ml-1 bg-surface`).
- Corner tick reticles (`w-2 h-2` or `w-3 h-3`, `border-t border-l border-primary` / `border-cyan-rim` / `border-lime-highlight`) appear on media frames, placeholders, terminal chrome, and portrait slots.

### 6.3 Navigation Bar (`<header>`)
- **Desktop (`h-20` = `80px`):** `border-b border-outline bg-surface`.
  - Left: Brand lockup (`w-10 h-10` bordered logo box + `CODER'S HUB` `title-md` + `DSPMU // RANCHI` `mono-xs`).
  - Center: 7 single-row links (`Home`, `About`, `Events`, `Projects`, `Team`, `Achievements`, `Gallery`) spaced by `gap-gutter-xl` (`32px`). Active link uses `text-label-lg text-on-surface` with a bottom `h-0.5 bg-primary` indicator bar (`aria-current="page"`); inactive links use `text-label-md text-on-surface-variant`.
  - Right: Primary CTA `Join Us` (`bg-primary text-on-primary px-6 py-3 rounded-sm` + `arrow_outward` icon, `hover:bg-lime-highlight`).
- **Mobile (`h-16` = `64px`, `02-home-hero-mobile.html`):** Compact `w-9 h-9` logo + `CODER'S HUB` / `DSPMU`, compact `Join Us` button (`px-3.5 py-2`), and `w-10 h-10` menu button (`#mobile-menu-toggle`) controlling `#mobile-nav-drawer` (`bg-surface-container-low border-b border-outline`, active item highlighted with `bg-surface-container border-l-2 border-primary` + `ACTIVE` mono label).

### 6.4 Global Footer (`<footer>`)
- Present at the bottom of `05-home-closing-experience.html` and all 7 inner pages (`06`–`12`).
- Surface: `bg-surface-container-low border-t border-outline-strong`.
- **Top 12-Col Grid (`pt-16 pb-12`):**
  - Cols 1–5: Brand lockup (`w-11 h-11` logo), club description, `Dr. Shyama Prasad Mukherjee University, Ranchi.`
  - Cols 6–7 (`EXPLORE`): `Home`, `About Us`, `Events`, `Projects`.
  - Cols 8–9 (`COMMUNITY`): `Our Team`, `Achievements`, `Gallery`, `Join Us` (emerald text).
  - Cols 10–12 (`CONNECT`): `Instagram ↗`, `LinkedIn ↗`, `OFFICIAL EMAIL` (`[codershub@dspmu.placeholder]`).
- **Watermark Strip:** Centered `CODER'S HUB DSPMU` in `text-display-xl text-outline-strong uppercase opacity-15`.
- **Legal Strip (`border-t border-outline py-gutter-lg`):** `© 2026 Coder's Hub DSPMU. All rights reserved.` | `Built by the Coder's Hub Technical Team.` | `Back to Top ↑`.

### 6.5 Buttons, Status Indicators & Filters
- **Primary Button:** `bg-primary text-on-primary font-label text-label-lg rounded-sm hover:bg-lime-highlight transition-colors duration-state-change` (`120ms cubic-bezier(0.2, 0, 0, 1)`).
- **Secondary Button:** `bg-surface-container-low` or `bg-surface-container` with `border border-outline-strong text-on-surface rounded-sm hover:border-primary hover:text-primary`.
- **Status Indicators:**
  - `UPCOMING`: `text-lime-highlight` (`#B5FF4D`) with `w-1.5 h-1.5 bg-lime-highlight rounded-full`.
  - `ONGOING` / `REGISTRATIONS OPEN`: `text-primary` (`#00E599`) with emerald dot.
  - `ANNOUNCEMENT PENDING`: `text-cyan-rim` (`#22D3EE`) with cyan dot.
  - `COMPLETED` / `REGISTRATIONS CLOSED`: `text-on-surface-variant` (`#94A39C`) or `bg-outline-strong`.
- **Filter Controls:** Horizontal flex-wrap button groups (`gap-gutter-xs`) where active filter uses `bg-primary text-on-primary` and inactive uses `bg-surface-container-low border border-outline text-on-surface-variant`. Events adds a secondary status switcher (`All`, `Upcoming`, `Ongoing`, `Completed`) inside a `p-1 border border-outline rounded-sm` container.

### 6.6 Cards, Portraits, Terminal & Technical Labels
- **Media & Portrait Placeholders:** `bg-surface-container` with `aspect-video` (16:9), `aspect-[16/10]`, `aspect-[4/3]`, `aspect-[21/9]` (Gallery wide frame), or `aspect-[4/5]` (all team member portraits) and corner reticle ticks.
- **Interactive Developer Terminal (`04`):** `bg-surface border border-outline-strong rounded-sm`, top window bar (`bg-surface-container-low`) with 3 square status pips (emerald, outline-strong, outline), `codershub@dspmu`, and `TTY // CONNECTED`. Output area (`min-h-72`), prompt form (`codershub@dspmu:~$` + blinking emerald cursor `1.1s step-end infinite`), and clickable `SUGGESTED:` command chips.
- **Technical Labels:** Square `w-2 h-2 bg-primary` prefix + `font-mono text-mono-sm text-primary uppercase`, formatted as `SECTION // SUBLABEL` (e.g., `04 // STUDENT PROJECTS`, `EVENTS // THE EVENT PROTOCOL`).

### 6.7 Motion Tokens **[Observed]**
- `state-change`: `120ms cubic-bezier(0.2, 0, 0, 1)` (hover/focus color transitions).
- `surface-enter`: `400ms cubic-bezier(0.16, 1, 0.3, 1)` (defined in config; intended for section/card reveal animations).
- `orbital-drift`: `12000ms linear` (defined in config; intended for 3D orbital ring rotation).

---

## 7. Design Quality Audit & Implementation Recommendations

> **Scope:** Evaluation of all 12 Stitch screens and 1 Design System prior to React implementation.

### 7.1 Brand & Visual Consistency
- **Strengths:** Strict adherence to `#050807` / `#0D1512` / `#131F1A` / `#00E599` across all 12 screens; zero off-brand gradients or glassmorphism clutter; cohesive `rounded-sm` (`2px`) geometry.
- **Logo Container Seam [Observed]:** `coder-s-hub-shield-logo-ee50eb.png` (`1203×1308`) has an opaque `#000000` background placed inside a `#0D1512` / `#050807` `1px`-bordered `p-1` box, producing a subtle dark inner square.
  - **[Recommended]:** Trace or convert the official shield emblem into a crisp transparent SVG (preserving exact typography and interrupted shield geometry) for navbar/footer usage, keeping the PNG as fallback/reference.
- **Desktop Shield Blend Mismatch [Observed]:** `01-home-hero-desktop.html` applies `.shield-core-blend` *without* `mix-blend-lighten`, whereas `02-home-hero-mobile.html`, `10-achievements.html`, and `12-join-us.html` apply `mix-blend-lighten` alongside their radial masks.
  - **[Recommended]:** Always apply `mix-blend-lighten` (or render a true transparent/WebGL 3D scene) so `#000000` artwork backgrounds never create a visible rectangle against `#050807`.

### 7.2 Typography & Section Hierarchy Inconsistencies
- **Hero `<h1>` Scale Drift [Observed]:** `01`, `07`, `08`, `09`, `10`, and `11` use `text-display-xl` (`96px`), while `06-about-us.html` and `12-join-us.html` use `text-display-lg` (`76px`).
- **Section `<h2>` Scale Drift [Observed]:** All inner pages use `text-display-lg` (`76px`) for major section `<h2>` headings except `12-join-us.html`, which drops to `text-headline-lg` (`44px`) for sections `01`, `03`, and `04` (only section `06` returns to `display-lg`).
- **Homepage Eyebrow Numbering Gap [Observed]:** `03-home-club-and-activities.html` uses unnumbered labels (`COLLECTIVE // INTRODUCTION`, `DISCIPLINES // WHAT WE DO`, `SCHEDULE // FEATURED EVENTS`), while `04` jumps straight to `04 // STUDENT PROJECTS` through `07 // MILESTONES`, and `05` continues `08` and `09`.
  - **[Recommended]:** Standardize homepage eyebrows sequentially (`01 // COLLECTIVE`, `02 // DISCIPLINES` or ledger `02`, `03 // FEATURED EVENTS`, `04 // STUDENT PROJECTS`, `05 // INTERACTIVE CLI`, `06 // THE COLLECTIVE`, `07 // MILESTONES`, `08 // IN THE FRAME`, `09 // JOIN THE COLLECTIVE`) and standardize `<h1>` vs `<h2>` scales across all inner pages.
- **Join Us Eyebrow Pill [Observed]:** `12-join-us.html` wraps its hero eyebrow (`MEMBERSHIP // ENTER THE COLLECTIVE`) in a bordered container (`px-3 py-1.5 bg-surface-container-low border border-outline rounded-sm`), whereas every other hero uses an unboxed `w-2 h-2 bg-primary` square + mono label.
  - **[Recommended]:** Use the unboxed square + mono eyebrow across all heroes to keep the "no decorative pills" rule consistent.

### 7.3 Component & Layout Consistency
- **Inner Page Hero Boilerplate Repetition [Observed]:** Events (`07`), Projects (`08`), Team (`09`), and Achievements (`10`) share nearly identical 7/5 hero skeletons (`pt-16 pb-24`, same interrupted frame, left `<h1>` + body, right SVG/3D visual). Gallery (`11`, centered + floating frames) and About (`06`, 6/6 + photo) break this monotony well.
  - **[Recommended]:** Preserve the shared architectural DNA while enhancing each hero's right-hand visualization (e.g., interactive spatial SVG/canvas motion for Events/Projects/Team, real-time interactive 3D WebGL or pointer-reactive parallax for the Home Shield, Trophy, and Gateway).
- **Repeated Closing CTA Banners [Observed]:** `06`, `07`, `08`, `09`, `11` each end `<main>` with a very similar bordered horizontal CTA box right above the `<footer>` (while `05` and `12` use a full-bleed centered closing statement with wireframe shield geometry).
- **SVG Diagrams vs. Interactive Visualizations [Observed]:** About (`06`), Events (`07`), Projects (`08`), and Team (`09`) use static inline SVGs for their network/exploded-layer diagrams.
  - **[Recommended]:** Make these diagrams interactive on hover/focus (highlighting connected nodes/edges, displaying track/stack tooltips) and animate orbital rings smoothly with `prefers-reduced-motion` support.

### 7.4 Responsive & Mobile Readiness Risks **[Critical]**
- Only `02-home-hero-mobile.html` (`390px`) has a mobile layout.
- All 11 other artboards hardcode `<meta name="viewport" content="width=1440, initial-scale=1.0">` and non-responsive desktop grids (`grid-cols-12`, `grid-cols-4`, `grid-cols-3`, `grid-cols-2`) and `px-page-margin` (`64px`) with no `md:`/`lg:` breakpoints.
- **Specific Overflow Risks [Inferred / Recommended]:**
  - `display-xl` (`96px`) and `display-lg` (`76px`) will overflow `390px` viewports without fluid `clamp()` or `text-display-xl-mobile` (`32px`) / `md:text-display-lg` / `xl:text-display-xl` scaling.
  - Global header 7-link `<nav>` will collide below `~1024px`; must collapse into the `#mobile-menu-toggle` drawer pattern from `02-home-hero-mobile.html`.
  - Footer 12-column row (`5/2/2/3`) and watermark `CODER'S HUB DSPMU` (`96px`) need responsive stacking (`grid-cols-1 md:grid-cols-2 lg:grid-cols-12`) and scaled watermark font sizes on mobile.
  - Terminal (`04`) 2-column `help` output (`grid-cols-2`) and horizontal command chip row need `grid-cols-1 sm:grid-cols-2` wrapping.
  - Achievements horizontal rows (`col-span-2 / 4 / 3 / 1 / 2`) and Join Us 4-step horizontal timeline need single-column vertical stacking on `< 768px`.

### 7.5 Missing Interaction & Edge States **[Observed + Recommended]**
- **Empty Filter States:** In `07-events.html` (cross-filtering category + status) and `08-projects.html` (`Mobile Applications` and `Other` tabs have 0 sample cards), filtering can produce an empty container with zero feedback. **[Recommended]:** Render an architectural empty-state ledger card with a "Reset Filters" action.
- **Modal & Lightbox Accessibility:**
  - `#achievement-modal` (`10`) and `#gallery-lightbox` (`11`) lack `Escape` key closing, backdrop click closing, focus trapping, and focus restoration to the trigger element.
  - `#gallery-lightbox` (`11`) cycles through *all* 8 DOM items instead of only currently visible/filtered items.
- **Countdown Timer (`07`):** Displays static `--` placeholders; needs real date calculation + graceful fallback when no upcoming event date exists.
- **Terminal (`04`):** Lacks Up/Down command history, `Tab` autocomplete, auto-scroll to newest output, and clickable route shortcuts.
- **Navigation Routing:** All Stitch links use `#` hash stubs (`#home`, `#about`, `#events`, etc.) and have no `<header>`/`<footer>` links wired to React routes (`/`, `/about`, `/events`, `/projects`, `/team`, `/achievements`, `/gallery`, `/join`).

### 7.6 Performance & Asset Strategy **[Inferred / Recommended]**
- Raw Stitch HTML files inline `~715 KB` PNG logos repeatedly as base64 `data:` URIs (up to `2.75 MB` per HTML document). In production, shared assets must be deduplicated, served as static optimized files (SVG/WebP/AVIF) with explicit dimensions and `loading="lazy"` below the fold.
- Reserve real-time WebGL (Three.js / R3F) strictly for the Hero 3D Developer Core (with a high-DPI raster fallback for reduced motion / low-power / mobile viewports), and implement grid floors, orbital SVGs, and terminal animations using GPU-composited CSS/SVG.
