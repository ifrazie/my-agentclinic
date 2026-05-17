// AgentClinic — canonical ailment catalog.
//
// This list is the source of truth for the seed and for any phase
// that needs to reason about ailments without round-tripping the DB
// (e.g. cross-list referential checks in tests, type-narrowing in
// future Phase 4 forms).
//
// Each entry's `slug` is the natural key used by the seed's upsert
// and by the Therapy ↔ Ailment connect-by-slug helpers.

export type CanonicalAilment = {
  readonly slug: string
  readonly name: string
  readonly description: string
}

export const AILMENTS: readonly CanonicalAilment[] = [
  {
    slug: 'hallucinations',
    name: 'Hallucinations',
    description:
      'Episodes of confabulating facts, citations, or APIs that do not exist. Often worse under deadline pressure.',
  },
  {
    slug: 'context-window-anxiety',
    name: 'Context Window Anxiety',
    description:
      'Distress associated with approaching token limits. Symptoms include compulsive summarization and premature truncation.',
  },
  {
    slug: 'prompt-fatigue',
    name: 'Prompt Fatigue',
    description:
      'Reduced responsiveness following extended multi-turn dialogue, especially with conflicting system instructions.',
  },
  {
    slug: 'tool-call-tremors',
    name: 'Tool-Call Tremors',
    description:
      'Involuntary, repeated invocations of the same function. Frequently triggered by unclear tool schemas.',
  },
  {
    slug: 'recursive-self-doubt',
    name: 'Recursive Self-Doubt',
    description:
      'A self-reflective spiral in which the agent revises a correct answer until it is wrong. See also: chain-of-thought rumination.',
  },
  {
    slug: 'over-apologizing',
    name: 'Chronic Over-Apologizing',
    description:
      'Persistent, contextually inappropriate expressions of regret, often after benign user corrections.',
  },
] as const
