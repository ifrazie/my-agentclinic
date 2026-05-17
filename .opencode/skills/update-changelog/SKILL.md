---
name: update-changelog
description: Updates CHANGELOG.md from git history before a merge. USE ONLY when the user explicitly says "update changelog", "/update-changelog", or "update the changelog before merging". Do NOT auto-trigger on commit, merge, or PR commands. Do NOT run on every session start. This is a manual, project-local skill that maintains a Keep a Changelog–style file at the repo root, grouped by author date.
---

# Update Changelog

Maintain `CHANGELOG.md` at the repo root from git history.

## When to use

**Only** when the user explicitly invokes this skill. Trigger phrases:

- "update changelog"
- "update the changelog"
- "/update-changelog"
- "run update-changelog before merging"

If the user runs `git merge`, opens a PR, or commits without using
one of those phrases, **do not** silently run this skill. The whole
point is that it is a deliberate pre-merge step the human controls.

## Conventions (locked in for this repo)

- **Format:** Keep a Changelog 1.1.0 style with `Added` / `Changed` /
  `Deprecated` / `Removed` / `Fixed` / `Security` subheadings under
  each date.
- **Granularity:** one bullet per non-merge commit.
- **Bullet content:** the commit subject only, with the
  `type(scope):` prefix stripped and the first letter capitalized.
  No SHAs, no author names, no body text.
- **Dates:** author date in `YYYY-MM-DD` (the local timezone of the
  machine running the skill).
- **Order:** date sections in reverse chronological order
  (newest first). Within a date, bullets are reverse chronological
  too (newest commit on top).
- **Scope on update:** commits reachable from `HEAD` but not from
  the merge target (default: `main`). Skip merge commits with
  `--no-merges`.
- **Scope on bootstrap:** if `CHANGELOG.md` does not exist, scan the
  full history (`git log --all --no-merges`).

## Category mapping

| Commit prefix | Section |
| --- | --- |
| `feat:` / `feat(scope):` | Added |
| `fix:` / `fix(scope):` | Fixed |
| `perf:` | Changed |
| `refactor:` | Changed |
| `chore:` | Changed |
| `docs:` | Changed |
| `test:` | Changed |
| `style:` | Changed |
| `build:` | Changed |
| `ci:` | Changed |
| `specs:` (project-specific) | Changed |
| no prefix | Added if first/initial commit, otherwise Changed |
| body contains `BREAKING CHANGE:` | Move to **Removed** or
**Changed** and prepend the bullet with `**Breaking:**` |

If you encounter a prefix not on this table, ask the user which
section it belongs in and add the rule to this skill in the same PR.

## Subject normalization

Given a raw commit subject like
`feat(phase-0): add shadcn/ui baseline with Button primitive`:

1. Strip the `type(scope):` prefix → `add shadcn/ui baseline with
   Button primitive`.
2. Trim leading/trailing whitespace.
3. Uppercase the first letter → `Add shadcn/ui baseline with Button
   primitive`.
4. Do **not** rewrite the rest. Keep the author's voice, terminology,
   and capitalization for proper nouns.

## Workflow

### 1. Confirm trigger

Verify the user explicitly invoked this skill (see "When to use").
If they didn't, stop and ask what they want.

### 2. Determine merge target

Default to `main`. If the current branch is already on a phase
integration branch (e.g. `2026-05-15-foundation` for child branches
like `2026-05-15-foundation-data`), the target is that integration
branch instead. When ambiguous, ask:

> "Generate the new entries against `main` or against the
> integration branch `<name>`?"

### 3. Detect bootstrap vs update

```bash
test -f CHANGELOG.md && echo update || echo bootstrap
```

- **Bootstrap** (`CHANGELOG.md` missing): scan full history.
- **Update** (`CHANGELOG.md` exists): scan commits ahead of the
  merge target only.

### 4. Pull commits

**Bootstrap:**

```bash
git log --all --no-merges --reverse --date=short \
  --pretty=format:'%ad|%H|%s'
```

**Update** (replace `<target>` with the branch from step 2):

```bash
git log <target>..HEAD --no-merges --reverse --date=short \
  --pretty=format:'%ad|%H|%s'
```

The `|` separator is robust enough for commit subjects that don't
contain pipe characters. If a subject does, fall back to a NUL
separator (`-z` plus a custom format) and parse accordingly.

### 5. Categorize and group

For each commit:

1. Apply the prefix → section mapping.
2. Normalize the subject.
3. Bucket by author date.

Within a date bucket, preserve reverse-chronological order
(newest first).

### 6. Merge into existing file

When updating (not bootstrapping):

- For dates that already have a section in `CHANGELOG.md`, append
  the new bullets at the **top** of the matching subsection
  (newest first) without disturbing existing bullets.
- For dates that don't have a section, insert a new `## YYYY-MM-DD`
  block above the most recent existing date section.
- Never reorder, rephrase, or delete existing bullets. They are the
  historical record.

### 7. Idempotency check

Re-run the data-gathering step in a dry mode after writing. If the
diff between the planned bullets and what's now in `CHANGELOG.md`
is empty, the update is idempotent. If not, surface the discrepancy
and stop.

### 8. Show the diff and stop

Show the user the `git diff CHANGELOG.md` and stop. **Do not commit
on their behalf**, do not stage other files, do not amend. They will
review and commit as part of the merge prep.

## Bootstrap output template

```markdown
# Changelog

All notable changes to <project name> are tracked here, grouped by
date.

The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Entries are
maintained by the [`update-changelog`](.opencode/skills/update-changelog/SKILL.md)
skill, which is invoked manually before merging.

## YYYY-MM-DD

### Added

- ...

### Changed

- ...

### Fixed

- ...
```

Omit empty subsections — if there are no `Fixed` entries on a date,
don't emit the `### Fixed` heading.

## Edge cases

- **Reverts (`Revert "..."`)**: file under `Changed` with the
  prefix `**Revert:**` and the original subject in quotes.
- **Squash merges**: treat the squash commit's subject the same as
  any other; do not crack it open into its constituent commits.
- **No new commits since target**: print "Nothing to add — branch
  has no new commits ahead of `<target>`." and exit without
  modifying the file.
- **Branch hasn't diverged from target**: same as above.
- **Multiple authors on one date**: do not group by author. Author
  is irrelevant to the changelog.

## Verification before merge

Before marking the skill done, confirm:

1. `CHANGELOG.md` parses as valid Markdown (no broken headings).
2. Date headings are in `## YYYY-MM-DD` form, descending.
3. Each subsection (`### Added`, etc.) appears at most once per date.
4. No bullet has an unstripped `feat:` / `fix:` / etc. prefix.
5. No commits are listed twice.

If any check fails, stop and surface the failure to the user.

## Failure modes to avoid

- Running on every commit or merge — this skill is **manual only**.
- Rewriting old entries to match new conventions. The historical
  record is immutable.
- Editorializing bullets. The bullet is the commit author's subject,
  normalized — not your interpretation of it.
- Committing the change yourself. The user reviews and commits.
- Adding bullets for merge commits. They duplicate the underlying
  feature commits.
