# tryout

Production-grade Next.js (App Router, TypeScript) full-stack application template using Next.js for both SSR frontend and backend APIs, with reusable PostgreSQL pooling, Redis caching & sessions, backend XML generation + DOM rendering, and separate `Dockerfile.frontend` / `Dockerfile.backend` container builds.

## Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers, Standalone output)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL via reusable `pg` `Pool` singleton (`src/lib/db/pool.ts`)
- **Cache & Sessions:** Redis via reusable `ioredis` singleton (`src/lib/redis/`)
- **Validation:** Zod (`src/lib/env.ts`, `src/lib/api/response.ts`)
- **Containers:** Separate multi-stage `Dockerfile.frontend` and `Dockerfile.backend` orchestrated via `docker-compose.yml`

## Project Structure

```text
db/
  init.sql                         # Starter PostgreSQL schema
Dockerfile.backend                 # Multi-stage Next.js backend container (port 4000)
Dockerfile.frontend                # Multi-stage Next.js SSR frontend container (port 3000)
docker-compose.yml                 # postgres + redis + backend + frontend stack
src/
  app/
    api/
      health/route.ts              # GET /api/health (Postgres + Redis status)
      session/route.ts             # GET/POST/DELETE /api/session (Redis session)
      workspace/route.ts           # GET /api/workspace (SSR data bridge)
      xml/route.ts                 # GET /api/xml (application/xml stream)
    globals.css
    layout.tsx                     # Root SSR layout + AppShell
    page.tsx                       # SSR starter dashboard
  components/
    layout/AppShell.tsx            # Reusable shell header/nav/footer
    session/SessionTester.tsx      # Client island for testing Redis sessions
    ui/                            # Reusable UI primitives (Badge, Button, Card)
    xml/
      XmlDomTree.tsx               # SSR XML-to-DOM projection component
      XmlLiveFetcher.tsx           # Client DOMParser + DOM insertion demo
  lib/
    api/response.ts                # Reusable API responses, error wrapper & Zod parser
    db/                            # PostgreSQL singleton pool, query, queryOne, withTransaction
    env.ts                         # Zod environment loader & config status
    logger.ts                      # Structured JSON server logger
    redis/                         # Redis client singleton, cache helpers, signed sessions
    services/learning.service.ts   # Reusable server data & XML builder service
    types/common.ts                # Shared TypeScript interfaces
    xml/                           # Isomorphic XML builder & NextResponse XML helper
```

## Quick Start

### Option A: Full Docker Stack (Separate Frontend & Backend Containers)

1. Optionally copy `.env.example` to `.env` and customize secrets/ports.
2. Build and start all services (`postgres`, `redis`, `backend`, `frontend`):

   ```bash
   docker compose up --build -d
   ```

   - Frontend SSR: `http://localhost:3000`
   - Backend API: `http://localhost:4000` (`/api/health`, `/api/xml`, `/api/session`, `/api/workspace`)

### Option B: Local Node Development

1. Copy environment variables:

   ```bash
   cp .env.example .env.local
   ```

2. Run checks and start the dev server:

   ```bash
   npm run check
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build standalone production bundle
- `npm run start` — Start production server
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm run check` — Run typecheck and lint
