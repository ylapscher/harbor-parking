import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check, CircleParking } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Container'
import garageHero from '@/public/images/garage-hero.jpg'

export function Hero({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section className="relative overflow-hidden bg-ink pb-20 pt-32 text-white sm:pb-28 sm:pt-40">
      {/* Backdrop: faint parking-line grid + accent glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '72px 120px',
          maskImage: 'radial-gradient(ellipse at 30% 40%, black 20%, transparent 70%)',
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute -left-40 top-20 h-[480px] w-[480px] rounded-full bg-accent/12 blur-[140px]" aria-hidden />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="animate-fade-up">
          <Eyebrow dark>Resident parking, shared</Eyebrow>
          <h1 className="mt-6 text-5xl font-semibold leading-[0.98] tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
            Every empty spot is a <span className="text-accent">neighbor&apos;s&nbsp;win.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/65 sm:text-xl">
            Harbor turns the parking spots residents aren&apos;t using into guest parking for the whole building. Share
            yours while you&apos;re away and claim a neighbor&apos;s when you need one. No group chats and no
            double-booking.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/demo" className={buttonVariants({ size: 'lg' })}>
              Try the live demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Button size="lg" variant="outline-light" onClick={onGetStarted}>
              Create a resident account
            </Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/55">
            {['Free for residents', 'Admin-verified neighbors', 'Works on any phone'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-accent" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] ring-1 ring-white/10">
            <Image
              src={garageHero}
              alt="Residential parking garage with rows of parked cars"
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          </div>

          {/* Floating UI: open spot */}
          <div className="absolute -left-4 top-10 w-64 rounded-2xl bg-paper p-4 text-ink shadow-2xl shadow-black/40 animate-float sm:-left-10">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-ink" /> Open now
              </span>
              <span className="text-[11px] text-ink/45">until 6:00 PM</span>
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold">B-14</p>
            <p className="text-xs text-ink/55">Priya · Apt 12B · near Elevator 2</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full w-2/5 rounded-full bg-accent" />
            </div>
            <div className="mt-3 rounded-full bg-ink py-2 text-center text-xs font-medium text-paper">Claim spot</div>
          </div>

          {/* Floating UI: confirmation */}
          <div
            className="absolute -right-3 bottom-24 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 text-ink shadow-2xl shadow-black/40 animate-float sm:-right-8"
            style={{ animationDelay: '-3s' }}
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent">
              <Check className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Claimed by Apt 8A</p>
              <p className="text-xs text-ink/50">Guest parking sorted in 2 taps</p>
            </div>
          </div>

          {/* Bottom caption on photo */}
          <div className="absolute bottom-6 left-6 right-6 flex items-center gap-3 text-white">
            <CircleParking className="h-5 w-5 text-accent" />
            <p className="text-sm text-white/80">
              <span className="font-semibold text-white">6 spots</span> opened up on Level P1 this morning
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
