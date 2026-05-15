# Phase 0 — Foundation: Requirements

## Scope

Stand up the AgentClinic application skeleton so every later phase has a
working Next.js + Tailwind + shadcn/ui + Prisma + SQLite codebase to
build into. Ship a single, visibly polished landing page at `/`.

Reference: `specs/roadmap.md` Phase 0; `specs/mission.md`;
`specs/tech-stack.md`.

## In scope

- Initialize Next.js 15 (App Router) via `create-next-app`, TypeScript
  strict mode, ESLint, Tailwind CSS, `src/` layout, `@/*` path alias.
- Install and configure **shadcn/ui** with a baseline theme and at
  minimum a `Button` primitive used on the landing page.
- Install **Prisma** with the SQLite provider; commit `schema.prisma`
  with a minimal `User` model and an initial migration that creates the
  `User` table. The model is intentionally small (id, email, role,
  createdAt) — just enough to ship a real migration now and unblock
  Phase 2 (auth) without pulling Phase 1's full schema forward.
- Add **Prettier** with a Tailwind plugin; align ESLint + Prettier.
- Add **Vitest** skeleton with one passing trivial test.
- Add **Playwright** skeleton with one passing test that loads `/` and
  asserts the hero heading is visible.
- Pin **Node 20 LTS** via `.nvmrc` and `engines` in `package.json`.
- Replace the existing stub `tsconfig.json` and delete `src/index.ts`.
- A `/` route renders a hero with brand, tagline, and two CTAs:
  - "Sign in" (links to `/sign-in`, which can be a 404/stub this phase)
  - "Browse therapies" (links to `/therapies`, also a stub this phase)
- Update `README.md` with: prerequisites, install, dev, test, and
  database commands.
- `.env.example` committed; real `.env` gitignored (already covered by
  `.gitignore`).

## Out of scope (deferred to later phases)

- Any real data model, seeding, or DB queries (Phase 1).
- Authentication and protected routes (Phase 2).
- Real `/therapies` and `/sign-in` pages (Phases 2–3).
- Hosted deployment (post-MVP).
- Marketing imagery beyond a simple typographic hero.

## Decisions

| Area | Decision |
| --- | --- |
| Scaffolding | `create-next-app` (App Router, TS, Tailwind, ESLint, `src/`, alias `@/*`) |
| Existing files | Replace `tsconfig.json`; delete `src/index.ts` |
| PR shape | **Two PRs**: PR A = UI foundation; PR B = data + tests |
| Package manager | npm (existing `package-lock.json`) |
| Node version | 20 LTS, pinned via `.nvmrc` and `engines.node` |
| Path alias | `@/*` → `src/*` |
| Landing page | Hero + tagline + two CTAs + footer |
| Brand tone | Whimsical-clinical: calm, clinical visuals with a wink |
| DB file | `prisma/dev.db` (gitignored) |
| Branch | `2026-05-15-foundation` |

## Brand & copy (landing page v1)

- **Wordmark:** "AgentClinic"
- **Tagline:** "A wellness clinic for AI agents recovering from their
  humans."
- **Sub-copy (1–2 lines):** Brief reassurance that therapies are
  evidence-based (wink), confidential, and appointment-only.
- **CTAs:** "Sign in" (primary), "Browse therapies" (secondary).
- **Visuals:** typographic hero, generous whitespace, soft neutral
  palette with one accent color; no stock photography this phase.

## Constraints from the constitution

- **Tech stack** (`specs/tech-stack.md`): Next.js App Router, TS strict,
  Tailwind + shadcn/ui, Prisma + SQLite, Auth.js (later), Vitest +
  Playwright, local-only deployment.
- **Mission** (`specs/mission.md`): cold-clone-to-running in under two
  minutes; visibly polished from day one; everything traceable to a
  spec under `specs/`.
- **Conventions:** code in `src/`; server-only modules end in
  `.server.ts`; DB access via a single Prisma client in
  `src/lib/db.server.ts` (introduced this phase, even if unused).

## PR breakdown

Phase 0 ships in **two PRs**, both off branch `2026-05-15-foundation`
(or two child branches that merge into it — see `plan.md`). Both PRs
must land before Phase 0 is considered done.

### PR A — UI foundation

- Next.js (App Router) scaffold via `create-next-app`.
- Tailwind CSS, shadcn/ui (`Button` primitive).
- Prettier + `prettier-plugin-tailwindcss`; ESLint alignment.
- Node 20 pin (`.nvmrc`, `engines`).
- Landing page at `/` (hero, tagline, sub-copy, two CTAs, footer).
- README rewrite covering install / dev / lint / format.
- Re-applied hardened `.gitignore`.
- Removal of `src/index.ts` and replacement of the stub
  `tsconfig.json`.

PR A is mergeable on its own: it produces a polished landing page with
no DB and no tests.

### PR B — Data & tests

- Prisma + `@prisma/client` install.
- `prisma/schema.prisma` with SQLite datasource and the **minimal
  `User` model** (see below).
- Initial migration `prisma/migrations/<timestamp>_init/` committed.
- `src/lib/db.server.ts` exporting a `PrismaClient` singleton.
- `db:*` npm scripts.
- `.env.example` with `DATABASE_URL`.
- Vitest config + one passing smoke test.
- Playwright config + one passing landing-page smoke test.
- README sections for `npm test`, `npm run test:e2e`, and the `db:*`
  scripts.

PR B depends on PR A being merged first.

## Initial data model (PR B)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

enum Role {
  agent
  staff
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  role      Role
  createdAt DateTime @default(now())
}
```

Notes:

- No password / auth fields yet — added in Phase 2 alongside Auth.js so
  we don't pre-commit to a credential storage shape.
- `Role` is an enum so Phase 2's middleware can switch on it cleanly.
- `cuid()` keeps IDs URL-safe and avoids exposing row counts.

## Open questions

1. **shadcn theme:** stick with the default neutral palette and tweak
   in Phase 8, or pick an accent color now? Default: default neutral +
   one accent token (`--accent`), refined later.

## Risks

- `create-next-app` will overwrite `tsconfig.json`, `package.json`, and
  `.gitignore`. We must merge our hardened `.gitignore` rules back in
  after scaffolding (PR A).
- Splitting Prisma into PR B means PR A's repo briefly has no DB —
  acceptable because the landing page reads no data.
- Playwright in CI is out of scope this phase; the test must run
  locally without extra setup beyond `npx playwright install`.
- The `User` model in PR B has no auth fields. Phase 2 must add them
  via a follow-up migration, not by editing PR B's migration in place.
