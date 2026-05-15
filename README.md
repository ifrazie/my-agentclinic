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

This is **Phase 0 / PR A** — the project foundation. It ships:

- Next.js 16 (App Router) + TypeScript (strict).
- Tailwind CSS v4 + shadcn/ui (neutral baseline + `Button`).
- ESLint + Prettier (with `prettier-plugin-tailwindcss`).
- A polished landing page at `/` with two CTAs that link to routes
  introduced in later phases.

PR B will add Prisma + SQLite, an initial migration with a minimal
`User` model, a Prisma client singleton, and Vitest + Playwright
skeletons. Until PR B lands, there is **no database and no test
runner** in this branch — that is intentional.

## Prerequisites

- **Node 20 LTS** — pinned via `.nvmrc` and the `engines.node` field.
  Newer Node versions will run but are unsupported.
- **npm** (the lockfile in this repo is `package-lock.json`).

## Install

```bash
npm install
```

## Develop

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The CTAs on the
landing page link to `/sign-in` and `/therapies`, which are 404 in
this PR — they become real pages in later phases.

## Quality gates

```bash
npm run lint          # ESLint (Next.js config + Prettier-aware)
npm run format        # Prettier write
npm run format:check  # Prettier check (used in CI / pre-merge)
npm run build         # Production build (also type-checks)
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
    utils.ts             # shadcn `cn()` helper
specs/                   # Constitution + per-feature specs
```

## Conventions

- All app code lives under `src/`. Path alias `@/*` maps to `./src/*`.
- Server-only modules will end in `.server.ts` (introduced in PR B).
- shadcn primitives are owned code, not an installed library — edit
  them in `src/components/ui/` to match the brand.

## License

Private / unpublished.
