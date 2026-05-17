---
name: spec-kickoff
description: Kicks off a new feature spec. Creates a working branch, asks the user for the feature definition, and scaffolds a dated spec directory under `specs/` containing `requirements.md`, `plan.md`, and `validation.md`. USE ONLY when the user explicitly says "spec kickoff", "/spec-kickoff", "kick off a spec", "start a new spec", or "scaffold a spec". Do NOT auto-trigger on the words "feature", "plan", "branch", or "spec" alone. Stops before committing — the user reviews and commits.
---

# Spec Kickoff

Scaffold the artifacts a new phase / feature needs to start work:
a branch, a dated spec directory, and three opinionated files
(`requirements.md`, `plan.md`, `validation.md`).

## When to use

**Only** when the user explicitly invokes this skill. Trigger phrases:

- "spec kickoff"
- "/spec-kickoff"
- "kick off a spec"
- "start a new spec"
- "scaffold a spec for ..."

If the user just says "let's plan a feature" or "make a branch", **do
not** silently run this skill. Confirm intent first. The point of
this skill is that it deliberately blocks on a short Q&A so the spec
captures the user's actual decisions, not the agent's guesses.

## Constitutional references

This skill operates against three files that define the project's
shape. Re-read them every invocation before drafting:

- `specs/mission.md` — what AgentClinic is, who it serves, what
  success looks like, what's out of scope.
- `specs/tech-stack.md` — language, framework, data layer, UI,
  testing, conventions (`*.server.ts`, `src/lib/`, single Prisma
  client).
- `specs/roadmap.md` — the phase ordering and the "Done when" gate
  for each phase.

Every spec scaffolded by this skill must cite the relevant phase in
`roadmap.md` and respect the constraints from `mission.md` and
`tech-stack.md`.

## Conventions (locked in for this repo)

- **Spec directory:** `specs/YYYY-MM-DD-<feature-slug>/` where
  `YYYY-MM-DD` is today's date in the local timezone of the machine
  running the skill. Matches existing entries
  (`specs/2026-05-15-foundation`, `specs/2026-05-17-data-model-and-seed`).
- **Branch name:** `<feature-slug>` — no date prefix. Matches the
  existing convention (`data-model-and-seed`, not
  `2026-05-17-data-model-and-seed`).
- **Feature slug:** lowercase, hyphenated, ASCII; derived from the
  feature name the user gives. No leading numbers, no trailing
  hyphens. Example: "Booking appointments" → `booking-appointments`.
- **Three files, always:** `requirements.md`, `plan.md`,
  `validation.md`. Even if a section ends up brief, all three exist
  so future phases can rely on the shape.
- **Voice:** match the existing specs — direct, opinionated, second
  person discouraged. No marketing language; this is engineering
  documentation.

## Workflow

### 1. Confirm trigger

Verify the user explicitly invoked this skill (see "When to use").
If they didn't, stop and ask what they want.

### 2. Pre-flight checks

```bash
git rev-parse --is-inside-work-tree
git status --porcelain
git rev-parse --abbrev-ref HEAD
```

- Must be inside a git repo. If not, abort and tell the user.
- If `git status --porcelain` is non-empty, **stop** and ask the user
  whether to stash, commit, or cancel. Never silently mix
  uncommitted work into a fresh branch.
- Note the current branch — we'll branch off it (typically `main`).

### 3. Ask the user for the feature spec

Ask in **one consolidated message**, not a drip-feed. The questions:

1. **Feature name** (e.g. "Booking appointments", "Staff dashboard").
   The skill derives the slug from this; confirm the derived slug
   back to the user.
2. **Roadmap phase** — which phase in `specs/roadmap.md` does this
   correspond to (e.g. "Phase 5 — Booking appointments")? If the
   feature isn't on the roadmap, the user must explicitly say so;
   that's a flag to revisit the roadmap separately.
3. **One-paragraph scope** — what ships in this phase, in plain
   prose. The skill expands this into the `Scope` section of
   `requirements.md`.
4. **In scope (bulleted)** — concrete deliverables.
5. **Out of scope** — what the user is explicitly *not* doing this
   phase. Cite which later phase owns each deferred item where
   possible.
6. **Key decisions already made** — anything that should not be
   reopened (data model choices, library choices, naming, etc.).
   These become the `Decisions` table in `requirements.md`.
7. **Open questions** — the user's known unknowns. These become the
   `Open questions` list; do not invent answers.
8. **Branch base** — branch off the current branch (default), or
   off a different branch (e.g. an integration branch)? Default to
   the branch detected in step 2.
9. **PR shape** — single PR or multiple stacked PRs? Default: single
   PR. Used to size `plan.md`'s task groups.

If the user gives a partial answer (e.g. only the feature name), ask
the remaining questions before generating files. **Do not** fill in
gaps from your own assumptions.

### 4. Compute names and date

```bash
date +%Y-%m-%d                          # YYYY-MM-DD, local timezone
```

- `SPEC_DATE` = output of the above.
- `FEATURE_SLUG` = sanitized slug from the feature name. Show the
  user the derived value before creating anything.
- `SPEC_DIR` = `specs/${SPEC_DATE}-${FEATURE_SLUG}`.
- `BRANCH` = `${FEATURE_SLUG}`.

If `SPEC_DIR` already exists, **stop**. Do not overwrite. Ask the
user whether to pick a new slug, append a suffix, or cancel.

If `BRANCH` already exists locally or on `origin`, **stop**. Same
question.

### 5. Create the branch

```bash
git switch -c "${BRANCH}"
```

Branch off the base chosen in step 3. Do **not** push to remote in
this skill — pushing is the user's call when they're ready.

### 6. Write the three files

Create `${SPEC_DIR}/` and write the three files using the templates
below. Substitute placeholders (`<FEATURE_NAME>`, `<PHASE>`,
`<BRANCH>`, etc.) from the user's answers.

Each file must reference `specs/mission.md`, `specs/tech-stack.md`,
and `specs/roadmap.md` at the top of `requirements.md` so future
readers can chain back to the constitution.

### 7. Show the diff and stop

```bash
git status
ls "${SPEC_DIR}"
```

Print the three files' paths and a one-line summary of each. **Do
not** commit, do not stage, do not push. The user reviews and
commits as part of starting the phase.

End the skill invocation with a short message:

> Scaffolded `<SPEC_DIR>` on branch `<BRANCH>`. Review and commit
> when ready: `git add <SPEC_DIR> && git commit -m "docs(<slug>):
> scaffold spec"`.

## File templates

The three templates below are starting points. They mirror the shape
of `specs/2026-05-17-data-model-and-seed/`. Fill them with the
user's answers; do not embellish. Where the user gave no input,
leave a `TODO:` line — the user will know what to fill in.

### `requirements.md`

```markdown
# <PHASE> — <FEATURE_NAME>: Requirements

## Scope

<one-paragraph scope from the user>

Reference: `specs/roadmap.md` <PHASE>; `specs/mission.md`;
`specs/tech-stack.md`.

## In scope

- <bullet 1>
- <bullet 2>
- ...

## Out of scope (deferred)

- <item> (<later phase that owns it>)
- ...

## Decisions

| Area | Decision |
| --- | --- |
| Branch | `<BRANCH>` |
| PR shape | <single PR | stacked PRs> |
| <area> | <decision> |

## Constraints from the constitution

- **Mission:** <how this phase preserves the mission's promises>
- **Tech stack:** <which conventions this phase touches —
  `*.server.ts`, `src/lib/`, single Prisma client, etc.>

## Risks

- TODO: surface the risks the user named, plus any obvious ones the
  scope implies. Do not invent risks the user didn't mention; flag
  speculative risks as "potential" so they're easy to challenge.

## Open questions

1. <question 1 — preserve verbatim from the user>
2. ...
```

### `plan.md`

```markdown
# <PHASE> — <FEATURE_NAME>: Plan

<single PR | stacked PRs> off branch `<BRANCH>`. Each numbered
group below ends in a working state — the repo runs and the
previous group's work is verifiable before the next begins.

---

## 1. Pre-flight

1.1. Confirm working tree is clean on `<BRANCH>`.
1.2. Pull latest `<base branch>` into the branch; resolve drift.
1.3. Re-read `specs/<previous-phase>/requirements.md` (if any) to
     confirm the starting point.
1.4. TODO: list any phase-specific pre-flight steps.

## 2. <First task group — name it>

2.1. ...
2.2. ...

## 3. <Second task group>

3.1. ...

## N. Verify & open PR

N.1. Run, on a clean checkout, the full validation sequence from
     `validation.md`.
N.2. `git status` is clean — no `.env`, no `*.db`, no journal files.
N.3. Walk through `validation.md` end to end.
N.4. Open PR titled "<PHASE> — <FEATURE_NAME>" targeting
     `<base branch>`. Link to this spec directory and to
     `specs/roadmap.md` <PHASE>.

---

## After PR merges

- TODO: tag, follow-up phases, anything inherited by the next spec.
```

The number of task groups is governed by the user's "PR shape"
answer: a single PR usually wants 5–8 groups; stacked PRs want one
plan per stack with explicit handoff points between them. **Do
not** invent task groups the user didn't request — leave numbered
placeholders and let the user fill them in if scope is unclear.

### `validation.md`

```markdown
# <PHASE> — <FEATURE_NAME>: Validation

<single PR | stacked PRs> off branch `<BRANCH>`. The phase is
mergeable to `<base branch>` only when every gate below passes on
a clean checkout.

---

## Cold start

```bash
npm install
npm run db:reset      # if the phase touches data
npm run dev
```

- TODO: spell out what the user should see when this works.

## <Domain-specific gate, e.g. "Schema & migrations">

```bash
# commands the user runs
```

- TODO: bullet the observable outcomes.

## Unit tests

```bash
npm test
```

- All Vitest suites pass, including any new ones added this phase.
- Previous phases' tests still pass.

## End-to-end tests

```bash
npm run test:e2e
```

- TODO: list which Playwright specs must pass; note any new ones
  this phase adds.

## Build

```bash
npm run build
```

- Completes with no TypeScript or ESLint errors.

## Repository hygiene

- `git status` is clean after the full sequence above.
- `.env` is **not** tracked.
- `prisma/dev.db` and journal files are **not** tracked.
- TODO: any phase-specific files that must (or must not) appear.

## Documentation

- TODO: README updates, new sections, links from the PR description.

## <PHASE> done-when

- Branch `<BRANCH>` passes the **full** sequence on a clean
  checkout:
  ```bash
  npm install
  npm run lint
  npm run format:check
  npm test
  npm run build
  npm run test:e2e
  ```
- PR merged into `<base branch>`.
- No tasks from `plan.md` were silently skipped; deviations are
  called out in the PR description with a reason.
```

## Edge cases

- **Working tree dirty:** stop in step 2; ask before doing anything
  destructive.
- **Already on a feature branch (not `main`):** ask whether to
  branch off the current branch or off `main`. Default to the
  current branch since the user is the source of truth.
- **Slug collision:** if the spec directory or branch already
  exists, stop and ask. Never overwrite a spec directory.
- **User can't answer all the questions yet:** scaffold what they
  *can* answer; insert `TODO:` for the rest. A spec with honest
  TODOs is more useful than one with invented detail.
- **Feature isn't on the roadmap:** flag this clearly to the user.
  The spec is still scaffolded, but `requirements.md`'s reference
  line should say `not currently on specs/roadmap.md` so the
  mismatch is visible at review.

## Verification before stopping

Before handing back to the user, confirm:

1. The working tree shows exactly three new files, all under
   `${SPEC_DIR}`.
2. No files outside `${SPEC_DIR}` were modified by this skill
   (the branch creation aside).
3. The current branch is `${BRANCH}`.
4. Each of the three files starts with the correct H1 heading.
5. Every cross-reference in the files (`specs/roadmap.md`,
   `specs/mission.md`, `specs/tech-stack.md`) points to a file that
   actually exists.

If any check fails, surface it to the user and offer to fix it
before they commit.

## Failure modes to avoid

- **Generating files without asking the user the questions in step
  3.** This skill exists *because* spec quality depends on the
  user's answers. Skipping the Q&A defeats it.
- **Inventing decisions, risks, or open questions** the user didn't
  raise. Use `TODO:` placeholders instead.
- **Committing on the user's behalf.** Same posture as
  `update-changelog`: scaffold, stop, hand back.
- **Pushing the branch.** The user decides when the branch goes
  remote.
- **Editing `mission.md`, `tech-stack.md`, or `roadmap.md`.** This
  skill *reads* them; it never writes them. Roadmap updates are a
  separate, deliberate change.
- **Date drift.** Always use today's local date for the directory
  name. Do not reuse a date from another spec, and do not let the
  user pick a date that contradicts `git log` for the branch.
