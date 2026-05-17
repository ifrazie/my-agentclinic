# Phase 0 — Foundation: Validation

Phase 0 ships in two PRs. Each has its own gate. Phase 0 is mergeable
to `main` only when **both** PR gates pass on the integration branch
`2026-05-15-foundation`.

---

## PR A gate — UI foundation

Run on a clean checkout of `2026-05-15-foundation-ui`.

### Cold start

```bash
npm install
npm run dev
```

- Dev server boots on `http://localhost:3000` with no warnings about
  missing config.
- `/` renders the hero, tagline, sub-copy, and both CTAs.
- The page is visibly polished on a 1440px viewport: typography
  hierarchy is clear, whitespace is generous, no broken layouts.
- Clone → running app in under two minutes (per
  `specs/mission.md`).

### Build

```bash
npm run build
```

Completes with no TypeScript errors and no ESLint errors at default
severity.

### Lint & format

```bash
npm run lint
npm run format:check
```

Both exit 0.

### Repository hygiene (PR A)

- `git status` is clean after `npm install` and `npm run build`.
- `src/index.ts` no longer exists.
- `tsconfig.json` is the Next.js-generated one with `@/*` → `./src/*`.
- `.gitignore` retains the hardened rules from the prior commit
  (env files, SQLite sidecars, agent tool dirs, etc.).
- `.nvmrc` contains `20`; `package.json` `engines.node` allows 20.x
  only.

### Brand check (PR A)

- Browser tab title reads "AgentClinic" with a meaningful
  description.
- Tagline matches `requirements.md`.
- Primary CTA navigates to `/sign-in` (404 is acceptable).
- Secondary CTA navigates to `/therapies` (404 is acceptable).

### Documentation (PR A)

- `README.md` has prerequisites, install, dev, lint, format, and
  pointers to `specs/mission.md` and `specs/tech-stack.md`.
- A reader following only the README reaches a working dev server.
- README explicitly notes that DB and tests arrive in PR B.

---

## PR B gate — Data & tests

Run on a clean checkout of `2026-05-15-foundation-data` after PR A is
merged into the integration branch.

### Prisma wiring

```bash
npx prisma validate
npx prisma generate
npx prisma migrate status
```

- `validate` and `generate` succeed.
- `migrate status` reports the database is in sync with the
  committed migration.
- `prisma/schema.prisma` contains exactly the `Role` enum and `User`
  model defined in `requirements.md`.
- `prisma/migrations/<timestamp>_init/migration.sql` is committed and
  creates `User`.
- `src/lib/db.server.ts` exports a `PrismaClient` singleton and
  imports without error.

### Smoke: write & read a user

From a `tsx` one-liner or temporary script (not committed):

```ts
import { db } from '@/lib/db.server'
const u = await db.user.create({
  data: { email: 'smoke@agentclinic.local', role: 'agent' },
})
console.log(u.id)
```

- Insert succeeds; `u.id` is a non-empty cuid.
- `npx prisma studio` opens and the row is visible.

### Unit tests

```bash
npm test
```

Vitest runs `src/lib/__tests__/smoke.test.ts` and reports 1/1
passing.

### End-to-end tests

```bash
npx playwright install   # one-time per machine
npm run test:e2e
```

`e2e/landing.spec.ts` passes: `/` loads and the hero heading is
visible.

### Build (regression)

```bash
npm run build
```

Still passes; Prisma client generation does not break the production
build. `postinstall` runs `prisma generate` cleanly.

### Repository hygiene (PR B)

- `git status` is clean after `npm install`, `npm run build`,
  `npm test`, and a one-off insert.
- `.env` is **not** tracked; `.env.example` **is** tracked and
  contains `DATABASE_URL="file:./dev.db"`.
- `prisma/dev.db`, `*-journal`, `*-shm`, `*-wal` are **not** tracked.
- The committed migration directory does not contain a `dev.db`.

### Documentation (PR B)

- README has DB and Test sections covering the new scripts and the
  one-time `npx playwright install`.
- README notes that `User` has no auth fields yet — Phase 2 will add
  them in a follow-up migration, not by editing PR B's migration.

---

## Phase 0 done-when

- PR A merged into `2026-05-15-foundation`.
- PR B merged into `2026-05-15-foundation`.
- Integration branch passes the **full** sequence on a clean
  checkout: `npm install`, `npm run lint`, `npm run format:check`,
  `npm test`, `npm run build`, `npm run test:e2e`,
  `npx prisma migrate status`.
- `2026-05-15-foundation` merged into `main` and tagged `phase-0`.
- No tasks from `plan.md` were silently skipped; any deviations are
  called out in the relevant PR description with a reason.
