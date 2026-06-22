# ForgeMind AI — Industrial Knowledge Intelligence

A unified operations brain that transforms scattered industrial documents (PDFs, SOPs, P&IDs, OEM manuals, inspection reports, work orders) into **explainable, queryable intelligence** via a multi-agent AI pipeline.

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Language | TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) + CSS custom properties |
| Animations | [Framer Motion](https://motion.dev) |
| Graphs | [xyflow (React Flow)](https://www.xyflow.com) |
| Charts | [Recharts](https://recharts.org) |
| Icons | [Lucide React](https://lucide.dev) |
| UI Primitives | [Radix UI](https://radix-ui.com) |
| State | Zustand |
| Forms | react-hook-form + zod |

## Features

### Landing Page
- Particle canvas background with connection lines
- Aurora-orb atmospheric glow effects
- Animated gradient text with color-shifting
- Search bar with rotating placeholder questions
- Counter-up metrics stats
- 9-step architecture pipeline with numbered progress
- 6-pillar bento-grid capabilities showcase
- Animated agent orb visualization (6 specialist agents)
- Demo carousel with reactive color transitions

### Dashboard (`/dashboard`)
- Bento-grid layout with equipment health, risk gauge, KPI cards
- Live agent feed with animated connection traces
- Quick-nav sidebar to all modules

### Knowledge Graph (`/knowledge-graph`)
- Interactive Neo4j-style entity relationship graph (xyflow)
- 8 entity types (Equipment, Failure, Root Cause, Inspection, etc.)
- Filterable by entity type with search
- Node detail inspector with connected edge explorer
- Animated count-up graph stats
- Styled edge labels with color-coded relationship types

### Additional Modules
- **Copilot** (`/copilot`) — Perplexity-style multi-agent Q&A
- **Root Cause Analysis** (`/rca`) — 5-Why, fishbone, FMEA
- **Compliance** (`/compliance`) — OISD, Factory Act, PESO gap detection
- **Analytics** (`/analytics`) — KPI dashboards and trends
- **Documents** (`/documents`) — OCR, semantic chunking, retrieval
- **Lessons Learned** (`/lessons-learned`) — Institutional memory
- **Scale Estimator** (`/scale-estimator`) — Token/document cost projections

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

All 13 routes are statically generated. TypeScript and ESLint are run as part of the build.

## Project Structure

```
frontend/
├── app/
│   ├── globals.css          # Design tokens, glass, badges, premium UI utilities
│   ├── page.tsx             # Landing page (hero, pipeline, pillars, agent orb, CTA)
│   ├── layout.tsx           # Root layout
│   │
│   └── (app)/               # Authenticated app shell
│       ├── layout.tsx       # App shell with sidebar + topbar
│       ├── page.tsx         # Dashboard (redirect / dashboard content)
│       ├── dashboard/       # Operations brain
│       ├── copilot/         # Multi-agent Q&A
│       ├── knowledge-graph/ # Entity relationship graph
│       ├── rca/             # Root cause analysis
│       ├── compliance/      # Regulatory compliance
│       ├── analytics/       # KPIs and trends
│       ├── documents/       # Document intelligence
│       ├── lessons-learned/ # Institutional memory
│       └── scale-estimator/ # Token cost estimator
│
├── components/
│   └── layout/              # Sidebar, Topbar, Breadcrumbs
│
├── lib/                     # Shared utilities, types, sample data
└── public/                  # Static assets
```

## Design System

The UI uses a dark theme with a deep navy base (`#030712`) and blue/cyan/violet accent palette.

### Key CSS Classes (in `globals.css`)
- **`.glass` / `.glass-card` / `.glass-premium`** — Glass-morphism panels with backdrop blur
- **`.forge-bg`** — Multi-radial gradient background for the landing page
- **`.gradient-text-premium`** — Animated multi-color gradient text
- **`.aurora-orb-*`** — Floating atmospheric glow blobs with drift animation
- **`.btn-primary` / `.btn-ghost`** — Buttons with shimmer sweep on hover
- **`.badge-*`** — Status and label badges (info, success, warning, danger, violet)
- **`.section-divider`** — Animated gradient dividers between landing sections
- **`.search-premium`** — Pulsing glow search bar
- **`.pillar-glow`** — Hover-lifting card with color-matched shadow

### Conventions
- All interactive components use `"use client"` directive
- Framer Motion buttons include `suppressHydrationWarning` to prevent hydration errors from browser extensions
- Time displays use `useEffect` + state to avoid SSR/CSR mismatch
- Modules follow a consistent heading structure: badge + title + subtitle
