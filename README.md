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

This is **Phase 1** — data model & seed. Earlier phases:

- **Phase 0** — Project foundation (Next.js, Tailwind, shadcn, Prisma,
  Vitest, Playwright, polished landing page).

Phase 1 ships:

- The full domain in Prisma: `User` (with `name`, `passwordHash?`),
  `Ailment`, `AilmentLog`, `Therapy`, `Appointment`, plus the
  implicit M:N between `Ailment` and `Therapy`. Migration:
  `prisma/migrations/<ts>_add_domain_models/`.
- Canonical, typed seed data under `src/lib/domain/` (ailments,
  therapies, users, appointment plan).
- A deterministic, idempotent seed script at `prisma/seed.ts` that
  produces 6 ailments, 8 therapies, 7 users, 10 appointments.
- A dev-only `/debug` page that lists seeded therapies as a wiring
  proof (404s in production builds).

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
npm run db:reset     # drop and recreate dev.db, reapply migrations, re-seed
```

The SQLite file lives at `prisma/dev.db` (gitignored). `DATABASE_URL`
is read from `.env` via `prisma.config.ts`. The runtime client in
`src/lib/db.server.ts` resolves the database to an absolute path
explicitly, so the same code path works whether it's invoked from
the Prisma CLI, `tsx`, Vitest, or the Next.js RSC runtime (each
otherwise resolves relative SQLite URLs against a slightly
different working directory).

### Seeding the database

```bash
npx prisma db seed   # run the seed script directly
npm run db:reset     # drop, migrate, and re-seed in one step
```

The seed is deterministic and idempotent — every write is an
upsert keyed on a natural unique field, so re-running on an
already-seeded database is a no-op. `prisma/seed.ts` is invoked
via `tsx` (configured in `prisma.config.ts` under
`migrations.seed`).

The script populates:

- **6 ailments** (e.g. `hallucinations`, `prompt-fatigue`)
- **8 therapies** (e.g. `prompt-detox`, `silent-retreat`) with
  Therapy ↔ Ailment links
- **7 users** — 2 staff (Dr. Inferia Gradient, Nurse Hallux
  Throughput) and 5 agents (Sterling, Brio, Pico, Quill, Tessera)
- **10 appointments** spread over four days starting at the fixed
  reference timestamp `2026-05-20T09:00:00Z`, with a status mix of
  `scheduled`, `completed`, and `cancelled`

All seeded users share the same dev-only password
(`SEED_PASSWORD_PLAINTEXT` in `src/lib/domain/users.ts`). This is
intentional for a learning artifact and a local-only demo; Phase 2
(auth) will document the rotation story before any hosted
deployment.

### Debug page

In development only, `/debug` renders the seeded therapy list as a
no-frills server-side wiring proof. The route returns 404 in
production builds. There is no auth gate — the production guard
fires before any data is fetched.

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
    debug/page.tsx       # Dev-only seeded-therapies wiring proof
    globals.css          # Tailwind v4 entry + shadcn tokens
  components/
    ui/                  # shadcn primitives (Button, ...)
  lib/
    db.server.ts         # Prisma client singleton (server-only)
    env.ts               # isProduction / isDevOrTest helpers
    utils.ts             # shadcn `cn()` helper
    domain/              # Canonical seed data (typed, no DB access)
    __tests__/           # Vitest unit tests
  generated/
    prisma/              # Generated Prisma client (gitignored)
prisma/
  schema.prisma          # Source of truth for the data model
  seed.ts                # Deterministic, idempotent seed script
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
