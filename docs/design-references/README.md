# Stitch Design References — Extraction Log

- **Stitch Project:** `Coder's Hub DSPMU — The Developer Collective` (`projects/6881669129117931821`)
- **Retrieval Method:** Read-only `StitchMCP` (`list_design_systems`, `list_screens`, `get_screen`, `download_file`).
- **Sanitization:** No authentication headers, API keys, or temporary signed URLs are stored in this directory.

## Retrieved Artifacts

### Design System & Project Metadata
- [`00-stitch-design-system.json`](00-stitch-design-system.json) — Complete Stitch Design System (`assets/canvas_node_node_8601047054156505079`) containing `designMd` and structured color, typography, spacing, radius, and surface tokens.
- [`00-project-thumbnail.jpg`](00-project-thumbnail.jpg) — Project-level `thumbnailScreenshot` (`projects/6881669129117931821/files/18232036078307561490`, `512×512` JPEG). Note: generic desk thumbnail from project metadata, not a page screenshot.

### Exported Screen HTML References (12 / 12 Screens)
1. [`01-home-hero-desktop.html`](01-home-hero-desktop.html) — `node_6999700915269175498` (`1440×1024`)
2. [`02-home-hero-mobile.html`](02-home-hero-mobile.html) — `node_7587778226557190776` (`390×884`)
3. [`03-home-club-and-activities.html`](03-home-club-and-activities.html) — `node_7901167067386938480` (`1440×2409`)
4. [`04-home-engineering-and-community.html`](04-home-engineering-and-community.html) — `node_9884244371542961942` (`1440×2950`)
5. [`05-home-closing-experience.html`](05-home-closing-experience.html) — `node_4891392200391324846` (`1440×1860`)
6. [`06-about-us.html`](06-about-us.html) — `node_5646737731967980638` (`1440×4849`)
7. [`07-events.html`](07-events.html) — `node_6744499899136026949` (`1440×5361`)
8. [`08-projects.html`](08-projects.html) — `node_4891700850164620659` (`1440×4551`)
9. [`09-our-team.html`](09-our-team.html) — `node_4417139346944187485` (`1440×5139`)
10. [`10-achievements.html`](10-achievements.html) — `node_14697835375065770647` (`1440×5149`)
11. [`11-gallery.html`](11-gallery.html) — `node_2014100998177687645` (`1440×4777`)
12. [`12-join-us.html`](12-join-us.html) — `node_8336123824488053632` (`1440×4981`)

### Embedded Visual Assets Extracted from HTML (`assets/`)
- [`assets/coder-s-hub-shield-logo-ee50eb.png`](assets/coder-s-hub-shield-logo-ee50eb.png) (`1203×1308` PNG)
- [`assets/shield_framebreaker.jpg`](assets/shield_framebreaker.jpg) (`1200×896` JPEG)
- [`assets/trophy_legacy.jpg`](assets/trophy_legacy.jpg) (`1024×1024` JPEG)
- [`assets/gateway_collective.jpg`](assets/gateway_collective.jpg) (`1200×896` JPEG)

## Missing / Inaccessible Visual Resources
- **Individual Screen Screenshots (`screenshot: {}`):** All 12 screen objects returned by `list_screens` and `get_screen` (`node_6999700915269175498`, `node_7587778226557190776`, `node_7901167067386938480`, `node_9884244371542961942`, `node_4891392200391324846`, `node_5646737731967980638`, `node_6744499899136026949`, `node_4891700850164620659`, `node_4417139346944187485`, `node_14697835375065770647`, `node_2014100998177687645`, `node_8336123824488053632`) contain an empty `screenshot: {}` object with no `name` or `downloadUrl`. Consequently, PNG/JPEG screen renders could not be downloaded from StitchMCP; the exported HTML documents above serve as the primary visual and structural reference.
- **Design System Canvas Screenshot:** `node_8601047054156505079` is a `DESIGN_SYSTEM_INSTANCE` (`sourceAsset: assets/canvas_node_node_8601047054156505079`), not a screen resource, and exposes JSON/Markdown tokens via `list_design_systems` rather than a rendered image file.
