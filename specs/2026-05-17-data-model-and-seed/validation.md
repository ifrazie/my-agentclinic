# Phase 1 — Data model & seed: Validation

Phase 1 ships in a single PR off branch `data-model-and-seed`. The
phase is mergeable to `main` only when every gate below passes on a
clean checkout.

---

## Cold start

```bash
npm install
npm run db:reset
npm run dev
```

- `npm install` succeeds with no peer-dep warnings beyond what Phase 0
  already accepted.
- `db:reset` runs the migration and the seed end to end; final log
  line reads
  `Seeded 6 ailments, 8 therapies, 7 users, 10 appointments` (or the
  exact counts authored in `src/lib/domain/`).
- Dev server boots; `/` still renders the Phase 0 landing page
  unchanged.

## Schema & migrations

```bash
npx prisma validate
npx prisma generate
npx prisma migrate status
```

- `validate` and `generate` succeed.
- `migrate status` reports two migrations applied: Phase 0's `init`
  and Phase 1's `add_domain_models`, in that order, with the DB in
  sync.
- `prisma/migrations/<timestamp>_add_domain_models/migration.sql`
  is committed and creates: `Ailment`, `AilmentLog`, `Therapy`,
  `Appointment`, the implicit `_AilmentToTherapy` join table, the
  `AppointmentStatus` enum (or its SQLite text representation), the
  unique constraint on `(agentId, startsAt)`, and the index on
  `AilmentLog(agentId, createdAt)`.
- `prisma/schema.prisma` matches the "Data model (target schema)"
  section in `requirements.md` exactly. No extra fields, no missing
  fields.
- The Phase 0 `init` migration is **byte-identical** to what shipped
  on `main`. Editing it is a hard fail.

## Seed correctness

```bash
npx prisma db seed
```

After a fresh `db:reset`, run a `tsx` one-liner (not committed):

```ts
import { PrismaClient } from '@/generated/prisma'
const db = new PrismaClient()
console.log({
  ailments: await db.ailment.count(),
  therapies: await db.therapy.count(),
  users: await db.user.count(),
  agents: await db.user.count({ where: { role: 'agent' } }),
  staff: await db.user.count({ where: { role: 'staff' } }),
  appointments: await db.appointment.count(),
  scheduled: await db.appointment.count({ where: { status: 'scheduled' } }),
  completed: await db.appointment.count({ where: { status: 'completed' } }),
  cancelled: await db.appointment.count({ where: { status: 'cancelled' } }),
})
```

- Counts match the canonical lists in `src/lib/domain/`.
- At least one appointment exists in each of the three statuses
  (so Phase 6's status UI has data to render later).
- Spot-check: `prisma.therapy.findUnique({ where: { slug: 'silent-retreat' }, include: { ailments: true } })` returns all six ailments connected.

## Seed idempotency

```bash
npx prisma db seed
npx prisma db seed
```

- Both runs exit 0.
- Row counts are identical before and after the second run.
- No "unique constraint failed" errors in the second run's output.

## Unit tests

```bash
npm test
```

- All Vitest suites pass, including:
  - `src/lib/domain/__tests__/canonical.test.ts` — slug uniqueness
    and cross-list referential checks.
  - The `/debug` guard test (whether it lives under
    `src/app/debug/__tests__/` or via an extracted helper in
    `src/lib/env.ts`).
- Phase 0's `smoke.test.ts` still passes.

## End-to-end tests

```bash
npx playwright install   # one-time per machine
npm run test:e2e
```

- Phase 0's `e2e/landing.spec.ts` still passes.
- No new e2e is required this phase; Phase 5 owns the headline
  end-to-end flow.

## `/debug` page (dev)

With `npm run dev` running:

- `GET /debug` returns 200 and renders a "Seeded therapies" heading.
- All eight seeded therapies appear, sorted by name, each showing
  `durationMinutes` and description.
- The list updates after `npm run db:reset` without restarting the
  dev server (Server Component re-fetches on navigation).

## `/debug` page (production guard)

```bash
NODE_ENV=production npm run build
NODE_ENV=production npm run start
```

- `GET /debug` returns 404 (Next.js's default not-found page is
  acceptable).
- The Vitest guard test referenced above passes.

## Build

```bash
npm run build
```

- Completes with no TypeScript or ESLint errors.
- `prisma generate` runs cleanly via `postinstall` and via the build
  pipeline.
- Build output does not include `prisma/dev.db` or any seed source
  data in client bundles (verify by spot-checking `.next/static/` for
  agent emails — they must not appear).

## Repository hygiene

- `git status` is clean after the full sequence above.
- `.env` is **not** tracked; `.env.example` is unchanged from Phase 0.
- `prisma/dev.db`, `*-journal`, `*-shm`, `*-wal` are **not** tracked.
- The new migration directory does **not** contain a `dev.db`.
- `package.json` has a `"prisma": { "seed": "tsx prisma/seed.ts" }`
  block; `tsx` is in `devDependencies`.

## Documentation

- `README.md` has a "Seeding the database" section covering
  `npx prisma db seed` and `npm run db:reset`, and notes that
  `/debug` exists in dev only.
- A reader following only the README can: clone, install, reset, and
  reach a populated `/debug` page in under two minutes.
- This spec directory is linked from the PR description.

## Phase 1 done-when

- Branch `data-model-and-seed` passes the **full** sequence on a
  clean checkout:
  ```bash
  npm install
  npm run lint
  npm run format:check
  npm test
  npm run db:reset
  npx prisma migrate status
  npm run build
  npm run test:e2e
  ```
- PR merged into `main` and the merge commit tagged `phase-1`.
- No tasks from `plan.md` were silently skipped; any deviations are
  called out in the PR description with a reason.
- The Phase 0 `init` migration is unchanged on disk and in history.
