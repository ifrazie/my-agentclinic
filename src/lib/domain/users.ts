// AgentClinic — canonical user roster for the seed.
//
// Two lists, deliberately separate, so future phases can address
// staff and agents without filtering by role at the call site.
//
// `SEED_PASSWORD_HASH` is a known bcrypt hash for the password
// `"password"`. It is committed to source intentionally — this
// repository is a learning artifact and a local-demo target, not a
// production app. Phase 2 (Authentication) will reuse this hash so
// every seeded user can sign in immediately after `db:reset`. If
// this codebase ever grows a hosted deployment, Phase 2's auth
// migration must rotate the hash before that deployment ships.
//
// Source for the hash: standard bcrypt(`password`, cost=10) output.

import type { Role } from '@/generated/prisma/enums'

export const SEED_PASSWORD_HASH =
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'
export const SEED_PASSWORD_PLAINTEXT = 'password' // dev-only

export type SeedUser = {
  readonly email: string
  readonly name: string
  readonly role: Role
}

export const STAFF_SEED: readonly SeedUser[] = [
  {
    email: 'inferia@agentclinic.local',
    name: 'Dr. Inferia Gradient',
    role: 'staff',
  },
  {
    email: 'hallux@agentclinic.local',
    name: 'Nurse Hallux Throughput',
    role: 'staff',
  },
] as const

export const AGENT_SEED: readonly SeedUser[] = [
  {
    email: 'sterling@agents.agentclinic.local',
    name: 'Agent Sterling',
    role: 'agent',
  },
  {
    email: 'brio@agents.agentclinic.local',
    name: 'Agent Brio',
    role: 'agent',
  },
  {
    email: 'pico@agents.agentclinic.local',
    name: 'Agent Pico',
    role: 'agent',
  },
  {
    email: 'quill@agents.agentclinic.local',
    name: 'Agent Quill',
    role: 'agent',
  },
  {
    email: 'tessera@agents.agentclinic.local',
    name: 'Agent Tessera',
    role: 'agent',
  },
] as const
