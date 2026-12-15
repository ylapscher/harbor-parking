import { Database, FileCode2, Lock, Workflow } from 'lucide-react'
import { SectionHeading } from '@/components/ui/Container'

const stack = ['Next.js 15', 'React 19', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS v4', 'Zod', 'Vercel', 'OpenAPI 3.0', 'Mintlify']

const pillars = [
  {
    icon: Lock,
    title: 'Row Level Security everywhere',
    body: 'Every table is protected by Postgres RLS policies, so residents can only read and write what they’re entitled to, even via the raw API.',
  },
  {
    icon: Workflow,
    title: 'App Router + Server Actions',
    body: 'Server components, server actions for auth, and middleware that refreshes Supabase sessions on every request.',
  },
  {
    icon: FileCode2,
    title: 'Documented REST API',
    body: 'Typed route handlers for spots, availabilities and claims, described by an OpenAPI spec and published with Mintlify.',
  },
]

export function Tech() {
  return (
    <section id="tech" className="scroll-mt-20 bg-mist py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Under the hood"
          title="Engineered so two neighbors can never get the same spot"
          description="Harbor is a production-style full-stack app. The hard guarantees live in the database, not in UI checks."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="overflow-hidden rounded-3xl bg-ink text-white ring-1 ring-ink">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <div className="flex items-center gap-2 text-sm text-white/60">
                <Database className="h-4 w-4 text-accent" />
                supabase/migrations/…_claims_open_indexes.sql
              </div>
              <div className="flex gap-1.5" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
            </div>
            <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-relaxed">
              <code>
                <span className="text-white/40">-- At most ONE open claim per availability window.{'\n'}</span>
                <span className="text-white/40">-- Concurrent requests lose at the database, not the UI.{'\n'}</span>
                <span className="text-accent">CREATE UNIQUE INDEX</span> claims_uq_availability_open{'\n'}
                <span className="text-accent">  ON</span> public.claims (availability_id){'\n'}
                <span className="text-accent">  WHERE</span> status <span className="text-accent">IN</span> (
                <span className="text-sky-200">&apos;pending&apos;</span>,{' '}
                <span className="text-sky-200">&apos;confirmed&apos;</span>);{'\n\n'}
                <span className="text-white/40">-- Released or expired claims don’t block re-claiming.</span>
              </code>
            </pre>
            <div className="border-t border-white/10 px-6 py-5 font-mono text-[13px] leading-relaxed">
              <p className="text-white/40">{'// app/api/claims/route.ts'}</p>
              <p>
                <span className="text-accent">status</span>: error.code === <span className="text-sky-200">&apos;23505&apos;</span>{' '}
                <span className="text-white/40">{'// unique_violation'}</span>
              </p>
              <p className="pl-4">
                ? <span className="text-sky-200">409</span> <span className="text-white/40">{'// Conflict: "already claimed"'}</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-2 font-sans text-xs">
                <span className="rounded-full bg-accent px-2.5 py-1 font-semibold text-ink">POST /api/claims → 201</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/70">POST /api/claims → 409</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            {pillars.map((p) => (
              <div key={p.title} className="flex gap-4 rounded-3xl bg-white p-6 ring-1 ring-ink/8">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink">
                  <p.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-ink">{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/60">{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ul className="mt-10 flex flex-wrap gap-2">
          {stack.map((s) => (
            <li key={s} className="rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm text-ink/70">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
