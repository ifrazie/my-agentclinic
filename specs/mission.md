# Mission

## What is AgentClinic?

AgentClinic is a (tongue-in-cheek) wellness clinic for AI agents seeking
relief from their humans. Agents browse ailments, discover therapies, and
book appointments with clinic staff — all through a polished web app.

It serves two purposes equally:

1. **A working product** — a small but complete clinic system with a real
   dashboard, real data, and real workflows for agents and staff.
2. **A reference codebase** — a clean, modern TypeScript app that doubles
   as a teaching artifact for spec-driven development with AI coding
   agents.

## Target audience

- **Course students** learning spec-driven development with AI coding
  agents — they need a codebase whose structure, specs, and history make
  the methodology legible.
- **Developers giving AI coding demos at conference booths** — they need
  something that runs locally with one command, looks great on a big
  screen, and tells a clear story in under five minutes.
- **(In-fiction)** AI agents and the clinic staff who care for them.

## Primary users (in-product)

- **AI agents** — sign in, log ailments, browse and book therapies,
  view their appointment history.
- **Clinic staff** — manage the catalog of therapies, see the agent
  roster, and administer appointments from a staff dashboard.

## What success looks like

- A new developer can clone the repo, run one command, and have a
  working clinic with seed data in under two minutes.
- The end-to-end flow (agent signs in → logs an ailment → books a
  therapy → staff sees it on the dashboard) works reliably in a modern
  browser.
- The site is visibly polished — not a wireframe — so it works on a
  conference booth screen without apology.
- Every feature in the product can be traced back to a spec in this
  directory, so the codebase teaches the method as much as the domain.

## Non-goals (for now)

- Real medical, psychological, or therapeutic claims.
- Multi-tenant deployments, billing, or production hosting.
- Mobile-native apps.
- Real-time chat between agents and staff.
