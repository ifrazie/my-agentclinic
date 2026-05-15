# Tech Stack

A small, popular, server-side TypeScript stack chosen for reliability,
demo-friendliness, and a short learning curve.

## Language & runtime

- **TypeScript** (strict mode) — the one language across server, client,
  and tooling.
- **Node.js** (LTS) — runtime for the Next.js server and scripts.

## Application framework

- **Next.js (App Router)** — server-side TypeScript framework covering
  both the marketing surface and the agent/staff dashboard in one
  codebase. Server Components for data fetching, Server Actions or
  Route Handlers for mutations.

## Database & data access

- **SQLite** — single-file database. Zero infrastructure, perfect for
  local dev, course work, and conference-booth demos. The DB file lives
  in the repo's working directory and is gitignored.
- **Prisma** — type-safe ORM and migration tool. The Prisma schema is
  the source of truth for the data model.

## UI & styling

- **React** (via Next.js) — component model.
- **Tailwind CSS** — utility-first styling.
- **shadcn/ui** — accessible component primitives copied into the
  codebase for easy customization.
- **Lucide** — icon set.

## Authentication

- **Auth.js (NextAuth)** — email/password for agents and staff, with
  role-based access (`agent` vs `staff`). OAuth providers can be added
  later without changing the data model.

## Tooling & quality

- **ESLint** + **Prettier** — lint and format.
- **Vitest** — unit tests for domain logic.
- **Playwright** — end-to-end tests for the critical agent and staff
  flows.
- **tsx** — run TypeScript scripts (seeders, one-offs) directly.

## Deployment

- **Local-only for MVP.** `npm run dev` is the deployment story; the
  app must be demo-ready from a laptop. A future phase can target
  Vercel or a container host without changing the application code.

## Conventions

- All code in `src/`; route handlers in `src/app/`.
- Server-only modules end in `.server.ts`; never imported from client
  components.
- Domain logic lives in `src/lib/` and is unit-tested independent of
  Next.js.
- Database access goes through a single Prisma client in
  `src/lib/db.server.ts`.
