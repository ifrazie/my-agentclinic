# Phase 0 — Foundation: Plan

Phase 0 lands in **two PRs**, both rooted on the integration branch
`2026-05-15-foundation`. Each PR targets its own child branch so
reviews stay small and the history reads clearly.

```
2026-05-15-foundation                 (integration branch)
 ├── 2026-05-15-foundation-ui         (PR A)
 └── 2026-05-15-foundation-data       (PR B, branched off PR A)
```

PR A merges first into the integration branch; PR B branches off the
post-merge state of PR A. Phase 0 is done when both PRs are merged
into `2026-05-15-foundation` and that branch is merged to `main`.

Each numbered group below ends in a working state — the repo runs,
even partway through.

---

## PR A — UI foundation

### A1. Pre-flight

A1.1. Confirm working tree is clean on
      `2026-05-15-foundation`.
A1.2. Create child branch `2026-05-15-foundation-ui`.
A1.3. Capture current `.gitignore` content (we'll re-apply our
      hardened rules after `create-next-app` overwrites it).
A1.4. Note files we will replace or delete: `tsconfig.json`,
      `src/index.ts`, `package.json`, `package-lock.json`.

### A2. Scaffold Next.js

A2.1. Run `create-next-app` into the current directory:
      - TypeScript: yes
      - ESLint: yes
      - Tailwind CSS: yes
      - `src/` directory: yes
      - App Router: yes
      - Import alias: `@/*`
      - Turbopack: default (yes)
A2.2. Resolve overwrite prompts.
A2.3. Delete `src/index.ts` if it survived.
A2.4. Re-apply the hardened `.gitignore` rules (merge, don't replace).
A2.5. Confirm `npm run dev` boots and the default Next.js page loads.

### A3. Pin runtime & formatting

A3.1. Add `.nvmrc` with `20`.
A3.2. Add `"engines": { "node": ">=20 <21" }` to `package.json`.
A3.3. Install Prettier + `prettier-plugin-tailwindcss`.
A3.4. Commit `.prettierrc` and `.prettierignore`.
A3.5. Add `format` and `format:check` npm scripts.
A3.6. Add `eslint-config-prettier` if needed; verify
      `npm run lint` and `npm run format:check` both pass.

### A4. shadcn/ui baseline

A4.1. `npx shadcn@latest init` — default neutral theme,
      `@/components/ui` location.
A4.2. `npx shadcn@latest add button`.
A4.3. Confirm Tailwind picks up shadcn's CSS variables.

### A5. Landing page

A5.1. Replace `src/app/page.tsx` with the hero layout:
      - Brand wordmark "AgentClinic"
      - Tagline: "A wellness clinic for AI agents recovering from
        their humans."
      - 1–2 lines of clinical-but-winking sub-copy
      - Primary CTA: shadcn `Button` linking to `/sign-in`
      - Secondary CTA: ghost `Button` linking to `/therapies`
      - Footer with one line of fine print
A5.2. Update `src/app/layout.tsx` metadata: `title`, `description`,
      theme color.
A5.3. Set background, typography, and accent token in
      `src/app/globals.css` to match the whimsical-clinical brand.

### A6. Documentation (PR A scope)

A6.1. Rewrite `README.md` with:
      - One-paragraph description (link to `specs/mission.md`).
      - Prerequisites: Node 20, npm.
      - Install: `npm install`.
      - Dev: `npm run dev`.
      - Lint / format: `npm run lint`, `npm run format:check`.
      - Pointer to `specs/` for the constitution.
A6.2. Note in the README that DB and tests arrive in PR B.

### A7. Verify & open PR A

A7.1. Run: `npm install`, `npm run lint`, `npm run format:check`,
      `npm run build`. All exit 0.
A7.2. Manually load `/`; eyeball the hero on a wide viewport.
A7.3. Run the PR A checklist in `validation.md`.
A7.4. Group commits by area (scaffold, gitignore, tooling, shadcn,
      landing, docs).
A7.5. Open PR A targeting `2026-05-15-foundation`. Link to this file.

---

## PR B — Data & tests

PR B branches from `2026-05-15-foundation-ui` *after* PR A is merged
into the integration branch.

### B1. Pre-flight

B1.1. Pull merged `2026-05-15-foundation` into local.
B1.2. Create child branch `2026-05-15-foundation-data`.

### B2. Prisma + SQLite wiring

B2.1. Install `prisma` (dev) and `@prisma/client`.
B2.2. `npx prisma init --datasource-provider sqlite` (creates
      `prisma/schema.prisma` and `.env`).
B2.3. Set `DATABASE_URL="file:./dev.db"` in `.env`.
B2.4. Commit `.env.example` with the same value.
B2.5. Replace generated `schema.prisma` with the minimal `User`
      model from `requirements.md` (`Role` enum, `User` model).
B2.6. Run `npx prisma migrate dev --name init`. Commit the generated
      `prisma/migrations/<timestamp>_init/` directory.
B2.7. Confirm `prisma/dev.db` is **not** staged (gitignored).

### B3. Prisma client singleton

B3.1. Create `src/lib/db.server.ts` exporting a `PrismaClient`
      singleton with the dev hot-reload guard pattern.
B3.2. Add npm scripts: `db:generate`, `db:migrate`, `db:studio`,
      `db:reset`, `postinstall` → `prisma generate`.

### B4. Vitest skeleton

B4.1. Install `vitest` and `@vitest/ui`.
B4.2. Add `vitest.config.ts` with `@/*` path alias support.
B4.3. Add `src/lib/__tests__/smoke.test.ts` with one passing
      assertion.
B4.4. Add `test` and `test:watch` npm scripts.

### B5. Playwright skeleton

B5.1. `npm init playwright@latest` — TS defaults, tests in `e2e/`.
B5.2. Set `webServer` in `playwright.config.ts` to run
      `npm run build && npm run start` for stability.
B5.3. Add `e2e/landing.spec.ts`: visit `/`, assert the hero
      heading is visible.
B5.4. Add `test:e2e` npm script.

### B6. Documentation (PR B scope)

B6.1. Add to `README.md`:
      - DB section: `npm run db:migrate`, `npm run db:studio`,
        `npm run db:reset`, where `dev.db` lives.
      - Test section: `npm test`, `npm run test:e2e`, one-time
        `npx playwright install`.
      - Note that the `User` model has no auth fields yet (Phase 2).

### B7. Verify & open PR B

B7.1. Run, in order: `npm install`, `npm run lint`,
      `npm run format:check`, `npm test`, `npm run build`,
      `npm run test:e2e`. All exit 0.
B7.2. Run `npx prisma validate` and `npx prisma generate`.
B7.3. Confirm `git status` is clean — no `.env`, no `*.db`.
B7.4. Run the PR B checklist in `validation.md`.
B7.5. Group commits by area (prisma schema, migration, client,
      vitest, playwright, docs).
B7.6. Open PR B targeting `2026-05-15-foundation`. Link to this file
      and call out the dependency on PR A.

---

## After both PRs merge

- Merge `2026-05-15-foundation` to `main`.
- Tag the merge commit `phase-0` for course/demo navigation.
- Open the spec dir for the next roadmap phase (Phase 1 — Data model
  & seed) on a fresh dated branch.
