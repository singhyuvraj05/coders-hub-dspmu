# Coder's Hub DSPMU — The Developer Collective

Official frontend web application for **Coder's Hub DSPMU**, the student coding club of **Dr. Shyama Prasad Mukherjee University, Ranchi, India**.

## Tech Stack
- **Framework:** React 19 + TypeScript (strict)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing:** React Router (`react-router-dom`)
- **Icons:** Lucide React (`lucide-react`)

## Project Commands

```bash
npm install          # Install dependencies from package-lock.json
npm run dev          # Start local development server
npm run typecheck    # Run project-wide TypeScript check (tsc -b)
npm run lint         # Run ESLint across the repository
npm run build        # Build production bundle into dist/
npm run preview      # Preview production build locally
```

## Documentation & Design References
- [`DESIGN.md`](DESIGN.md) — Extracted and reconciled visual design system.
- [`SCREEN_MANIFEST.md`](SCREEN_MANIFEST.md) — Stitch screen-to-route inventory.
- [`ASSET_INVENTORY.md`](ASSET_INVENTORY.md) — Asset and pending club content inventory.
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — Frontend architecture and technical decisions.
- [`AGENTS.md`](AGENTS.md) — Persistent engineering governance rules.
- [`docs/design-references/`](docs/design-references/README.md) — Approved Stitch reference artboards (excluded from production builds).

## Content Maintenance
Club data is separated from UI components inside `src/data/` and typed in `src/types/`. Update `src/data/siteConfig.ts` and domain data files when official club information, social handles, or media become available.
