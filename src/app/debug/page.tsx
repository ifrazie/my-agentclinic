// AgentClinic — `/debug` page.
//
// A dev-only wiring proof: it lists the seeded therapies straight
// from the database, with no UI polish. The point is to verify that
// the schema, seed, Prisma client singleton, and Server Component
// data path are all hooked up correctly before the real catalog
// (Phase 3) lands.
//
// The route is *publicly registered* but renders 404 in production
// builds via the `isProduction()` guard. There is no auth dependency
// — Phase 2's middleware can't gate this because we want it to also
// 404 *before* a sign-in surface even exists.

import { notFound } from 'next/navigation'

import { db } from '@/lib/db.server'
import { isProduction } from '@/lib/env'

export const dynamic = 'force-dynamic'

export default async function DebugPage() {
  if (isProduction()) {
    notFound()
  }

  const therapies = await db.therapy.findMany({
    orderBy: { name: 'asc' },
  })

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        Seeded therapies
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Dev-only wiring proof. {therapies.length} therapies loaded from{' '}
        <code className="font-mono">prisma.therapy.findMany</code>.
      </p>

      <ul className="divide-border/60 mt-8 divide-y">
        {therapies.map((therapy) => (
          <li key={therapy.id} className="py-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base font-medium">{therapy.name}</h2>
              <span className="text-muted-foreground text-sm tabular-nums">
                {therapy.durationMinutes} min
              </span>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">
              {therapy.description}
            </p>
          </li>
        ))}
      </ul>
    </main>
  )
}
