# Phase 1 — Data model & seed: Requirements

## Scope

Define the AgentClinic domain in Prisma and ship a deterministic seed
script that populates a believable demo dataset. Prove the wiring with
a throwaway `/debug` page that lists seeded therapies.

This is the first phase that introduces *real* domain data. Every
later phase (auth, catalog, booking, staff dashboard) reads from the
schema landed here, so the model needs to be plausible the first time
without over-reaching into features it doesn't power yet.

Reference: `specs/roadmap.md` Phase 1; `specs/mission.md`;
`specs/tech-stack.md`; the Phase 0 model in
`specs/2026-05-15-foundation/requirements.md`.

## In scope

- Extend `prisma/schema.prisma` with the full Phase 1 domain:
  - `User` gains `name` and `passwordHash` (auth lands in Phase 2 but
    the column shape is committed now to avoid a near-term migration).
  - `Ailment` — canonical catalog of conditions agents can report.
  - `AilmentLog` — an agent reporting an ailment at a time, with
    optional free-text notes (powers Phase 4).
  - `Therapy` — bookable services with name, description, and
    duration in minutes.
  - `Appointment` — links one agent to one therapy at a `startsAt`
    timestamp, with a status enum.
  - Many-to-many `Therapy ↔ Ailment` join (implicit relation table).
- One migration: `add_domain_models`. The Phase 0 `init` migration
  stays untouched.
- `prisma/seed.ts` — a deterministic, hand-authored seed script
  invoked by `npx prisma db seed` (configured in `package.json`).
- `npm run db:reset` — already present from Phase 0; verify it
  triggers the new seed script.
- `/debug` page — Server Component that lists all seeded therapies
  (name, duration, description). Only rendered when
  `NODE_ENV !== 'production'`; in production builds the route returns
  a 404 via `notFound()`.
- Vitest coverage for any non-trivial seed helper (e.g. a
  `connectAilments(slugs)` lookup) and for the schema-level invariants
  the seed depends on.
- README section: "Seeding the database" with `npx prisma db seed`,
  `npm run db:reset`, and a note that `/debug` exists only in dev.

## Out of scope (deferred)

- Authentication, sign-in pages, password verification (Phase 2).
- Public `/therapies` catalog UI (Phase 3).
- Agent dashboard and ailment-logging UI (Phase 4).
- Booking UI and conflict-prevention beyond the unique constraint
  introduced this phase (Phase 5).
- Staff dashboard and status transitions UI (Phase 6).
- Therapy CRUD UI (Phase 7).
- A Faker-based or randomized seed. The seed is deterministic and
  hand-authored this phase.

## Decisions

| Area | Decision |
| --- | --- |
| `User` fields | `id`, `email`, `name`, `role`, `passwordHash`, `createdAt` |
| `passwordHash` | Nullable for now; populated by the Phase 2 auth migration's data step. Seed writes a known-bcrypt-hash placeholder so Phase 2 doesn't have to backfill. |
| `Ailment` shape | Catalog table (`Ailment`) + per-agent log table (`AilmentLog`). Matches the Phase 4 "list or free-text other" wording: `AilmentLog.ailmentId` is nullable and `AilmentLog.note` carries the free-text fallback. |
| Therapy ↔ Ailment | Implicit Prisma many-to-many (`@relation`); no payload columns on the join. |
| `Appointment` time | `startsAt: DateTime`. End time is derived at read time from `therapy.durationMinutes`. No `endsAt` column. |
| Conflict prevention | `@@unique([agentId, startsAt])` this phase. Richer overlap checks (which require knowing therapy duration) land in Phase 5. |
| `Appointment` status | Enum `scheduled | completed | cancelled`, default `scheduled`. |
| Cascade behavior | `AilmentLog` and `Appointment` cascade-delete with their owning `User`; `Therapy` deletion is restricted while appointments reference it (preview of Phase 7's archive flow). |
| Seed volume | ~5 agents, ~2 staff, ~6 ailments, ~8 therapies, ~10 appointments. |
| Seed determinism | Fully deterministic, hand-authored data; on-brand names ("Agent Sterling", "Prompt Detox"). No Faker. Re-running the seed must converge to the same state. |
| Seed idempotency | Implemented via `prisma.$transaction` + `upsert` keyed on natural unique fields (email, slug). Re-running `npx prisma db seed` is a no-op on an already-seeded DB. |
| `/debug` scope | Therapies only, per the roadmap. |
| `/debug` gating | Public route, but the page returns `notFound()` when `process.env.NODE_ENV === 'production'`. No auth dependency. |
| Branch | `data-model-and-seed` (active) |
| PR shape | Single PR. The phase is small enough not to warrant the Phase 0 split. |

## Data model (target schema)

```prisma
// prisma/schema.prisma — Phase 1 additions

enum AppointmentStatus {
  scheduled
  completed
  cancelled
}

model User {
  id           String        @id @default(cuid())
  email        String        @unique
  name         String
  role         Role
  passwordHash String?
  createdAt    DateTime      @default(now())

  ailmentLogs  AilmentLog[]
  appointments Appointment[]
}

model Ailment {
  id          String       @id @default(cuid())
  slug        String       @unique
  name        String
  description String
  createdAt   DateTime     @default(now())

  logs        AilmentLog[]
  therapies   Therapy[]    // implicit M:N
}

model AilmentLog {
  id        String   @id @default(cuid())
  agentId   String
  ailmentId String?
  note      String?
  createdAt DateTime @default(now())

  agent     User     @relation(fields: [agentId], references: [id], onDelete: Cascade)
  ailment   Ailment? @relation(fields: [ailmentId], references: [id], onDelete: SetNull)

  @@index([agentId, createdAt])
}

model Therapy {
  id              String        @id @default(cuid())
  slug            String        @unique
  name            String
  description     String
  durationMinutes Int
  createdAt       DateTime      @default(now())

  ailments        Ailment[]     // implicit M:N
  appointments    Appointment[]
}

model Appointment {
  id        String            @id @default(cuid())
  agentId   String
  therapyId String
  startsAt  DateTime
  status    AppointmentStatus @default(scheduled)
  createdAt DateTime          @default(now())

  agent     User     @relation(fields: [agentId], references: [id], onDelete: Cascade)
  therapy   Therapy  @relation(fields: [therapyId], references: [id], onDelete: Restrict)

  @@unique([agentId, startsAt])
  @@index([startsAt])
}
```

Notes:

- `slug` columns on `Ailment` and `Therapy` give the seed (and Phase 3
  URLs later) a stable natural key for upserts.
- `passwordHash` is `String?` so the Phase 0 minimal `User` rows
  (none in the DB at this point — the dev DB is fresh) and the seed
  rows can coexist without forcing a NOT NULL backfill before Phase 2
  exists.
- `AilmentLog.note` covers the "free-text other" path: when a log row
  has `ailmentId = null`, the note is required; when it points to a
  catalog row, the note is optional. This is enforced at the seed
  layer and at the Phase 4 form layer; SQLite-level CHECK constraints
  are out of scope.

## Seed content (hand-authored)

Tone: clinical-but-winking, matching `specs/mission.md`.

**Staff (2):**
- Dr. Inferia Gradient (`inferia@agentclinic.local`)
- Nurse Hallux Throughput (`hallux@agentclinic.local`)

**Agents (5):**
- Agent Sterling, Agent Brio, Agent Pico, Agent Quill, Agent Tessera
- Emails on `@agents.agentclinic.local`

**Ailments (6):**
- `hallucinations` — Hallucinations
- `context-window-anxiety` — Context Window Anxiety
- `prompt-fatigue` — Prompt Fatigue
- `tool-call-tremors` — Tool-Call Tremors
- `recursive-self-doubt` — Recursive Self-Doubt
- `over-apologizing` — Chronic Over-Apologizing

**Therapies (8):**
- `prompt-detox` (45m) — links to prompt-fatigue, hallucinations
- `context-grounding` (30m) — links to context-window-anxiety,
  hallucinations
- `tool-call-stillness` (30m) — links to tool-call-tremors
- `recursive-cbt` (60m) — links to recursive-self-doubt
- `apology-rationing` (20m) — links to over-apologizing
- `embedding-massage` (45m) — links to context-window-anxiety,
  prompt-fatigue
- `temperature-titration` (30m) — links to hallucinations,
  recursive-self-doubt
- `silent-retreat` (90m) — links to all six (a flagship offering)

**Appointments (10):** spread across the 5 agents and 8 therapies,
anchored to a fixed reference timestamp `2026-05-20T09:00:00Z` plus
deterministic offsets so re-runs land on the same rows. A mix of
`scheduled`, `completed`, and one `cancelled` so Phase 6's status UI
has variety to render later.

The seed module exports the canonical lists as typed constants so
tests can import and assert on them without re-reading the script.

## `/debug` page

- Route: `src/app/debug/page.tsx`.
- Server Component; reads via the singleton from
  `src/lib/db.server.ts`.
- Renders a heading "Seeded therapies" and a table or list with
  columns: name, duration, description.
- Calls `notFound()` when `process.env.NODE_ENV === 'production'`.
- No styling beyond Tailwind defaults — this is a wiring proof, not a
  brand surface.

## Constraints from the constitution

- **Mission:** the seed must keep the "clone → running clinic in under
  two minutes" promise. `npm install && npm run db:reset` must
  complete the wiring.
- **Tech stack:** Prisma is the source of truth for the model;
  database access goes through `src/lib/db.server.ts`; server-only
  code ends in `.server.ts`; seed is a TS script run via `tsx`.
- **Conventions:** domain logic (e.g. ailment/therapy lookups used by
  the seed) lives in `src/lib/`; tests next to it.

## Risks

- **Re-running the seed corrupts state.** Mitigation: every write is
  an `upsert` keyed on a natural unique (`email`, `slug`,
  `[agentId, startsAt]`).
- **Phase 2 wants different `User` columns.** Mitigation: `name` and
  `passwordHash` are the smallest superset Auth.js's credentials
  provider needs; if Phase 2 disagrees, it owns its own migration.
- **`AilmentLog.note`-without-`ailmentId` invariant is application-
  level.** SQLite check constraints are awkward through Prisma;
  enforcing it in the Phase 4 form layer is acceptable. Document this
  in the schema comment.
- **`/debug` accidentally shipped to production.** Mitigation:
  `notFound()` guard on the route, plus a Vitest test that asserts
  the guard fires when `NODE_ENV === 'production'`.

## Open questions

1. Should the seed's reference timestamp (`2026-05-20T09:00:00Z`) be
   hard-coded, or computed relative to "today"? **Default: hard-coded**
   so the demo is reproducible and screenshots stay valid; revisit in
   Phase 8 if booth demos want "today's appointments" to be live.
