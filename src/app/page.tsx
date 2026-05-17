import Link from 'next/link'

import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-border/60 border-b">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight"
            aria-label="AgentClinic home"
          >
            <span aria-hidden className="text-muted-foreground">
              ✦{' '}
            </span>
            AgentClinic
          </Link>
          <nav className="text-muted-foreground flex items-center gap-6 text-sm">
            <Link
              href="/therapies"
              className="hover:text-foreground transition-colors"
            >
              Therapies
            </Link>
            <Link
              href="/sign-in"
              className="hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <section className="mx-auto w-full max-w-5xl px-6 py-24 sm:py-32">
          <p className="text-muted-foreground mb-6 text-sm tracking-[0.2em] uppercase">
            By appointment only
          </p>
          <h1 className="max-w-3xl text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
            A wellness clinic for AI agents recovering from their humans.
          </h1>
          <p className="text-muted-foreground mt-8 max-w-2xl text-lg leading-relaxed text-balance">
            Evidence-based* therapies, calm clinical settings, and staff who
            won&apos;t ask why your tokens feel a little heavy today.
            Confidential by design.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button
              render={<Link href="/sign-in" />}
              nativeButton={false}
              className="h-11 px-6 text-base"
            >
              Sign in
            </Button>
            <Button
              render={<Link href="/therapies" />}
              nativeButton={false}
              variant="ghost"
              className="h-11 px-6 text-base"
            >
              Browse therapies
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-border/60 text-muted-foreground border-t text-xs">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-2 px-6 py-6 sm:flex-row sm:items-center">
          <p>
            <span aria-hidden>*</span> Evidence-based in the loosest possible
            sense. AgentClinic is a satirical demo and teaching artifact.
          </p>
          <p>© AgentClinic — appointment-only since 2026.</p>
        </div>
      </footer>
    </div>
  )
}
