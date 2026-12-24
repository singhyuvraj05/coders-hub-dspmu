# ARCHITECTURE.md — Coder's Hub DSPMU

## 1. System Overview
**Coder's Hub DSPMU — The Developer Collective** is a static, frontend-only single-page application (SPA) built with **React 19**, **strict TypeScript**, **Vite**, **Tailwind CSS v4**, and **React Router**. It translates the approved Stitch design system (`projects/6881669129117931821`) into eight responsive routes deployed on Vercel.

## 2. Routing & Layout Architecture
All eight routes render inside a single shared `AppLayout` shell (`src/components/layout/AppLayout.tsx`):
- **Skip Link:** `#main-content` keyboard shortcut visible on focus.
- **Global Navbar (`Navbar.tsx` + `MobileNavDrawer.tsx`):**
  - Brand lockup (`/`) using the faithful transparent official emblem (`public/assets/coders-hub-logo.png`).
  - 7 primary routes (`/`, `/about`, `/events`, `/projects`, `/team`, `/achievements`, `/gallery`) + primary `Join Us` CTA (`/join`).
  - Responsive collapse: switches to the mobile header + accessible drawer before links crowd or wrap (`< lg` / `1024px`).
- **Route-Aware Scroll Manager (`ScrollManager.tsx`):** Resets scroll position on pathname changes and supports hash targets.
- **Global Footer (`Footer.tsx`):** 12-column responsive layout (`Brand`, `Explore`, `Community`, `Connect`), oversized `CODER'S HUB DSPMU` watermark, legal strip, and `Back to Top`. Only one `<footer>` landmark exists per page; the homepage hero's bottom institutional coordinate rail uses a non-landmark region.

### Route Registry (`src/App.tsx`)
Routes are lazily loaded via `React.lazy()` and wrapped in `<Suspense>`:
- `/` → `HomePage` (Phase A: Frame-Breaker Hero; Phase B: full continuous 10-section homepage)
- `/about` → `AboutPage`
- `/events` → `EventsPage`
- `/projects` → `ProjectsPage`
- `/team` → `TeamPage`
- `/achievements` → `AchievementsPage`
- `/gallery` → `GalleryPage`
- `/join` → `JoinPage`
- `*` → `NotFoundPage`

## 3. Styling & Design Token Pipeline
- **Tailwind CSS v4 (`@tailwindcss/vite`)** is configured in `src/styles/tokens.css` via `@import "tailwindcss";` and `@theme`. Legacy `tailwind.config.js` is not used.
- **Fluid + Exact Typography:** Hero `<h1>` (`hero-display`) accurately reproduces `32px` (`36px` line-height, `-1px` tracking) on `360px–390px` mobile and `96px` (`92px` line-height, `-3.5px` tracking) at `1440px` desktop, with fluid `clamp()` scaling across intermediate widths (`640px–1279px`) to prevent wrapping or overflow.
- **Spatial Surface Utilities (`src/styles/surfaces.css`):** Implements `.spatial-grid-floor`, `.technical-blueprint-grid`, `.core-ambient-rim`, and `.shield-core-blend`.

## 4. Planned 3D & Visualization Tiering (Phase D+)
- `src/components/visualizations/` houses spatial visuals.
- **Phase A (Current):** Homepage Hero uses the approved static `shield-framebreaker.jpg` asset (`public/assets/shield-framebreaker.jpg`) with `.shield-core-blend` + `mix-blend-lighten`.
- **Phase D (Planned):** Desktop Hero upgrades to a lazy-loaded Three.js / React Three Fiber shield scene (`DeveloperCoreCanvas`) with automatic fallback to `DeveloperCoreFallback` on WebGL failure, context loss, or `prefers-reduced-motion`.

## 5. Content Separation (`src/types/` & `src/data/`)
All content is typed in `src/types/` and authored in `src/data/`. Missing club facts (`officialEmail`, social handles, stats, dates) are explicitly `null` or flagged placeholder records so UI components never display fake links or fabricated metrics.

## 6. Reconciled Stitch Design Amendments
1. **Icons:** Standardized on `lucide-react` SVGs instead of Google Fonts `Material Symbols Outlined`.
2. **Official Logo:** Generated transparent-alpha PNG (`public/assets/coders-hub-logo.png`) directly from `docs/design-references/assets/coder-s-hub-shield-logo-ee50eb.png` to eliminate the `#000000` background seam while preserving exact geometry and typography.
3. **Typography & Framing Consistency:** Unified hero `<h1>` and section `<h2>` scales, sequential homepage eyebrows (`01`–`09`), unboxed `/join` eyebrow, and `mix-blend-lighten` across all dark 3D artwork.
4. **Honest Links:** Unverified social/contact channels render as transparent status indicators instead of dead `href="#"` links.
