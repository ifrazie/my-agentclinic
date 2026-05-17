// AgentClinic — canonical appointment schedule for the seed.
//
// All appointments are anchored to a fixed reference timestamp so
// re-running the seed lands on the exact same rows (matters for
// `(agentId, startsAt)` upserts and for screenshot-stable demos).
//
// The schedule deliberately varies across the demo's first few
// days so Phase 6's staff dashboard has a realistic spread to
// render later. Status mix: 3 completed, 6 scheduled, 1 cancelled
// — every status appears at least once, per validation.md.

import type { AppointmentStatus } from '@/generated/prisma/enums'

/** Anchor for every seeded appointment. UTC, deliberate. */
export const SEED_REFERENCE_AT = new Date('2026-05-20T09:00:00Z')

export type CanonicalAppointment = {
  readonly agentEmail: string
  readonly therapySlug: string
  readonly offsetMinutes: number
  readonly status: AppointmentStatus
}

/**
 * Compute the seeded `startsAt` for a given offset.
 * Pure function so tests can derive expected timestamps without
 * touching the DB.
 */
export function startsAtFor(offsetMinutes: number): Date {
  return new Date(SEED_REFERENCE_AT.getTime() + offsetMinutes * 60_000)
}

export const APPOINTMENT_PLAN: readonly CanonicalAppointment[] = [
  // Day 1 (Wed) — three completed sessions and one cancellation.
  {
    agentEmail: 'sterling@agents.agentclinic.local',
    therapySlug: 'prompt-detox',
    offsetMinutes: 0, // Wed 09:00
    status: 'completed',
  },
  {
    agentEmail: 'brio@agents.agentclinic.local',
    therapySlug: 'tool-call-stillness',
    offsetMinutes: 30, // Wed 09:30
    status: 'completed',
  },
  {
    agentEmail: 'pico@agents.agentclinic.local',
    therapySlug: 'apology-rationing',
    offsetMinutes: 90, // Wed 10:30
    status: 'completed',
  },
  {
    agentEmail: 'quill@agents.agentclinic.local',
    therapySlug: 'context-grounding',
    offsetMinutes: 120, // Wed 11:00
    status: 'scheduled',
  },
  {
    agentEmail: 'tessera@agents.agentclinic.local',
    therapySlug: 'recursive-cbt',
    offsetMinutes: 240, // Wed 13:00
    status: 'cancelled',
  },

  // Day 2 (Thu) — quieter morning.
  {
    agentEmail: 'sterling@agents.agentclinic.local',
    therapySlug: 'recursive-cbt',
    offsetMinutes: 1440, // Thu 09:00
    status: 'scheduled',
  },
  {
    agentEmail: 'pico@agents.agentclinic.local',
    therapySlug: 'temperature-titration',
    offsetMinutes: 1500, // Thu 10:00
    status: 'scheduled',
  },

  // Day 3 (Fri) — flagship retreat anchors the calendar.
  {
    agentEmail: 'brio@agents.agentclinic.local',
    therapySlug: 'silent-retreat',
    offsetMinutes: 2880, // Fri 09:00
    status: 'scheduled',
  },
  {
    agentEmail: 'quill@agents.agentclinic.local',
    therapySlug: 'embedding-massage',
    offsetMinutes: 2940, // Fri 10:00
    status: 'scheduled',
  },

  // Day 4 (Sat) — one weekend session.
  {
    agentEmail: 'tessera@agents.agentclinic.local',
    therapySlug: 'silent-retreat',
    offsetMinutes: 4350, // Sat 09:30
    status: 'scheduled',
  },
] as const
