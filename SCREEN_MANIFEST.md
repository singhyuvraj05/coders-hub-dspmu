# SCREEN_MANIFEST.md — Coder's Hub DSPMU

> **Stitch Project:** `Coder's Hub DSPMU — The Developer Collective` (`projects/6881669129117931821`)
> **Canvas Composition:** 13 total canvas instances (`1` Design System instance + `12` Screen instances). No duplicate or deleted screens exist.

---

## 1. Complete Canvas & Screen Inventory

### 1.1 Non-Page Canvas Instances & Project Metadata
| Canvas Node / Resource ID | Actual Stitch Title / Label | Type | Dimensions | Canvas Position | Role & Resource Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `node_8601047054156505079` (`assets/canvas_node_node_8601047054156505079`) | `Coder's Hub DSPMU — Design System` | `DESIGN_SYSTEM_INSTANCE` | `960 × 1440` | `x: -1060` | **Design System Source.** Full `designMd` + YAML/JSON tokens retrieved via `list_design_systems` and saved to [`docs/design-references/00-stitch-design-system.json`](docs/design-references/00-stitch-design-system.json). Not a website route. |
| `projects/6881669129117931821/files/18232036078307561490` | Project `thumbnailScreenshot` | `image/jpeg` | `512 × 512` | *(project metadata)* | Retrieved via `download_file` and saved to [`docs/design-references/00-project-thumbnail.jpg`](docs/design-references/00-project-thumbnail.jpg). **Flagged:** Appears to be a generic desk stock thumbnail auto-assigned by Stitch rather than an official club branding asset. |

### 1.2 Website Screens (12 Approved Artboards)

> **Resource Availability Note:** Every screen below returned a complete `htmlCode` resource (`mimeType: text/html`), all 12 of which were downloaded into [`docs/design-references/`](docs/design-references/). All 12 screens returned `screenshot: {}` (empty object) from both `list_screens` and `get_screen`, so individual Stitch-rendered PNG screenshots are **unavailable via MCP**.

| # | Screen ID | Actual Stitch Title | Device & Dimensions | Route | Role in Website | Reference HTML File |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `node_6999700915269175498` | `Frame-Breaker Hero — Coder's Hub DSPMU` | Desktop `1440 × 1024` | `/` | **Home Block 1 (Desktop Hero) + Shared Navbar** | [`01-home-hero-desktop.html`](docs/design-references/01-home-hero-desktop.html) |
| 2 | `node_7587778226557190776` | `Frame-Breaker Hero (Mobile) — Coder's Hub DSPMU` | Mobile `390 × 884` | `/` *(responsive)* | **Responsive Mobile Hero Reference + Mobile Drawer Navbar** | [`02-home-hero-mobile.html`](docs/design-references/02-home-hero-mobile.html) |
| 3 | `node_7901167067386938480` | `Homepage — Club & Activities` | Desktop `1440 × 2409` | `/` | **Home Block 2** (Intro, Stats Ledger, What We Do Bento, Featured Events) | [`03-home-club-and-activities.html`](docs/design-references/03-home-club-and-activities.html) |
| 4 | `node_9884244371542961942` | `Homepage — Engineering & Community` | Desktop `1440 × 2950` | `/` | **Home Block 3** (Featured Projects, Interactive Terminal, Team Preview, Achievements Ledger) | [`04-home-engineering-and-community.html`](docs/design-references/04-home-engineering-and-community.html) |
| 5 | `node_4891392200391324846` | `Homepage — Closing Experience` | Desktop `1440 × 1860` | `/` | **Home Block 4 + Shared Global Footer** (Gallery Preview, Closing CTA, Footer) | [`05-home-closing-experience.html`](docs/design-references/05-home-closing-experience.html) |
| 6 | `node_5646737731967980638` | `About Us — Coder's Hub DSPMU` | Desktop `1440 × 4849` | `/about` | Full `/about` page (Hero, Mission & Vision, Core Values + Community Graph, Club Journey Timeline) | [`06-about-us.html`](docs/design-references/06-about-us.html) |
| 7 | `node_6744499899136026949` | `Events — Coder's Hub DSPMU` | Desktop `1440 × 5361` | `/events` | Full `/events` page (Event Protocol Hero, Featured Spotlight + Countdown + Empty State, Filterable Event Grid, Archive) | [`07-events.html`](docs/design-references/07-events.html) |
| 8 | `node_4891700850164620659` | `Projects — Coder's Hub DSPMU` | Desktop `1440 × 4551` | `/projects` | Full `/projects` page (Innovation Lab Hero + Exploded Architecture SVG, Flagship Case Study, Filterable Explorer, Stack Topology) | [`08-projects.html`](docs/design-references/08-projects.html) |
| 9 | `node_4417139346944187485` | `Our Team — Coder's Hub DSPMU` | Desktop `1440 × 5139` | `/team` | Full `/team` page (Human Architecture Hero, Faculty Coordinators, Student Leadership, Filterable 8-Member Roster, Collaboration Topology) | [`09-our-team.html`](docs/design-references/09-our-team.html) |
| 10 | `node_14697835375065770647` | `Achievements — Coder's Hub DSPMU` | Desktop `1440 × 5149` | `/achievements` | Full `/achievements` page (Legacy Archive Hero + 3D Trophy, Hall of Fame, Filterable Archive + Modal, Legacy Timeline) | [`10-achievements.html`](docs/design-references/10-achievements.html) |
| 11 | `node_2014100998177687645` | `Gallery — Coder's Hub DSPMU` | Desktop `1440 × 4777` | `/gallery` | Full `/gallery` page (Floating Spatial Hero, Filterable Masonry Grid + Lightbox, Curated Collections, CTA) | [`11-gallery.html`](docs/design-references/11-gallery.html) |
| 12 | `node_8336123824488053632` | `Join Us — Coder's Hub DSPMU` | Desktop `1440 × 4981` | `/join` | Full `/join` page (Developer Gateway Hero + 3D Gateway, Why Join Matrix, 4-Step Onboarding, Channels + Recruitment Status Switcher, FAQ Accordion, Final CTA) | [`12-join-us.html`](docs/design-references/12-join-us.html) |

---

## 2. Continuous Homepage Composition (`/` Route)

On the Stitch canvas, the homepage is laid out vertically down column `x: 640` across four separate artboards (`y: 0`, `y: 1080`, `y: 5561`, `y: 8711`). In the production frontend, `/` **must render as a single seamless continuous vertical scroll** sharing one global `<Navbar />` at the top, one continuous `.technical-blueprint-grid` backdrop across lower sections, and one global `<Footer />` at the bottom.

| Order | Source Screen | Canvas Y | Composed Sections on `/` | Integration Notes |
| :---: | :--- | :---: | :--- | :--- |
| **1** | `node_6999700915269175498` (Desktop) & `node_7587778226557190776` (Mobile) | `0` | **Global Navbar** + **Section 0: Frame-Breaker Hero** + **Hero Institutional Rail** | Render responsive hero (`1440px` 12-col split on desktop, `390px` stacked shield-first layout on mobile). Convert the hero's bottom `<footer>` rail (`Dr. Shyama Prasad Mukherjee University, Ranchi. \| 23.38° N · 85.32° E \| EST. DSPMU`) into a semantic hero sub-bar rather than a document `<footer>`. |
| **2** | `node_7901167067386938480` | `1080` | **Section 1:** Club Introduction (`COLLECTIVE // INTRODUCTION`)<br>**Section 2:** Statistics Ledger (`4-col` metrics)<br>**Section 3:** What We Do (`12-col` asymmetric Bento)<br>**Section 4:** Featured Events (`7/5` showcase + ledger) | Strip wrapper `min-h-screen` and deduplicate `<header>`. Align section eyebrow numbering (`01`–`03`) and normalize vertical gap (`gap-20` / `py-20`) with Block 3. |
| **3** | `node_9884244371542961942` | `5561` | **Section 5 (`04`):** Featured Student Projects (`7/5` flagship + `7/5` supporting)<br>**Section 6 (`05`):** Interactive Developer Terminal (`codershub@dspmu`)<br>**Section 7 (`06`):** Community & Team Preview (`4-col` roster)<br>**Section 8 (`07`):** Achievements Ledger (`3-row` milestones) | Strip wrapper `min-h-screen`. Avoid double vertical padding between Block 2's bottom (`pb-gutter-lg` + `py-section`) and Block 3's top (`py-section`). |
| **4** | `node_4891392200391324846` | `8711` | **Section 9 (`08`):** Gallery Preview (`7/5` editorial photos)<br>**Section 10 (`09`):** Membership & Community Closing CTA (`Ready to build with us?` + wireframe shield)<br>**Global Footer** | Houses the **only** global `<footer>` on `/`. Wire `Back to Top` (`#top`) to smooth scroll to top of page. |

---

## 3. Shared Layout Components

### 3.1 Global Navigation Bar (`<Navbar />`)
Appears identically across `01` (Desktop), `02` (Mobile reference), and all 7 inner pages (`06`–`12`), with active route styling applied dynamically:
- **Brand Lockup (`/`)**: Official Shield Logo + `CODER'S HUB` + `DSPMU // RANCHI` (shortened to `DSPMU` on mobile).
- **Primary Links (7 items):**
  - `Home` -> `/`
  - `About` -> `/about`
  - `Events` -> `/events`
  - `Projects` -> `/projects`
  - `Team` -> `/team`
  - `Achievements` -> `/achievements`
  - `Gallery` -> `/gallery`
- **Primary CTA:** `Join Us ↗` -> `/join` (switches arrow icon to `↓` pointing to `#onboarding` when currently on `/join`).
- **Mobile Adaptation (`02-home-hero-mobile.html`):** Collapses the 7 center links into a toggleable drawer (`#mobile-nav-drawer`, `aria-expanded`, `menu`/`close` icon toggle) while keeping the logo lockup + compact `Join Us` CTA visible in the `64px` top bar.

### 3.2 Global Footer (`<Footer />`)
Appears identically at the bottom of `05` (Home Closing) and all 7 inner pages (`06`–`12`):
- **Brand Column (5 cols):** Logo + `Coder's Hub DSPMU` + `THE DEVELOPER COLLECTIVE` + club description + `Dr. Shyama Prasad Mukherjee University, Ranchi.`
- **Explore Column (2 cols):** `Home` (`/`), `About Us` (`/about`), `Events` (`/events`), `Projects` (`/projects`).
- **Community Column (2 cols):** `Our Team` (`/team`), `Achievements` (`/achievements`), `Gallery` (`/gallery`), `Join Us` (`/join`, highlighted in `text-primary`).
- **Connect Column (3 cols):** `Instagram ↗`, `LinkedIn ↗`, `OFFICIAL EMAIL` (`mailto:` placeholder).
- **Watermark & Legal Strip:** Centered `CODER'S HUB DSPMU` watermark (`opacity-15`) + copyright (`© 2026 Coder's Hub DSPMU. All rights reserved.`), attribution (`Built by the Coder's Hub Technical Team.`), and `Back to Top ↑`.

---

## 4. Route-to-Link Mapping & Flagged Gaps

| Route | Screen Source | Key Interactive Features in Stitch HTML | Flagged Gaps / Incomplete Coverage |
| :--- | :--- | :--- | :--- |
| `/` | `01` + `02` + `03` + `04` + `05` | Mobile nav drawer (`02`), interactive simulated terminal (`04`) | No mobile artboards for `03`, `04`, `05`; desktop shield missing `mix-blend-lighten`; eyebrow numbering jumps to `04` in `04`. |
| `/about` | `06-about-us.html` | Static architectural layout + inline SVG community graph | No mobile artboard; `<h1>` uses `display-lg` (`76px`) instead of `display-xl` (`96px`). |
| `/events` | `07-events.html` | Category + Status dual filter bar (`cat-btn`, `status-btn`), countdown UI, empty-state banner | No mobile artboard; countdown displays `--`; no zero-results message when filters match 0 cards. |
| `/projects` | `08-projects.html` | Category filter bar (`proj-cat-btn`), exploded stack & ecosystem SVGs | No mobile artboard; `Mobile Applications` and `Other` filter buttons have 0 matching sample cards. |
| `/team` | `09-our-team.html` | Team category filter bar (`team-filter-btn`), collaboration topology SVG | No mobile artboard; all 13 portrait slots (`2` faculty + `3` leadership + `8` roster) are placeholders. |
| `/achievements` | `10-achievements.html` | Category filter bar (`ach-btn`) + detail modal (`#achievement-modal`) | No mobile artboard; modal lacks `Escape` key, backdrop click, and focus trapping. |
| `/gallery` | `11-gallery.html` | Category filter bar (`photo-cat-btn`), dynamic frame counter (`#photo-count`), fullscreen lightbox (`#gallery-lightbox`) | No mobile artboard; lightbox cycles through hidden filtered-out photos and lacks keyboard/Escape support. |
| `/join` | `12-join-us.html` | Recruitment status tab switcher (`open`/`closed`/`upcoming`), accessible FAQ accordion | No mobile artboard; `<h1>` and `<h2>` use smaller scale (`76px`/`44px`) than other pages; hero eyebrow uses bordered pill-like box. |
