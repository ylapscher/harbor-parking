import { ArrowUpRight, CalendarClock, Code2, Map, ShieldCheck, Smartphone, Users } from 'lucide-react'
import { SectionHeading } from '@/components/ui/Container'

const features = [
  {
    icon: Smartphone,
    title: 'Self-serve sharing',
    body: 'Residents share and claim spots themselves, from any phone. No front-desk tickets, no spreadsheets.',
  },
  {
    icon: CalendarClock,
    title: 'Time-boxed windows',
    body: 'Every share has a start and end. Quick presets like “until tonight” or “through the weekend” keep it effortless.',
  },
  {
    icon: ShieldCheck,
    title: 'Conflict-free claims',
    body: 'A partial unique index guarantees one open claim per window, even if two neighbors tap at the same instant.',
  },
  {
    icon: Users,
    title: 'Verified neighbors',
    body: 'Admins approve every resident and confirm spot ownership before anything can be shared.',
  },
  {
    icon: Map,
    title: 'Live garage map',
    body: 'See which spots are open, reserved, or in use across the level, with EV chargers flagged.',
  },
  {
    icon: Code2,
    title: 'API-first',
    body: 'Every action is a documented REST endpoint with an OpenAPI 3.0 spec, ready for kiosks, apps, or PMS integrations.',
  },
]

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="One unified system"
            title="Everything a building needs to share parking fairly"
          />
          <p className="max-w-md text-ink/60 lg:pb-2">
            Built for multifamily buildings where every resident has an assigned spot and guest parking is scarce.
          </p>
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-ink/8 ring-1 ring-ink/8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group relative bg-paper p-7 transition hover:bg-white sm:p-8">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-accent transition group-hover:bg-accent group-hover:text-ink">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-ink/60">{f.body}</p>
              <ArrowUpRight className="absolute right-7 top-7 h-5 w-5 text-ink/20 transition group-hover:text-ink" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
