// AgentClinic — Prisma client singleton.
//
// Server-only. Imports from this file MUST NOT appear in Client
// Components. The `.server.ts` suffix and the `import 'server-only'`
// guard are belt-and-braces protection.
//
// In development, Next.js hot-reloads server modules on every change,
// which would otherwise leak a new PrismaClient (and SQLite handle)
// per HMR cycle. We stash one instance on `globalThis` and reuse it.
//
// SQLite path: we resolve `prisma/dev.db` to an absolute filesystem
// path here rather than relying on the `file:./dev.db` shape in
// `.env`. The Prisma CLI resolves relative SQLite URLs against the
// schema directory, while the Next.js RSC runtime resolves them
// against an internal cwd that differs from the project root. The
// only path that works in every context is an absolute one.

import 'server-only'
import path from 'node:path'

import { PrismaClient } from '@/generated/prisma/client'

declare global {
  var __agentclinic_prisma__: PrismaClient | undefined
}

const dbAbsolutePath = path.resolve(process.cwd(), 'prisma', 'dev.db')
const dbUrl = `file:${dbAbsolutePath}`

export const db: PrismaClient =
  globalThis.__agentclinic_prisma__ ??
  new PrismaClient({ datasourceUrl: dbUrl })

if (process.env.NODE_ENV !== 'production') {
  globalThis.__agentclinic_prisma__ = db
}
