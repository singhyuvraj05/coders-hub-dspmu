# ASSET_INVENTORY.md — Coder's Hub DSPMU

> **Purpose:** Complete audit of existing Stitch visual assets, decorative/spatial concepts requiring code implementation, and placeholder slots awaiting official Coder's Hub DSPMU club content.

---

## 1. Existing Assets Retrieved from Stitch

All embedded raster assets inside the 12 Stitch HTML files have been extracted and verified in [`docs/design-references/assets/`](docs/design-references/assets/).

| Asset Name | File Path | Format & Dimensions | File Size | SHA-256 Prefix | Stitch Source Ref | Where Used | Notes |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **Official Coder's Hub Shield Logo** | [`coder-s-hub-shield-logo-ee50eb.png`](docs/design-references/assets/coder-s-hub-shield-logo-ee50eb.png) | PNG `1203 × 1308` | `715,803 B` | `ee50eb916edc` | `../../uploads/coder-s-hub-shield-logo-ee50eb.png` | All headers (`01`, `02`, `06`–`12`) & all footers (`05`–`12`) | White condensed wordmark (`CODER'S` / `HUB` / `DSPMU`) inside an interrupted shield outline on a **solid `#000000` background** (not transparent). |
| **Developer Core 3D Metallic Shield** | [`shield_framebreaker.jpg`](docs/design-references/assets/shield_framebreaker.jpg) | JPEG `1200 × 896` | `463,717 B` | `4bb074ce43f5` | `../../images/shield_framebreaker.jpg` | `01-home-hero-desktop.html`, `02-home-hero-mobile.html` | 3D brushed dark titanium shield (`CODER'S HUB DSPMU`) with `#00E599` left/crown emissive edge, `#22D3EE` right/lower rim light, dual orbital rings, and particles on `#050807`/`#000000`. |
| **Achievements 3D Titanium Trophy** | [`trophy_legacy.jpg`](docs/design-references/assets/trophy_legacy.jpg) | JPEG `1024 × 1024` | `486,034 B` | `009c56c8cb35` | `../../images/trophy_legacy.jpg` | `10-achievements.html` | Sculptural 3D brushed titanium faceted monolith trophy on beveled base with emerald emissive seams, cyan top rim, dual orbital rings, and particles. |
| **Join Us 3D Digital Gateway** | [`gateway_collective.jpg`](docs/design-references/assets/gateway_collective.jpg) | JPEG `1200 × 896` | `580,821 B` | `e7543ac09dab` | `../../images/gateway_collective.jpg` | `12-join-us.html` | Nested 3D shield-shaped titanium portal with receding `#00E599` emissive inner frames, `#22D3EE` outer rim, and orbital rings/particles. |
| **Project Thumbnail (Unrelated)** | [`00-project-thumbnail.jpg`](docs/design-references/00-project-thumbnail.jpg) | JPEG `512 × 512` | `200,357 B` | *(project-level)* | `files/18232036078307561490` | Project metadata only | Default Stitch desk/keyboard photo. **Do not use in production website.** |

---

## 2. Asset-by-Asset Inventory & Implementation Strategy

### 2.1 Official Coder's Hub Logo
- **Status:** **[Available in Stitch]** (`coder-s-hub-shield-logo-ee50eb.png`, `1203×1308`).
- **Implementation Strategy:** Because the source PNG has a `#000000` background and is `715 KB`, author an **optimized transparent SVG** matching the exact silhouette and proportions of `coder-s-hub-shield-logo-ee50eb.png` for navbar, footer, and favicon/manifest icons, keeping the PNG as high-res fallback/reference.

### 2.2 Developer Core Metallic Shield (`/` Hero)
- **Status:** **[Available in Stitch as High-Res Static Render]** (`shield_framebreaker.jpg`, `1200×896`) + **[Interactive 3D Upgrade Candidate]**.
- **Recommended Rendering:**
  - **Primary (Desktop):** Interactive real-time **WebGL (Three.js / React Three Fiber)** 3D metallic shield with pointer-responsive tilt and `12000ms` orbital drift (note `CORE // R3F-STAGE` annotation in `01-home-hero-desktop.html`), OR high-res `shield_framebreaker.jpg` (converted to WebP/AVIF) with CSS pointer-reactive 3D parallax + animated orbital SVG rings.
  - **Fallback (Mobile / Reduced Motion / WebGL Disabled):** Optimized `shield_framebreaker.webp` with radial `.shield-core-blend` mask and `mix-blend-lighten`.

### 2.3 Hero Background & Spatial Lighting
- **Status:** **[Decorative Spatial Concept — Code Implementation]**.
- **Observed Stitch Implementation:**
  - `.spatial-grid-floor` / `.spatial-grid-floor-mobile`: CSS `56px` (desktop) / `40px` (mobile) emerald line grid transformed with `perspective(720px) rotateX(68deg)` and elliptical radial mask.
  - `.technical-blueprint-grid`: CSS `64px` flat `rgba(0,229,153,0.045)` micro-grid.
  - `.core-ambient-rim` & page atmosphere classes: Pure CSS multi-stop `radial-gradient` washes.
- **Recommended Rendering:** Pure CSS + GPU-composited transforms (no WebGL overhead needed for background grids).

### 2.4 About Us Community Network (`/about`)
- **Status:** **[Decorative SVG Concept in Stitch]** (`06-about-us.html`, lines 193–206 & 409–440).
- **Observed Assets:**
  1. Hero backdrop wireframe shield lattice with angled orbital ellipses (`svg viewBox="0 0 460 500"`).
  2. Section 3 `COMMUNITY GRAPH // TOPOLOGY` (`svg viewBox="0 0 560 280"`): Central `CODER'S HUB` node connected to `STUDENTS`, `IDEAS`, `SKILLS`, and `PROJECTS`.
- **Recommended Rendering:** Interactive SVG + lightweight CSS/Framer Motion pulse along edges and node hover highlighting.

### 2.5 Events Spatial Visualization (`/events`)
- **Status:** **[Decorative SVG Concept in Stitch]** (`07-events.html`, lines 242–277).
- **Observed Asset:** `svg viewBox="0 0 480 440"` showing tilted emerald/cyan orbital rings around `PROTOCOL (DSPMU // LIVE)` connected to `IDEATE`, `SPRINT`, `CODEJAM`, and `SHIP`.
- **Recommended Rendering:** Interactive SVG with slow `orbital-drift` CSS/SVG ring animation and interactive node focus/hover tooltips.

### 2.6 Projects Exploded Architecture Visualization (`/projects`)
- **Status:** **[Decorative SVG Concept in Stitch]** (`08-projects.html`, lines 241–273 & 581–626).
- **Observed Assets:**
  1. Hero exploded-view 3-layer isometric stack (`01 // INTERFACE LAYER`, `02 // SERVICE & LOGIC LAYER`, `03 // DATA & INFRASTRUCTURE`) with vertical dashed axis connectors and corner nodes.
  2. Section 4 `THE ENGINEERING STACK` (`svg viewBox="0 0 1120 340"`): `ENGINEERING CORE STACK` hub wired to `LANGUAGES`, `DATABASES`, `FRAMEWORKS`, `DEV TOOLS`, `[AI & ML PIPELINES]`, and `[MOBILE & CLOUD]`.
- **Recommended Rendering:** Interactive layered SVG (or lightweight CSS 3D isometric layers) where hovering separates/highlights layers and nodes.

### 2.7 Team Network Visualization (`/team`)
- **Status:** **[Decorative SVG Concept in Stitch]** (`09-our-team.html`, lines 241–280 & 639–677).
- **Observed Assets:**
  1. Hero pentagon mesh (`svg viewBox="0 0 480 440"`): `PEOPLE COLLECTIVE` hub connected to `MENTORS`, `BUILDERS`, `LEADS`, `EVENTS`, `DESIGN`.
  2. Section 4 `COLLABORATIVE TOPOLOGY` (`svg viewBox="0 0 1120 340"`): `CODER'S HUB ONE MISSION` hub connected to `FACULTY GUIDANCE`, `STUDENT LEADERSHIP`, `TECHNICAL TEAM`, `EVENT MANAGEMENT`, `OTHER CLUB TEAMS`.
- **Recommended Rendering:** Interactive SVG coupled with team filter state (hovering/selecting a team node can highlight/filter the corresponding roster group).

### 2.8 Achievements Trophy (`/achievements`)
- **Status:** **[Available in Stitch as High-Res Static Render]** (`trophy_legacy.jpg`, `1024×1024`) + **[Interactive 3D / Parallax Candidate]**.
- **Recommended Rendering:** Optimized WebP/AVIF render with `.trophy-core-blend` + `mix-blend-lighten` and pointer-reactive tilt/parallax (or lightweight Three.js faceted prism equivalent with raster fallback).

### 2.9 Gallery Floating Photograph Composition (`/gallery`)
- **Status:** **[Decorative Spatial Layout in Stitch]** (`11-gallery.html`, lines 206–241) + **[Awaiting Real Club Photos]**.
- **Observed Structure:** 4 floating corner frames (`FRAME // 01` `16:10`, `FRAME // 02` `4:3`, `FRAME // 03` `4:3`, `FRAME // 04` `16:10`) + 4 micro-particles surrounding the centered hero copy.
- **Recommended Rendering:** CSS 3D depth parallax (subtle scroll/mouse offset per frame) populated with real optimized club photographs once supplied.

### 2.10 Join Us Digital Gateway (`/join`)
- **Status:** **[Available in Stitch as High-Res Static Render]** (`gateway_collective.jpg`, `1200×896`) + **[SVG Reticle Overlay]**.
- **Observed Structure:** `gateway_collective.jpg` (`mix-blend-lighten` + `.gateway-mask`) layered inside an SVG reticle (`viewBox="0 0 560 440"` with dashed orbital ellipses and corner brackets).
- **Recommended Rendering:** Keep the dual-layer composition (animated SVG orbital reticle + optimized WebP gateway render with subtle depth/glow pulse), plus the Closing CTA wireframe shield (`05`, `12`) as crisp SVG.

### 2.11 Icons & Fonts
- **Fonts:** `Space Grotesk` (`600`, `700`), `Inter` (`400`, `500`, `600`, `700`), `JetBrains Mono` (`400`, `500`, `600`) — load via `@fontsource` self-hosted packages or Google Fonts `<link>` with `font-display: swap`.
- **Icons:** `Material Symbols Outlined` (`41` distinct glyphs observed across the 12 screens: `architecture`, `arrow_downward`, `arrow_forward`, `arrow_outward`, `arrow_upward`, `bolt`, `calendar_today`, `chevron_left`, `chevron_right`, `close`, `code`, `deployed_code`, `diversity_3`, `east`, `emoji_events`, `event`, `event_busy`, `expand_more`, `explore`, `group`, `groups`, `history_edu`, `how_to_reg`, `hub`, `image`, `layers`, `location_on`, `mail`, `menu`, `military_tech`, `north_east`, `open_in_new`, `person`, `photo_camera`, `photo_library`, `radar`, `screenshot_monitor`, `terminal`, `verified`, `web_asset`, `workspace_premium`). Recommend bundling tree-shaken SVG icons (e.g., `lucide-react` or exported Material Symbols SVGs) to avoid flash of unstyled ligature text and large icon font downloads.

---

## 4. Phase F3B Runtime Asset Archival Note
In **Phase F3B** (`2026-12-24`), three superseded Phase A static JPEG renders (`1,530,572 B` total) were confirmed unused by production pages and relocated with verified SHA-256 checksums from `public/assets/` to `assets-src/legacy-stitch/` (excluded from `dist/`):
- `assets-src/legacy-stitch/gateway_collective.jpg` (`580,821 B`, SHA-256 `E7543AC09DAB`) — superseded by `/assets/gateway/gateway-poster.png` and active `GatewayMonument.tsx` textures; isolated prototype reference updated.
- `assets-src/legacy-stitch/trophy_legacy.jpg` (`486,034 B`, SHA-256 `009C56C8CB35`) — superseded by `/assets/trophy/trophy-sculpture.png` and `trophy/masks-*.png`; isolated prototype reference updated.
- `assets-src/legacy-stitch/shield-framebreaker.jpg` (`463,717 B`, SHA-256 `4BB074CE43F5`) — superseded by `/assets/shield/developer-core-poster.png` (live WebGL Shield capture).

All active runtime PNGs, including `masks-efg.png` and `trophy/masks-*.png`, remain intact in `public/assets/`.

---

## 3. Placeholders Awaiting Official Club Content **[Missing Real Content]**

Every placeholder below appears explicitly as a slot (`[...]`, `—`, or `PLACEHOLDER`) in the approved Stitch artboards and **must be populated with verified club data** before launch (never fabricated):

| Category | Observed Placeholders in Stitch | Required Real Club Assets / Data |
| :--- | :--- | :--- |
| **Statistics Ledger (`/`)** | `ACTIVE MEMBERS: —`, `EVENTS HOSTED: —`, `SHIPPED PROJECTS: —`, `ESTABLISHED: —` | Verified club stats & founding year at DSPMU |
| **Event Photographs (`/`, `/events`)** | `16:9` Featured Event Photo, `16:10` Flagship Spotlight Banner, 4 Event Grid photos (`16:9`), 2 Past Archive photos (`16:9`, `4:3`) | High-res event photography + event titles, dates, times, campus venues, categories, statuses, registration URLs |
| **Student Project Previews (`/`, `/projects`)** | Flagship `16:9` / `16:10` UI screenshot, 2 Home supporting screenshots, 4 Projects explorer screenshots | Live app screenshots / system diagrams + project names, problem/solution copy, tech stacks, contributors, GitHub URLs, live demo URLs |
| **Team & Faculty Portraits (`/`, `/team`)** | 4 Home Team Preview portraits (`4:5`), 2 Faculty Coordinator portraits (`4:5`), 3 Student Leadership portraits (`4:5`), 8 Team Roster portraits (`4:5`) | Official portrait photos + verified names, designations, departments, teams, LinkedIn/GitHub URLs |
| **Achievements & Certificates (`/`, `/achievements`)** | Hall of Fame photo (`16:10`), 2 Supporting award photos (`16:9`), 2 Archive card images (`16:9`), 2 Horizontal row thumbnails (`16:9`), 2 Legacy Timeline photos (`16:9`) | Award/team photos, certificate scans, competition names, ranks, dates, student/team credits |
| **Gallery Photographs (`/`, `/gallery`)** | 3 Home Gallery Preview frames (`16:10`, stacked), 4 Hero floating frames, 8 Explorer masonry photos (`16:10`, portrait, `4:3`, `21:9`), 3 Collection covers + 6 album previews | Curated event & campus photography albums with captions, categories, and dates |
| **About Us Media & Copy (`/about`)** | `4:3` Hero Club Community photo, 2 Community photos (`16:10`), 3 Milestone event photos (`16:9`), Club intro, Mission, Vision, and Timeline milestones | Official club group photograph, milestone photos, approved Mission/Vision statements, founding history |
| **Join Us & Contact (`/join`, Global Footer)** | Official club email (`[codershub@dspmu.placeholder]`), Instagram handle/URL, LinkedIn page/URL, Registration portal URL, Recruitment cycle status (`open`/`closed`/`upcoming`), FAQ answers | Verified official email, social links, Google Form / registration portal link, current recruitment status, approved FAQ copy |
