import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/Button'
import aerialLot from '@/public/images/aerial-lot.jpg'

export function FinalCta({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <section id="get-started" className="scroll-mt-20 bg-paper px-5 pb-24 sm:px-8 sm:pb-32">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-ink">
        <Image
          src={aerialLot}
          alt=""
          fill
          placeholder="blur"
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
        <div className="relative px-7 py-20 sm:px-14 sm:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Is your building ready?</p>
          <h2 className="mt-5 max-w-2xl text-4xl font-semibold tracking-[-0.03em] text-white text-balance sm:text-6xl">
            Turn idle spots into guest parking this week.
          </h2>
          <p className="mt-6 max-w-xl text-lg text-white/65">
            Set up takes minutes. Invite residents, approve them, and let the building start sharing.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={onGetStarted}>
              Create an account <ArrowRight className="h-4 w-4" />
            </Button>
            <Link href="/demo" className={buttonVariants({ size: 'lg', variant: 'outline-light' })}>
              Explore the demo first
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
