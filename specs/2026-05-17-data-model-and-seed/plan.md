# Phase 1 — Data model & seed: Plan

Single PR off branch `data-model-and-seed`. Each numbered group below
ends in a working state — the repo runs and the previous group's work
is verifiable before the next begins.

---

## 1. Pre-flight

1.1. Confirm working tree is clean on `data-model-and-seed`.
1.2. Pull latest `main` into the branch; resolve any drift.
1.3. Re-read `specs/2026-05-15-foundation/requirements.md` to confirm
     the Phase 0 schema is the starting point we're extending (not
     replacing).
1.4. Decide migration name up front: `add_domain_models`. Phase 0's
     `init` migration is *not* edited.

## 2. Extend the Prisma schema

2.1. Open `prisma/schema.prisma`. Keep the existing `Role` enum and
     `User` model in place.
2.2. Add `name String` and `passwordHash String?` to `User`.
2.3. Add the `AppointmentStatus` enum.
2.4. Add the `Ailment`, `AilmentLog`, `Therapy`, `Appointment`
     models exactly as specified in `requirements.md`'s "Data model
     (target schema)" section, including the implicit `Ailment ↔
     Therapy` M:N, the `@@unique([agentId, startsAt])` on
     `Appointment`, and the index on `AilmentLog`.
2.5. Add a comment block above `AilmentLog` documenting the
     application-level invariant: `note` is required when
     `ailmentId IS NULL`.
2.6. `npx prisma format` to normalize whitespace.
2.7. `npx prisma validate` — must pass.

## 3. Create and apply the migration

3.1. `npx prisma migrate dev --name add_domain_models`. This creates
     `prisma/migrations/<timestamp>_add_domain_models/migration.sql`
     and updates `prisma/dev.db`.
3.2. Inspect the generated SQL: confirm the new tables, the implicit
     join table for `_AilmentToTherapy`, the unique constraint on
     `(agentId, startsAt)`, and the indexes.
3.3. Commit the migration directory. Do **not** commit `dev.db`
     (already gitignored from Phase 0; verify).
3.4. `npx prisma generate` to refresh the typed client.
3.5. `npx prisma migrate status` reports DB in sync.

## 4. Domain helpers (small, testable)

4.1. Create `src/lib/domain/ailments.ts` exporting the canonical
     `AILMENTS` list as a `readonly` typed array of
     `{ slug, name, description }`.
4.2. Create `src/lib/domain/therapies.ts` exporting the canonical
     `THERAPIES` list, each with `slug`, `name`, `description`,
     `durationMinutes`, and `ailmentSlugs: readonly string[]`.
4.3. Create `src/lib/domain/users.ts` exporting `STAFF_SEED` and
     `AGENT_SEED` arrays, each row carrying `email`, `name`, `role`,
     and a placeholder `passwordHash` constant
     (`SEED_PASSWORD_HASH`) imported from a shared constant.
4.4. Create `src/lib/domain/appointments.ts` exporting an
     `APPOINTMENT_PLAN` array: each entry is
     `{ agentEmail, therapySlug, offsetMinutes, status }` against the
     reference timestamp `SEED_REFERENCE_AT = 2026-05-20T09:00:00Z`.
4.5. Add `src/lib/domain/__tests__/canonical.test.ts`:
     - Slugs are unique within each list.
     - Every `THERAPY.ailmentSlugs` entry exists in `AILMENTS`.
     - Every `APPOINTMENT_PLAN.agentEmail` exists in `AGENT_SEED`.
     - Every `APPOINTMENT_PLAN.therapySlug` exists in `THERAPIES`.
     - No two appointment plan entries share
       `(agentEmail, offsetMinutes)`.
4.6. `npm test` — all green.

## 5. Seed script

5.1. Create `prisma/seed.ts`. Import the singleton from
     `src/lib/db.server.ts` (or instantiate a local `PrismaClient`
     for the script — pick one and document it; recommendation:
     local `PrismaClient` so the script is self-contained).
5.2. Wrap the seed body in `prisma.$transaction(async (tx) => { ... })`
     so a failure leaves the DB untouched.
5.3. Upsert order:
     1. `Ailment` rows (key: `slug`).
     2. `Therapy` rows (key: `slug`), connecting `ailments` via
        `connect: { slug }` from each therapy's `ailmentSlugs`.
     3. `User` rows for staff then agents (key: `email`).
     4. `Appointment` rows (key: `[agentId, startsAt]` via
        `upsert` with the compound unique).
5.4. The script logs a one-line summary at the end:
     `Seeded N ailments, N therapies, N users, N appointments`.
5.5. Configure `package.json`:
     ```json
     "prisma": { "seed": "tsx prisma/seed.ts" }
     ```
     Add `tsx` to devDependencies if not already present.
5.6. Run `npx prisma db seed`. Confirm row counts via
     `npx prisma studio` or a quick `tsx` one-liner.
5.7. Run `npx prisma db seed` *again* and confirm row counts are
     unchanged (idempotency check).
5.8. Verify `npm run db:reset` runs the migration *and* the seed end
     to end. If `db:reset` doesn't already invoke seed, update the
     script in `package.json` to chain `prisma migrate reset --force`
     (which auto-runs the configured seed).

## 6. `/debug` page

6.1. Create `src/app/debug/page.tsx` as a Server Component.
6.2. At the top of the component:
     ```ts
     if (process.env.NODE_ENV === 'production') notFound()
     ```
     Import `notFound` from `next/navigation`.
6.3. Fetch `db.therapy.findMany({ orderBy: { name: 'asc' } })`.
6.4. Render a heading "Seeded therapies" and a `<ul>` (or simple
     table) with each therapy's name, `durationMinutes`, and
     description. Tailwind defaults only.
6.5. Add `src/app/debug/__tests__/guard.test.ts` (Vitest) that
     stubs `process.env.NODE_ENV` and asserts the page module's
     guard logic. If testing the page component directly is awkward,
     extract the guard into a tiny helper in `src/lib/env.ts` and
     test the helper.
6.6. Manually load `/debug` in dev — the seeded therapies appear.

## 7. Documentation

7.1. Update `README.md`:
     - New "Seeding the database" section: `npx prisma db seed`,
       `npm run db:reset`, what the seed produces (one sentence
       summary, link to this spec).
     - New "Debug page" note: `/debug` exists in dev only and lists
       seeded therapies.
     - Update the "Phase status" line (or equivalent) to mark Phase 1
       as the active branch.
7.2. Update `.env.example` only if anything changed (it should not).
7.3. Confirm `specs/roadmap.md` doesn't need amendment; if Phase 1's
     wording drifted from what shipped, file the delta as a
     follow-up, do not edit the roadmap mid-phase.

## 8. Verify & open PR

8.1. Run, in order, on a clean checkout:
     ```bash
     npm install
     npm run lint
     npm run format:check
     npm test
     npx prisma migrate status
     npx prisma db seed
     npm run build
     npm run test:e2e
     ```
     All exit 0.
8.2. `git status` is clean — no `.env`, no `*.db`, no
     `prisma/dev.db-journal`.
8.3. Walk through `validation.md` end to end.
8.4. Group commits by area:
     1. schema + migration
     2. domain helpers + tests
     3. seed script + package.json wiring
     4. `/debug` page + guard test
     5. docs
8.5. Open PR titled "Phase 1 — Data model & seed" targeting `main`.
     Link to this spec directory and to `specs/roadmap.md` Phase 1.

---

## After PR merges

- Tag the merge commit `phase-1` for course/demo navigation.
- Open the spec dir for Phase 2 — Authentication & roles on a fresh
  dated branch.
- Phase 2's first task is the `passwordHash`-population migration; it
  inherits a populated `passwordHash` column from this phase's seed
  but still owns making the column NOT NULL once Auth.js is wired.
