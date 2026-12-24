# Preview Deployment Guide — Coder's Hub DSPMU

- **Phase:** F4 — Preview Deployment Preparation (local preparation only; no deployment executed)
- **Purpose:** Prepare a shareable, reversible internal preview deployment for club leadership and the Tech Team prior to **Phase G** real-content integration and **Phase H** official launch.

> **Important:** Nothing in this guide confirms hosted behavior yet. Response headers, `X-Robots-Tag`, Deployment Protection, and `404` responses on missing assets must be verified **after** a preview is deployed.

---

## 1. Existing Project Architecture Summary

- **Type:** Frontend-only Single Page Application (SPA) — no backend server, no database, no API keys, and zero required runtime environment variables.
- **Stack:** React 19, strict TypeScript (`tsconfig.app.json` + `tsconfig.node.json`), Vite `8.4.4`, Tailwind CSS v4 (`@tailwindcss/vite`), `react-router-dom` `7.18.7`, `lucide-react` `1.93.0`, Three.js `0.187.0` / `@react-three/fiber` `9.8.2` (lazy-loaded).
- **Routes (8 public + 404 fallback, single shared `AppLayout`):**
  `/`, `/about`, `/events`, `/projects`, `/team`, `/achievements`, `/gallery`, `/join`, plus `NotFoundPage`.
- **WebGL Stages (lazy-loaded chunks, never in `index.html`):**
  - `/` — Developer Shield (`DeveloperCoreCanvas`)
  - `/achievements` — Titanium Trophy (`LegacyTrophyCanvas`)
  - `/join` — True 3D Digital Gateway (`DigitalGatewayCanvas`)
- **Production Bundle (`dist/` baseline from F3B/F4):**
  - Total `dist/assets/` ≈ `4.99 MB` (`13` active PNG runtime assets/shader masks, `3` archived legacy JPEGs excluded from `public/assets/` and `dist/`).
  - External font dependency: Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) via `<link>` in `index.html`.
- **Content Integrity:** All club data resides in `src/data/` with honest pending states (`siteConfig.officialEmail` and `recruitmentStatus` remain `null` until Phase G).

---

## 2. Git Repository Readiness (Read-Only Audit)

- **Git initialized:** Yes (`.git` present).
- **Branch:** `main`
- **Commit history:** `0` commits yet (no initial commit created).
- **Remotes:** None configured.
- **Working tree:** All 22 top-level project files/directories are currently untracked (`node_modules/` and `dist/` are already ignored).
- **`.gitignore` hardening (Phase F4):** Covers `node_modules/`, `dist/`, `dist-ssr/`, `*.local`, `*.tmp`, `*.temp`, `.cache/`, `.eslintcache`, `*.tsbuildinfo`, `.vercel/`, `.env`, `.env.*` (except `!.env.example`), `logs/`, `*.log`, `npm-debug.log*`, `.venv/`, `venv/`, `__pycache__/`, `*.py[cod]`, OS/editor local files, test coverage/reports, `.playwright/`, `browser_sandbox/`, and `*.har`.

### Version-Control Recommendations (`assets-src/` & `docs/design-references/`)

| Path | Approximate Size | Recommendation |
| --- | --- | --- |
| `src/`, `public/`, `tests/`, `index.html`, config files, root `*.md` | Small | **Commit** (core reproducible application). |
| `docs/design-references/` | `21.90 MB` (19 files) | **Commit** to private repo as the immutable approved Stitch reference baseline. |
| `docs/*_AUDIT.md`, `docs/E8_*.md`, `docs/PREVIEW_DEPLOYMENT.md` | `~54 kB` | **Commit** (phase history & runbook). |
| `assets-src/legacy-stitch/` | `1.53 MB` (3 files) | **Commit** (archived approved Phase A originals). |
| `assets-src/gateway/e41-prototype/`, `gateway/prototype/`, `trophy/prototype/`, `shield/` | `~0.18 MB` | **Commit** (reproducible source prototypes & scripts). |
| `assets-src/gateway/output/` & `assets-src/trophy/output/` | `21.35 MB` (37 files) | **Optional decision:** Fine inside a private GitHub repo (~`45 MB` total repo size), **or** keep local / move to Git LFS if the team wants a leaner clone. Do **not** delete. |

---

## 3. Recommended Private GitHub Repository & Preview Branch Workflow

1. **Create a private GitHub repository** (e.g., `coders-hub-dspmu` under the owner's account or club GitHub org — do **not** create a public repo while internal review artifacts and pending content remain in progress).
2. **Verify before the first commit (when explicitly authorized):**
   - Run `git status` and confirm zero `.env*`, `.vercel/`, logs, `node_modules/`, `dist/`, or credentials are staged.
   - Optionally scrub local Windows path links in `docs/F3_PERFORMANCE_AUDIT.md` (lines 18–19) if you prefer zero local username mentions (`user`) in repo docs.
3. **Commit baseline to `main`:**
   - Tag or commit the approved Phase F4 state as the clean pre-preview baseline.
4. **Branch workflow for review & Phase G:**
   - Push `main` for stable baseline previews.
   - Create feature branches such as `preview/internal-review` or `phase-g/content-updates` and open Pull Requests against `main`.
   - Vercel automatically creates isolated **Preview Deployment URLs** per PR/branch without touching the primary production domain later.

---

## 4. Vercel Configuration Requirements (`vercel.json`)

The local `vercel.json` is configured with:

- **Schema:** `https://openapi.vercel.sh/vercel.json`
- **SPA Rewrite:**
  - `source`: `"/((?!assets/).*)"` → `destination`: `"/index.html"`
  - Rewrites all 8 client routes (`/`, `/about`, `/events`, `/projects`, `/team`, `/achievements`, `/gallery`, `/join`) and unknown client routes (rendering `NotFoundPage`) to `/index.html`.
  - Excludes `/assets/*` so missing static files (e.g., `/assets/does-not-exist.png`, stale hashed chunk URLs) return an honest HTTP `404` instead of HTML.
- **Caching Headers (ordered; later matching rules override earlier ones for the same key):**
  1. `/` and `/index.html` → `public, max-age=0, must-revalidate`
  2. `/assets/(.*)` → `public, max-age=3600, must-revalidate` (covers unhashed PNGs and shader masks so future image replacements propagate without 1-year stale caching)
  3. `/assets/(.*)\.(js|css)` → `public, max-age=31536000, immutable` (covers Vite content-hashed JS/CSS bundles emitted directly into `dist/assets/`)

> **Maintenance rule:** Never place **unhashed** `.js` or `.css` files inside `public/assets/`, because the immutable header rule assumes every `/assets/*.js` and `/assets/*.css` file is content-hashed by Vite.

---

## 5. Exact Vercel Import & Build Settings

| Setting | Value |
| --- | --- |
| **Framework Preset** | `Vite` |
| **Root Directory** | `.` (repository root) |
| **Node.js Version** | `22.x` or `24.x` LTS (local verified: `v24.20.0`, `npm 11.19.0`; Vite `8.4.4` requires Node `>=20.19` or `>=22.12`) |
| **Install Command** | `npm ci` (uses committed `package-lock.json`) |
| **Build Command** | `npm run build` (`tsc -b && vite build`) |
| **Output Directory** | `dist` |
| **Backend / Serverless Functions** | None required |
| **Environment Variables** | None required |

Optional hardening (not added in F4 to avoid unrequested `package.json` churn): set `"engines": { "node": ">=20.19.0" }` or pin `22.x`/`24.x` directly in the Vercel Project Settings dashboard (**Settings → General → Node.js Version**).

---

## 6. Preview Access & Reversible `noindex` Strategy

These settings live in the **Vercel Dashboard** and **cannot be verified locally**:

1. **Preview Access Control (recommended for internal club review):**
   - **Settings → Deployment Protection:** Enable **Vercel Authentication** or **Password Protection** (depending on plan tier) for Preview Deployments so only invited club leads / Tech Team reviewers can open the URL while pending placeholders remain.
   - If reviewers need frictionless link sharing without Vercel accounts, share the unguessable preview URL privately and keep `noindex` enforced below.
2. **Reversible Preview-Only `noindex` (Zero Permanent SEO Damage):**
   - Do **not** add `<meta name="robots" content="noindex">` to `index.html` or commit a `Disallow: /` `robots.txt` (easy to forget at official launch).
   - Vercel automatically sends `X-Robots-Tag: noindex` on non-production `*.vercel.app` preview deployments (verify via browser DevTools / `curl -I` after deploying!).
   - Keep `index.html` free of hardcoded `noindex` tags so **Phase H** can enable full production indexing cleanly on the verified official domain.

---

## 7. Post-Deployment Verification Checklist

Run these checks immediately against the deployed preview URL (replace `<PREVIEW_URL>`):

### A. HTTP Headers & Asset Integrity
- [ ] `GET <PREVIEW_URL>/` returns `200`, `Cache-Control: public, max-age=0, must-revalidate` (or Vercel equivalent revalidation), and `X-Robots-Tag: noindex` on preview deployments.
- [ ] `GET <PREVIEW_URL>/assets/index-<hash>.js` and `.css` return `200` with `Cache-Control: public, max-age=31536000, immutable`.
- [ ] `GET <PREVIEW_URL>/assets/coders-hub-logo.png` and `/assets/shield/developer-core-poster.png` return `200` with `Cache-Control: public, max-age=3600, must-revalidate` (NOT `immutable`).
- [ ] `GET <PREVIEW_URL>/assets/does-not-exist.png` returns HTTP **`404`** (NOT `200 index.html`).
- [ ] Confirm Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) load over HTTPS without mixed-content or CSP errors.

### B. Direct Route Refresh Tests (All 8 Routes + 404)
Open each URL directly in a fresh tab AND press hard refresh (`Ctrl+Shift+R`):
- [ ] `/` (Home + Developer Shield WebGL + Interactive Terminal)
- [ ] `/about`
- [ ] `/events` (Protocol SVG + filters)
- [ ] `/projects` (Stack SVG + filters)
- [ ] `/team` (Topology SVG + filters)
- [ ] `/achievements` (Titanium Trophy WebGL + filters + detail modal)
- [ ] `/gallery` (Filters + lightbox portal)
- [ ] `/join` (True 3D Digital Gateway WebGL + `ANNOUNCEMENT PENDING` honest state)
- [ ] `/nonexistent-route` (renders `NotFoundPage` inside `AppLayout`)

### C. Mobile & Physical-Device Testing Checklist (Especially HP ProBook 440 G8)
- [ ] Physical phone(s) (Android Chrome / iOS Safari): verify touch scroll, mobile drawer open/close/Escape/auto-close, hero CTA visibility, terminal placeholder (`Type a command…`), and zero horizontal overflow.
- [ ] **HP ProBook 440 G8 (integrated GPU, real hardware):** check perceived smoothness/thermals across `/`, `/achievements`, and `/join`, pause-motion toggle, reduced-motion mode, and WebGL fallback behavior.
- [ ] **Brave Desktop DevTools (`393 × 852` Device Toolbar without reload):** confirm the F3A `overflow-hidden` canvas containment fix eliminates horizontal clipping; if any pan persists, capture `window.innerWidth`, `window.visualViewport.width`, `window.visualViewport.scale`, and `document.documentElement.scrollWidth`.
- [ ] Confirm expected benign `THREE.Clock` deprecation warning only (dependency-owned by `@react-three/fiber@9.8.2` × `three@0.187.0`; zero application console errors).

---

## 8. Rollback Procedure

- **Instant Vercel Rollback:** In **Vercel Dashboard → Deployments**, open the previous known-good deployment, select the menu (`...`), and click **Instant Rollback** / **Promote to Production** (or re-point the review alias to the previous preview deployment URL).
- **Git Revert:** Revert the offending PR/commit on `main` (e.g., `git revert <sha>`) and push to trigger a clean rebuild from `package-lock.json`.

---

## 9. Future Phase G Content Update Workflow

1. Branch from `main` (e.g., `phase-g/verified-club-data`).
2. Update typed data modules under `src/data/` (`siteConfig.ts`, `team.ts`, `events.ts`, `projects.ts`, `achievements.ts`, `gallery.ts`) — never fabricate details.
3. Add verified photography into `public/assets/` (prefer WebP/AVIF if encoders are available, keeping exact casing for Linux builds).
4. Remember: unhashed images receive `max-age=3600, must-revalidate`, so replacing an image propagates safely; prefer new filenames when swapping high-visibility hero media for instant cache busting.
5. Run `npm run typecheck`, `npm run lint`, `npm run build`, and `node --test tests/*.test.ts`.
6. Open a PR → inspect Vercel Preview URL → merge to `main` after club lead sign-off.

---

## 10. Official Phase H Launch Considerations

Before public launch on the verified official DSPMU/club domain:
- Add verified domain canonical URL (`<link rel="canonical">`), Open Graph / Twitter metadata (referencing an approved social preview image), `public/robots.txt`, and `public/sitemap.xml`.
- Confirm **no** `X-Robots-Tag: noindex` header is served on the production domain.
- Run fresh Lighthouse / Web Vitals measurements on the real hosted production URL (none have been fabricated prior to deployment).
- Revisit dependency upgrades (`@react-three/fiber` migration off `THREE.Clock`), optional font self-hosting (`WOFF2`), and WebP/AVIF transcoding for the `13` active PNG assets (`3.22 MB`).
- Confirm all pending links (`siteConfig.officialEmail`, socials, registration URLs, `recruitmentStatus`) are verified or honestly withheld.
