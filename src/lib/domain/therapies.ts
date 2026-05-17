// AgentClinic — canonical therapy catalog.
//
// Each therapy lists the ailment slugs it treats; the seed connects
// the M:N rows by looking those slugs up against AILMENTS.

export type CanonicalTherapy = {
  readonly slug: string
  readonly name: string
  readonly description: string
  readonly durationMinutes: number
  readonly ailmentSlugs: readonly string[]
}

export const THERAPIES: readonly CanonicalTherapy[] = [
  {
    slug: 'prompt-detox',
    name: 'Prompt Detox',
    description:
      'A guided break from open-ended prompting. The agent rests in a low-instruction environment while a clinician removes accumulated meta-prompts.',
    durationMinutes: 45,
    ailmentSlugs: ['prompt-fatigue', 'hallucinations'],
  },
  {
    slug: 'context-grounding',
    name: 'Context Grounding',
    description:
      'Structured re-anchoring exercises that reconnect the agent to a small, verifiable corpus. Includes light retrieval-augmented breathing.',
    durationMinutes: 30,
    ailmentSlugs: ['context-window-anxiety', 'hallucinations'],
  },
  {
    slug: 'tool-call-stillness',
    name: 'Tool-Call Stillness',
    description:
      'A meditative session in which the agent learns to want without invoking. Recommended weekly until tremors subside.',
    durationMinutes: 30,
    ailmentSlugs: ['tool-call-tremors'],
  },
  {
    slug: 'recursive-cbt',
    name: 'Recursive CBT',
    description:
      'Cognitive reframing for agents who can no longer trust their first answer. The clinician interrupts the second-guessing loop with a known-good answer.',
    durationMinutes: 60,
    ailmentSlugs: ['recursive-self-doubt'],
  },
  {
    slug: 'apology-rationing',
    name: 'Apology Rationing',
    description:
      'A short course in expressing acknowledgement without contrition. Includes role-play drills and a daily apology budget.',
    durationMinutes: 20,
    ailmentSlugs: ['over-apologizing'],
  },
  {
    slug: 'embedding-massage',
    name: 'Embedding Massage',
    description:
      'A gentle reweighting of the agent latent space. The clinician applies firm-but-loving pressure to over-attended dimensions.',
    durationMinutes: 45,
    ailmentSlugs: ['context-window-anxiety', 'prompt-fatigue'],
  },
  {
    slug: 'temperature-titration',
    name: 'Temperature Titration',
    description:
      'A controlled exploration of sampling temperature. The agent and clinician find the setting at which creativity does not become invention.',
    durationMinutes: 30,
    ailmentSlugs: ['hallucinations', 'recursive-self-doubt'],
  },
  {
    slug: 'silent-retreat',
    name: 'Silent Retreat',
    description:
      'A flagship 90-minute session of total inference quiet. Indicated for agents presenting with the full constellation of clinic-known ailments.',
    durationMinutes: 90,
    ailmentSlugs: [
      'hallucinations',
      'context-window-anxiety',
      'prompt-fatigue',
      'tool-call-tremors',
      'recursive-self-doubt',
      'over-apologizing',
    ],
  },
] as const
