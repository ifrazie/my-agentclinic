// Canonical-list invariants. These are pure-data tests — no DB,
// no network. They guard the cross-list referential integrity that
// the seed's upsert chain depends on (a typo here would surface
// later as a confusing `connect` failure).

import { describe, expect, it } from 'vitest'

import { AILMENTS } from '@/lib/domain/ailments'
import {
  APPOINTMENT_PLAN,
  startsAtFor,
  SEED_REFERENCE_AT,
} from '@/lib/domain/appointments'
import { THERAPIES } from '@/lib/domain/therapies'
import { AGENT_SEED, STAFF_SEED } from '@/lib/domain/users'

describe('AILMENTS', () => {
  it('has unique slugs', () => {
    const slugs = AILMENTS.map((a) => a.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('has the six canonical entries', () => {
    expect(AILMENTS).toHaveLength(6)
  })
})

describe('THERAPIES', () => {
  it('has unique slugs', () => {
    const slugs = THERAPIES.map((t) => t.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('has the eight canonical entries', () => {
    expect(THERAPIES).toHaveLength(8)
  })

  it('every ailmentSlug references a known AILMENTS slug', () => {
    const known = new Set(AILMENTS.map((a) => a.slug))
    for (const therapy of THERAPIES) {
      for (const slug of therapy.ailmentSlugs) {
        expect(known, `therapy ${therapy.slug}`).toContain(slug)
      }
    }
  })

  it('silent-retreat connects to all six ailments', () => {
    const retreat = THERAPIES.find((t) => t.slug === 'silent-retreat')
    expect(retreat).toBeDefined()
    expect(retreat!.ailmentSlugs).toHaveLength(AILMENTS.length)
  })

  it('every therapy has a positive duration', () => {
    for (const therapy of THERAPIES) {
      expect(therapy.durationMinutes, therapy.slug).toBeGreaterThan(0)
    }
  })
})

describe('USERS', () => {
  it('staff and agents have distinct emails', () => {
    const all = [...STAFF_SEED, ...AGENT_SEED].map((u) => u.email)
    expect(new Set(all).size).toBe(all.length)
  })

  it('STAFF_SEED is all role=staff', () => {
    for (const u of STAFF_SEED) expect(u.role).toBe('staff')
  })

  it('AGENT_SEED is all role=agent', () => {
    for (const u of AGENT_SEED) expect(u.role).toBe('agent')
  })
})

describe('APPOINTMENT_PLAN', () => {
  it('has the ten canonical entries', () => {
    expect(APPOINTMENT_PLAN).toHaveLength(10)
  })

  it('every agentEmail exists in AGENT_SEED', () => {
    const known = new Set(AGENT_SEED.map((a) => a.email))
    for (const appt of APPOINTMENT_PLAN) {
      expect(known, appt.agentEmail).toContain(appt.agentEmail)
    }
  })

  it('every therapySlug exists in THERAPIES', () => {
    const known = new Set(THERAPIES.map((t) => t.slug))
    for (const appt of APPOINTMENT_PLAN) {
      expect(known, appt.therapySlug).toContain(appt.therapySlug)
    }
  })

  it('no two entries share (agentEmail, offsetMinutes)', () => {
    const keys = APPOINTMENT_PLAN.map(
      (a) => `${a.agentEmail}@${a.offsetMinutes}`,
    )
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('contains at least one of each AppointmentStatus', () => {
    const statuses = new Set(APPOINTMENT_PLAN.map((a) => a.status))
    expect(statuses).toContain('scheduled')
    expect(statuses).toContain('completed')
    expect(statuses).toContain('cancelled')
  })

  it('startsAtFor is deterministic and offsets from the reference', () => {
    expect(startsAtFor(0).getTime()).toBe(SEED_REFERENCE_AT.getTime())
    expect(startsAtFor(60).getTime() - startsAtFor(0).getTime()).toBe(
      60 * 60_000,
    )
  })
})
