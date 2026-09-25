# EduMisr — Online Education Platform

## Overview

Full-stack bilingual (Arabic/English) online education platform for Egypt. pnpm workspace monorepo using TypeScript.

## Stack

- **Monorepo**: pnpm workspaces
- **Node.js**: v24  |  **TypeScript**: 5.9  |  **Package manager**: pnpm
- **Frontend**: React + Vite (`artifacts/edu-platform`), port 5173 via TCP-detected workflow
- **Backend**: Express 5 (`artifacts/api-server`), port 8080
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (v4) + drizzle-zod
- **API contracts**: OpenAPI spec → Orval codegen (React Query hooks + Zod schemas)
- **Build**: esbuild (CJS bundle for API)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks/Zod from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema (dev only)

## Workflow Status

- **EduMisr Frontend** (`configureWorkflow`, port 5173, TCP detection) — `RUNNING`
  - Command: `PORT=5173 BASE_PATH=/ pnpm --filter @workspace/edu-platform run dev`
  - Uses `dev-server.mjs` proxy: opens port 5173 immediately → proxies to Vite on 5174
- **artifacts/api-server: API Server** (port 8080) — `RUNNING`
- **artifacts/edu-platform: web** (artifact-managed) — `FAILED` (permanently — ignore, use EduMisr Frontend instead)

## Frontend Design System

**Visual Identity**: Egyptian Nile Teal (`HSL 188, 72%, 28%`) + Pharaoh Gold (`HSL 38, 90%, 50%`)

**Typography**: Inter (English) + Cairo (Arabic), both loaded from Google Fonts

**Competitive UX patterns applied**:
- **Reddit**: Left sidebar nav + subject communities, sort tabs (Popular/New/Live), upvote buttons on course cards
- **Facebook**: Hero banner, engagement stats, social reactions in Messages
- **Telegram**: Message bubbles with reactions, channel list, attachment icons, Mic/Send toggle
- **Instagram**: Subject filter pills, grid/list view toggle, course thumbnail cards with hover play, emoji subject badges
- **Quora**: Teacher avatar + role display, star ratings, expert-style Q&A structure

**Key files**:
- `artifacts/edu-platform/src/index.css` — Design tokens, dark mode, Egyptian palette, utility classes
- `artifacts/edu-platform/src/components/Layout.tsx` — Top bar + collapsible left sidebar + right panel + mobile bottom nav
- `artifacts/edu-platform/src/pages/Home.tsx` — Social learning feed with tabs, vote buttons, right widgets
- `artifacts/edu-platform/src/pages/Dashboard.tsx` — Gradient stat cards, streak widget, leaderboard, activity feed
- `artifacts/edu-platform/src/pages/Courses.tsx` — Instagram-style grid/list toggle, emoji subject filters, search
- `artifacts/edu-platform/src/pages/Messages.tsx` — Telegram-style channels, bubble reactions, attachment toolbar
- `artifacts/edu-platform/dev-server.mjs` — HTTP proxy that opens PORT immediately, forwards to Vite

## Auth

- SHA-256 + base64 token stored in `localStorage` key `edumisr_token`
- Demo: `admin@edumisr.com`, `teacher@edumisr.com`, `student@edumisr.com` — all password `password123`

## Routing

- Preview path: `/` → proxied to port 5173 (via artifact.toml `localPort = 5173`)
- API: `/api/*` → port 8080

## Architecture Notes

- Artifact-managed workflow health check uses HTTP (fails for custom ports)
- `configureWorkflow` uses TCP port detection (works reliably)
- Vite dev server must allow all hosts (`server.allowedHosts: true` in vite.config.ts)
- `BASE_PATH=/` — wouter router uses `import.meta.env.BASE_URL`
