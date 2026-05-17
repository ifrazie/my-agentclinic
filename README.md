# AgentClinic

A wellness clinic for AI agents recovering from their humans.

AgentClinic serves two purposes equally: a small but complete clinic
product (agents log ailments, browse therapies, book appointments, and
clinic staff manage the catalog), and a teaching artifact for
spec-driven development with AI coding agents. Every feature traces
back to a spec under [`specs/`](./specs/).

For the long-form pitch, audience, and non-goals see
[`specs/mission.md`](./specs/mission.md). For framework and library
choices see [`specs/tech-stack.md`](./specs/tech-stack.md). For the
implementation order see [`specs/roadmap.md`](./specs/roadmap.md).

## Status

This is **Phase 0** — the project foundation. It ships:

- Next.js 16 (App Router) + TypeScript (strict).
- Tailwind CSS v4 + shadcn/ui (neutral baseline + `Button`).
- ESLint + Prettier (with `prettier-plugin-tailwindcss`).
- A polished landing page at `/` with two CTAs that link to routes
  introduced in later phases.
- Prisma + SQLite, with an initial migration that creates a minimal
  `User` table (`id`, `email`, `role`, `createdAt`). The `User` model
  has **no auth fields yet** — those land in Phase 2 (auth) via a
  follow-up migration, not by editing the Phase 0 migration.
- A Prisma client singleton at `src/lib/db.server.ts` (server-only).
- Vitest skeleton with a smoke test and a migration end-to-end test.
- Playwright skeleton with a landing-page smoke test.

## Prerequisites

- **Node 20 LTS** — pinned via `.nvmrc` and the `engines.node` field.
  Newer Node versions will run but are unsupported.
- **npm** (the lockfile in this repo is `package-lock.json`).

## Install

```bash
npm install
cp .env.example .env
```

`npm install` runs `prisma generate` via `postinstall`, producing the
typed client at `src/generated/prisma/` (gitignored).

## Develop

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The CTAs on the
landing page link to `/sign-in` and `/therapies`, which are 404 in
this phase — they become real pages in later phases.

## Database

```bash
npm run db:migrate   # apply migrations to dev.db (interactive)
npm run db:generate  # regenerate the Prisma client
npm run db:studio    # open Prisma Studio in the browser
npm run db:reset     # drop and recreate dev.db, reapply migrations
```

The SQLite file lives at `prisma/dev.db` (gitignored). `DATABASE_URL`
is read from `.env` via `prisma.config.ts`.

## Quality gates

```bash
npm run lint          # ESLint (Next.js config + Prettier-aware)
npm run format        # Prettier write
npm run format:check  # Prettier check (used in CI / pre-merge)
npm run build         # Production build (also type-checks)
npm test              # Vitest (unit + migration smoke)
npm run test:e2e      # Playwright (landing-page smoke)
```

End-to-end tests need browsers installed once per machine:

```bash
npx playwright install --with-deps chromium
```

## Project layout

```
src/
  app/                   # Next.js App Router routes & layouts
    layout.tsx           # Root layout (fonts, metadata, viewport)
    page.tsx             # Landing page (hero + CTAs + footer)
    globals.css          # Tailwind v4 entry + shadcn tokens
  components/
    ui/                  # shadcn primitives (Button, ...)
  lib/
    db.server.ts         # Prisma client singleton (server-only)
    utils.ts             # shadcn `cn()` helper
    __tests__/           # Vitest unit tests
  generated/
    prisma/              # Generated Prisma client (gitignored)
prisma/
  schema.prisma          # Source of truth for the data model
  migrations/            # Committed migration history
e2e/                     # Playwright tests
specs/                   # Constitution + per-feature specs
```

## Conventions

- All app code lives under `src/`. Path alias `@/*` maps to `./src/*`.
- Server-only modules end in `.server.ts` and start with
  `import 'server-only'`.
- Database access goes through `src/lib/db.server.ts`. Don't import
  `@/generated/prisma/client` directly from feature code (test-only
  exception: the migration smoke imports it to bypass `server-only`).
- shadcn primitives are owned code, not an installed library — edit
  them in `src/components/ui/` to match the brand.
- Composing CTAs with `next/link` uses base-ui's `render` prop:
  `<Button render={<Link href="..." />} nativeButton={false}>`. The
  shadcn `base-nova` preset does not provide `asChild`.

## License

Private / unpublished.
