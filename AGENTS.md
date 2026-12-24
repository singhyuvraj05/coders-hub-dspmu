# AGENTS.md — Engineering Governance for Coder's Hub DSPMU

This file establishes persistent rules for all coding agents working in `coders-hub-dspmu`.

## 1. Source of Truth & Design Protection
- **Visual Authority:** `DESIGN.md`, `SCREEN_MANIFEST.md`, `ASSET_INVENTORY.md`, and the approved Stitch HTML/token references in `docs/design-references/`.
- **Immutability of References:** Never modify, delete, or overwrite `docs/design-references/*`. Never import files from `docs/design-references/` into `src/` or bundle them into `dist/`.
- **Approved Aesthetic Only:** Preserve the architectural obsidian-pine palette (`#050807`, `#0D1512`, `#131F1A`, `#1B2B24`), Electric Emerald (`#00E599`) primary accent, selective Acid Lime (`#B5FF4D`) and Digital Cyan (`#22D3EE`) highlights, `Space Grotesk` / `Inter` / `JetBrains Mono` typography, and crisp `2px` (`rounded-sm`) chamfered corners.
- **Forbidden Patterns:** Do NOT introduce purple SaaS gradients, excessive glassmorphism/backdrop-blur cards, decorative pill chips, neon glow blobs, or gaming/esports clutter.

## 2. Official Brand & Visual Assets
- Preserve the exact geometry, typography, and proportions of the official Coder's Hub DSPMU shield logo (`public/assets/coders-hub-logo.png`). Do not redesign or invent an alternative emblem.
- Always pair raster 3D artwork fallbacks (`shield-framebreaker.jpg`, `trophy_legacy.jpg`, `gateway_collective.jpg`) with radial masks and `mix-blend-lighten` so dark artwork backgrounds integrate seamlessly into `#050807`.
- Never display internal implementation details (phase numbers, Stitch screen IDs, developer warnings, or future WebGL notes) in public-facing UI.

## 3. Architecture & Code Quality
- **Stack:** React 19 + strict TypeScript (`tsconfig.app.json` + `tsconfig.node.json`), Vite, Tailwind CSS v4 (`@tailwindcss/vite` + CSS `@theme` in `src/styles/tokens.css`), `react-router-dom`, and `lucide-react`.
- **Single Shared Shell:** All 8 routes (`/`, `/about`, `/events`, `/projects`, `/team`, `/achievements`, `/gallery`, `/join`) must render inside `AppLayout` with one `<Navbar />`, one `<main id="main-content">`, and one `<Footer />`. Do not duplicate navigation or footers inside page components.
- **Data Separation:** All club data and content slots live in strongly typed modules under `src/data/` and `src/types/`. Keep components pure and data-driven.
- **No Unapproved Dependencies:** Do not add UI component kits, state management libraries, or CSS frameworks outside the approved stack.

## 4. Content Integrity & Placeholder Discipline
- **Zero Fabrication:** Never invent member names, faculty profiles, club statistics, event dates, hackathon results, email addresses, social URLs, or registration form links.
- **Honest Links:** Never render nonfunctional `<a href="#">` or fake `mailto:` links masquerading as working social, contact, or registration actions. Unverified links must remain `null` in `src/data/siteConfig.ts` and render as honest pending/unavailable states.

## 5. Accessibility, Responsiveness & Performance
- Support viewports from `360px` up to `1440px+` with zero horizontal overflow. Collapse desktop navigation into the accessible mobile drawer (`Escape` closes, auto-closes on navigation, `aria-expanded` synced) before links wrap or crowd.
- Provide a skip-to-content link, visible `:focus-visible` emerald rings, proper landmarks, and `prefers-reduced-motion` support.
- Three.js / React Three Fiber scenes (Phase D+) must be lazy-loaded, capped in DPR, paused when offscreen/hidden, and backed by an automatic static fallback.

## 6. Verification & Git Hygiene
- Every change must pass `npm run typecheck`, `npm run lint`, and `npm run build` with zero errors, followed by browser verification across mobile (`360px`/`390px`), tablet (`768px`), and desktop (`1280px`/`1440px`).
- Never commit `.env*`, API keys, or temporary signed URLs. Never push to remote or deploy without explicit user authorization.
