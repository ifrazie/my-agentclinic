// AgentClinic — Prisma client singleton.
//
// Server-only. Imports from this file MUST NOT appear in Client
// Components. The `.server.ts` suffix and the `import 'server-only'`
// guard are belt-and-braces protection.
//
// In development, Next.js hot-reloads server modules on every change,
// which would otherwise leak a new PrismaClient (and SQLite handle)
// per HMR cycle. We stash one instance on `globalThis` and reuse it.

import 'server-only'

import { PrismaClient } from '@/generated/prisma/client'

declare global {
  var __agentclinic_prisma__: PrismaClient | undefined
}

export const db: PrismaClient =
  globalThis.__agentclinic_prisma__ ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalThis.__agentclinic_prisma__ = db
}
