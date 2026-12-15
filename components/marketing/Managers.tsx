import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { SectionHeading } from '@/components/ui/Container'
import { buttonVariants } from '@/components/ui/Button'
import garageBright from '@/public/images/garage-bright.jpg'

const points = [
  ['Resident approvals', 'New sign-ups stay locked until you approve them.'],
  ['Spot ownership checks', 'Confirm each registered spot really belongs to that unit.'],
  ['Live activity', 'Recent claims and releases across the whole building.'],
  ['CSV export', 'Pull users, spots and claims for audits or your PMS.'],
]

export function Managers() {
  return (
    <section id="managers" className="scroll-mt-20 bg-ink py-24 text-white sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <div className="relative order-2 lg:order-1">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] ring-1 ring-white/10">
            <Image
              src={garageBright}
              alt="Bright, well-marked underground residential garage"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-ink/70 to-transparent" />
          </div>
          {/* Admin card mock */}
          <div className="absolute -bottom-8 right-4 w-[280px] rounded-2xl bg-paper p-4 text-ink shadow-2xl shadow-black/50 sm:right-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/45">Awaiting approval · 3</p>
            {[
              ['Jordan Ellis', '13A'],
              ['Mei Tanaka', '5B'],
            ].map(([n, apt]) => (
              <div key={n} className="mt-3 flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-stone text-xs font-semibold">{n[0]}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{n}</p>
                  <p className="text-xs text-ink/50">Apt {apt}</p>
                </div>
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold">Approve</span>
              </div>
            ))}
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            dark
            eyebrow="For building managers"
            title="Oversight without the busywork"
            description="Harbor gives management a single place to approve residents, verify spot ownership, and see exactly who’s parked where, while residents handle the day-to-day themselves."
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {points.map(([t, b]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-ink">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="font-medium">{t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/55">{b}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/demo?role=admin" className={buttonVariants({ size: 'lg', className: 'mt-10' })}>
            Explore the admin console <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
