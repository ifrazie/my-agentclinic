// AgentClinic — deterministic database seed.
//
// Hand-authored seed (no Faker). Every write is an upsert keyed on a
// natural unique field, so re-running this script against an already-
// seeded DB is a no-op. The whole body runs inside a single
// transaction — a partial failure leaves the DB untouched.
//
// Run via:
//   npx prisma db seed              # explicit
//   npm run db:reset                # migrate reset chains seed
//
// See specs/2026-05-17-data-model-and-seed/ for rationale.

import 'dotenv/config'

import { PrismaClient } from '../src/generated/prisma/client'
import { AILMENTS } from '../src/lib/domain/ailments'
import { THERAPIES } from '../src/lib/domain/therapies'
import {
  AGENT_SEED,
  SEED_PASSWORD_HASH,
  STAFF_SEED,
  type SeedUser,
} from '../src/lib/domain/users'
import { APPOINTMENT_PLAN, startsAtFor } from '../src/lib/domain/appointments'

// Self-contained client. We deliberately don't reuse
// src/lib/db.server.ts because that module is gated by
// `import 'server-only'` and is meant for Next.js request scopes,
// not standalone scripts.
const prisma = new PrismaClient()

async function seedAilments(tx: PrismaClient) {
  for (const a of AILMENTS) {
    await tx.ailment.upsert({
      where: { slug: a.slug },
      create: { slug: a.slug, name: a.name, description: a.description },
      update: { name: a.name, description: a.description },
    })
  }
}

async function seedTherapies(tx: PrismaClient) {
  for (const t of THERAPIES) {
    const ailmentConnect = t.ailmentSlugs.map((slug) => ({ slug }))
    await tx.therapy.upsert({
      where: { slug: t.slug },
      create: {
        slug: t.slug,
        name: t.name,
        description: t.description,
        durationMinutes: t.durationMinutes,
        ailments: { connect: ailmentConnect },
      },
      update: {
        name: t.name,
        description: t.description,
        durationMinutes: t.durationMinutes,
        // `set` replaces the join rows wholesale so re-running the
        // seed converges even if the canonical list changes.
        ailments: { set: ailmentConnect },
      },
    })
  }
}

async function seedUsers(tx: PrismaClient, users: readonly SeedUser[]) {
  for (const u of users) {
    await tx.user.upsert({
      where: { email: u.email },
      create: {
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash: SEED_PASSWORD_HASH,
      },
      update: {
        name: u.name,
        role: u.role,
        passwordHash: SEED_PASSWORD_HASH,
      },
    })
  }
}

async function seedAppointments(tx: PrismaClient) {
  for (const appt of APPOINTMENT_PLAN) {
    const agent = await tx.user.findUniqueOrThrow({
      where: { email: appt.agentEmail },
    })
    const therapy = await tx.therapy.findUniqueOrThrow({
      where: { slug: appt.therapySlug },
    })
    const startsAt = startsAtFor(appt.offsetMinutes)

    await tx.appointment.upsert({
      where: {
        agentId_startsAt: { agentId: agent.id, startsAt },
      },
      create: {
        agentId: agent.id,
        therapyId: therapy.id,
        startsAt,
        status: appt.status,
      },
      update: {
        therapyId: therapy.id,
        status: appt.status,
      },
    })
  }
}

async function main() {
  await prisma.$transaction(async (tx) => {
    // Cast: PrismaClient and the transaction client share the same
    // delegate surface for our purposes. The functions above only
    // use methods present on both.
    const txc = tx as unknown as PrismaClient
    await seedAilments(txc)
    await seedTherapies(txc)
    await seedUsers(txc, STAFF_SEED)
    await seedUsers(txc, AGENT_SEED)
    await seedAppointments(txc)
  })

  const [ailments, therapies, users, appointments] = await Promise.all([
    prisma.ailment.count(),
    prisma.therapy.count(),
    prisma.user.count(),
    prisma.appointment.count(),
  ])

  console.log(
    `Seeded ${ailments} ailments, ${therapies} therapies, ${users} users, ${appointments} appointments`,
  )
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
