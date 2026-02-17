# ABYSS — Global Shipwreck & Maritime Intelligence Platform

## What is this?
A portfolio-grade, cinematic HUD web application that maps 250,000+ known shipwrecks worldwide. Combines historical data, environmental hazard tracking, economic cargo valuation, territorial law (EEZ), and live AIS vessel traffic into a sci-fi command center interface.

## Architecture
- **Frontend**: Next.js 16 (App Router, Turbopack) + React 19 + TypeScript 5 + Tailwind CSS 4
- **Map Engine**: Mapbox GL JS 3 + Deck.gl 9 (WebGL overlay for 250k+ points)
- **State**: Zustand 5 (global) + TanStack Query 5 (server state/cache)
- **Animations**: Framer Motion 12 + CSS animations + Web Audio API (sound effects)
- **Database**: PostgreSQL 16 + PostGIS 3.4 (spatial queries) via Prisma 7 ORM
- **Cache**: Redis (Upstash in prod, Docker locally)
- **Data Pipeline**: Python (GDAL, geopandas, pandas) for shapefile processing
- **Deploy**: Vercel + Supabase/Neon (prod DB)
- **Package Manager**: pnpm

## Design Philosophy
- **NO SIDEBARS** — Everything is a floating holographic widget on a full-viewport dark background
- Glass-morphism panels with corner accents, scan-line overlays, staggered entrance animations
- Web Audio API sound effects on every interaction (click, hover, alert)
- Monospace-first typography (Courier New / Fira Code)
- Primary accent: cyan `#00e5ff` — everything glows this color
- Background: `#020a0e` (deep void black)

## Key Commands
```bash
pnpm dev              # Start dev server (turbopack)
pnpm build            # Production build
pnpm type-check       # TypeScript check
pnpm lint             # ESLint
pnpm db:migrate       # Prisma migrations
pnpm db:seed          # Seed database
docker compose up -d  # Start local PostgreSQL + Redis
```

## Project Structure
```
src/
├── app/
│   ├── api/            # API routes (wrecks, search, stats, ais/stream, layers)
│   ├── globals.css     # Full design token system
│   ├── layout.tsx      # Root layout with QueryProvider + CRT overlay
│   └── page.tsx        # Main dashboard page with BootSequence wrapper
├── components/
│   ├── boot/           # BootSequence (cinematic terminal initialization)
│   ├── globe/          # CSS/SVG globe (MVP centerpiece, responds to SCAN)
│   ├── layout/         # Header, Footer, HUDLayout (3-column grid)
│   ├── map/            # MapCanvas, DeckOverlay (Phase 5 stubs)
│   ├── providers/      # QueryProvider (TanStack Query)
│   ├── sections/       # LeftColumn, CenterColumn, RightColumn, TimelineBar
│   ├── ui/             # GlowButton, SearchOverlay, WreckDetailPanel
│   └── widgets/        # Widget, AnimCounter, Sparkline, BarChart, RingGauge,
│                       # SonarPing, DepthProfile, LiveFeed, WreckTypeCard
├── hooks/              # useAudio, useAnimatedValue, useStaggeredEntrance,
│                       # useStats, useWrecks, useAIS, useSearch, useFilters,
│                       # useTimeline, useMapInteraction
├── lib/
│   ├── constants.ts    # ZOOM thresholds, ERAS, WRECK_TYPES, DEPTH_ZONES, WIDGET_DELAYS
│   ├── db/             # Prisma client (v7 adapter-pg), spatial queries, Redis cache
│   ├── map/            # Mapbox style, layers, animations, clustering configs
│   └── utils/          # format, geo, colors
├── stores/             # Zustand: mapStore, filterStore, uiStore, audioStore, layerStore
└── types/              # wreck.ts, map.ts, api.ts, ais.ts
prisma/
├── schema.prisma       # Wreck, WreckStory, WreckEez models (PostGIS)
├── generated/prisma/   # Generated Prisma client (gitignored)
└── prisma.config.ts    # Prisma 7 config (at project root)
```

## Data Sources
- **NOAA Wrecks & Obstructions** (~20k US wrecks) — public domain
- **EMODnet Human Activities** (~67k European/global wrecks) — free WFS
- **Global Maritime Wrecks Database** (~250k worldwide) — NASA CMR
- **Marine Regions (VLIZ)** — EEZ boundaries
- **aisstream.io** — live AIS vessel tracking (free WebSocket)
- **Mapbox Bathymetry v2** — ocean floor terrain

## Build Phases
1. **Phase 0**: Project setup, deps, folder structure, design tokens ✅
2. **Phase 1**: Data pipeline (Python download/normalize/deduplicate/load scripts)
3. **Phase 2**: Globe + HUD layout + sound engine + widget wrapper ✅
4. **Phase 3**: Backend API routes (PostGIS spatial queries, Redis caching, SSE) ✅ (mock data)
5. **Phase 4**: All animated widget components wired to API data ✅ (stats API wired)
6. **Phase 5**: Mapbox GL JS map view + Deck.gl layers + AIS overlay
7. **Phase 6**: Polish (boot sequence ✅, deep dive animation, storytelling mode, deploy)

## Current State
- Dashboard renders with cinematic boot sequence, staggered widget animations, working sound engine
- All widgets display data from /api/stats endpoint (TanStack Query)
- Live AIS SSE feed connected to LiveFeed widget
- Search overlay with keyboard shortcut (/) and wreck search
- WreckDetailPanel slides in on wreck selection
- Globe responds visually to SCAN button (enhanced glow + faster sweep)
- Footer shows live session timer
- TypeScript compiles clean (`pnpm type-check`)

## Environment Variables
Copy `.env.example` to `.env.local` and fill in:
- `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` — from mapbox.com
- `DATABASE_URL` — PostgreSQL connection string
- `AISSTREAM_API_KEY` — from aisstream.io
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — from upstash.com

## Full Spec
See `ABYSS_PROJECT_PLAN.md.pdf` in project root for the complete 39-page specification.
