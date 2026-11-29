# tryout

Production-grade Next.js (App Router, TypeScript) full-stack application template using Next.js for both SSR frontend and backend APIs, with reusable PostgreSQL pooling, Redis caching & sessions, and backend XML generation + DOM rendering.

## Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL via reusable `pg` `Pool` singleton (`src/lib/db/pool.ts`)
- **Cache & Sessions:** Redis via reusable `ioredis` singleton (`src/lib/redis/`)
- **Validation:** Zod (`src/lib/env.ts`, `src/lib/api/response.ts`)

## Project Structure

```text
db/
  init.sql                         # Starter PostgreSQL schema
src/
  app/
    api/
      health/route.ts              # GET /api/health (Postgres + Redis status)
      session/route.ts             # GET/POST/DELETE /api/session (Redis session)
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

1. Copy environment variables and fill in your credentials:

   ```bash
   cp .env.example .env.local
   ```

2. (Optional) Start local PostgreSQL and Redis with Docker Compose:

   ```bash
   docker compose up -d
   ```

   Or apply `db/init.sql` to your own PostgreSQL database.

3. Run checks and start the dev server:

   ```bash
   npm run check
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm run check` — Run typecheck and lint
