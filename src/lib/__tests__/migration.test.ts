// Exercises the initial migration end-to-end: spin up a fresh PrismaClient
// against the same SQLite file, write a User row, read it back, and clean up.
//
// We import the generated client directly (not src/lib/db.server.ts) because
// the singleton is gated by `import 'server-only'`, which is meant for Next.js
// request scopes, not test runners.

import 'dotenv/config'

import { afterAll, beforeAll, expect, it } from 'vitest'

import { PrismaClient } from '@/generated/prisma/client'

const db = new PrismaClient()
const TEST_EMAIL = `migration-smoke+${Date.now()}@agentclinic.local`

beforeAll(async () => {
  await db.user.deleteMany({ where: { email: TEST_EMAIL } })
})

afterAll(async () => {
  await db.user.deleteMany({ where: { email: TEST_EMAIL } })
  await db.$disconnect()
})

it('creates and reads a User row through the migrated schema', async () => {
  const created = await db.user.create({
    data: { email: TEST_EMAIL, name: 'Migration Smoke', role: 'agent' },
  })
  expect(created.id).toMatch(/^c[a-z0-9]+$/) // cuid()
  expect(created.role).toBe('agent')
  expect(created.name).toBe('Migration Smoke')
  expect(created.passwordHash).toBeNull()

  const found = await db.user.findUnique({ where: { email: TEST_EMAIL } })
  expect(found?.id).toBe(created.id)
})
