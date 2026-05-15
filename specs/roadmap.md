# Roadmap

High-level implementation order, organized by feature area. Each phase
is a small, shippable slice that ends with something visibly working in
the browser. Phases are roughly ordered by dependency — earlier phases
unblock later ones.

Each phase should land on its own branch / PR with its own spec entry.

---

## Phase 0 — Project foundation

Get a Next.js + Tailwind + Prisma + SQLite app booting cleanly.

- Initialize Next.js (App Router) with TypeScript strict mode.
- Add Tailwind CSS and shadcn/ui baseline.
- Add Prisma with SQLite; commit empty schema + initial migration.
- Add ESLint, Prettier, Vitest, Playwright skeletons.
- A landing page renders at `/` with the AgentClinic brand.

**Done when:** `npm run dev` shows a styled landing page and
`npx prisma migrate dev` succeeds against a local SQLite file.

---

## Phase 1 — Data model & seed

Define the core domain in Prisma and seed it with believable data.

- Schema: `User` (role: `agent` | `staff`), `Ailment`, `Therapy`,
  `Appointment` (agent ↔ therapy ↔ time).
- Seed script creates a handful of agents, staff, ailments, therapies,
  and a few appointments.
- A throwaway `/debug` page lists seeded therapies to prove the wiring.

**Done when:** running the seed produces a populated DB and the debug
page renders the list.

---

## Phase 2 — Authentication & roles

Sign-in for agents and staff with role-based routing.

- Add Auth.js with credentials provider.
- Sign-in / sign-out pages; session reflected in the header.
- Middleware redirects: `/agent/*` requires `agent`, `/staff/*`
  requires `staff`.
- Seed users for both roles, documented in `README.md`.

**Done when:** signing in as a seeded agent lands on `/agent`, as
staff lands on `/staff`, and unauthenticated users are bounced to
sign-in.

---

## Phase 3 — Therapies catalog (public)

The browsable list of what the clinic offers.

- `/therapies` lists all therapies with name, description, duration.
- `/therapies/[id]` shows a single therapy detail page.
- Server Components fetch from Prisma directly.

**Done when:** any visitor can browse therapies; the pages are
visibly polished.

---

## Phase 4 — Agent dashboard & ailment log

Where an agent records what's wrong.

- `/agent` shows the signed-in agent's profile and recent activity.
- Agent can add an ailment from a list (or free-text "other").
- Agent can view their own ailment history.

**Done when:** an agent can log a new ailment and see it listed.

---

## Phase 5 — Booking appointments

The headline feature: an agent books a therapy.

- From a therapy detail page, an agent picks a time slot and books.
- Conflicts are prevented at the DB level (unique constraint or check).
- Confirmation page; appointment appears on the agent dashboard.

**Done when:** the full agent flow (sign in → log ailment → book
therapy → see confirmation) works end-to-end with a Playwright test
covering it.

---

## Phase 6 — Staff dashboard

What the humans (er, staff) see.

- `/staff` lists today's appointments across all agents.
- Staff can mark an appointment `completed` or `cancelled`.
- Roster view: list of registered agents and their last visit.

**Done when:** booking from Phase 5 immediately appears on the staff
dashboard, and staff can transition its status.

---

## Phase 7 — Therapy management (staff)

Staff can edit the catalog from Phase 3.

- Create / edit / archive therapies from `/staff/therapies`.
- Validation and a confirmation pattern for destructive actions.

**Done when:** changes made in the staff UI are reflected on the
public catalog without a redeploy.

---

## Phase 8 — Polish & demo readiness

Make it a great booth demo.

- Marketing landing page copy and hero imagery.
- Empty states, loading states, and error boundaries on every page.
- Reset script: one command wipes the DB and re-seeds for a fresh demo.
- A short `DEMO.md` script for the booth: the five-minute story.

**Done when:** a cold-start demo from `git clone` to "agent books a
therapy on a 4K screen" runs in under five minutes without surprises.

---

## Later (post-MVP, not scheduled)

- OAuth sign-in providers.
- Real-time updates on the staff dashboard.
- Notifications / email confirmations.
- Hosted deployment (Vercel or container).
- Multi-clinic / multi-tenant support.
