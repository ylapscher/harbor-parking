'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { GarageMap, type MapSpot, type MapSpotStatus } from '@/components/parking/GarageMap'
import { SectionHeading } from '@/components/ui/Container'
import { buttonVariants } from '@/components/ui/Button'

const seed: [string, MapSpotStatus, string?][] = [
  ['A-01', 'occupied'], ['A-02', 'available', 'Marcus · Apt 8A · until 8 PM'], ['A-03', 'available', 'Hannah · Apt 15C · all weekend'],
  ['A-04', 'occupied'], ['A-05', 'claimed', 'Claimed by Apt 3D'], ['A-06', 'occupied'], ['A-07', 'occupied'],
  ['A-08', 'available', 'Owen · Apt 14E · until 6 PM'], ['A-09', 'occupied'], ['A-10', 'yours', 'Your spot'],
  ['B-01', 'occupied'], ['B-02', 'claimed', 'Claimed by Apt 14E'], ['B-03', 'occupied'], ['B-04', 'available', 'Diego · Apt 3D · until Thu'],
  ['B-05', 'occupied'], ['B-06', 'occupied'], ['B-07', 'available', 'Grace · Apt 4B · until 9 PM'], ['B-08', 'occupied'],
  ['B-09', 'claimed', 'Claimed by Apt 6F'], ['B-10', 'occupied'],
]

const initial: MapSpot[] = seed.map(([label, status, detail]) => ({
  id: label,
  label,
  status,
  detail,
  ev: label === 'A-02' || label === 'B-07',
}))

export function MapShowcase() {
  const [spots, setSpots] = useState(initial)
  const [selected, setSelected] = useState<string | null>('A-03')
  const current = spots.find((s) => s.id === selected)

  const claim = () =>
    setSpots((all) =>
      all.map((s) => (s.id === selected ? { ...s, status: 'reserved', detail: 'Reserved for you · confirmed' } : s))
    )

  return (
    <section className="relative overflow-hidden bg-ink py-24 text-white sm:py-32">
      <div className="pointer-events-none absolute right-0 top-0 h-[520px] w-[520px] rounded-full bg-accent/[0.07] blur-[160px]" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <SectionHeading
            dark
            eyebrow="Live garage map"
            title="See every open spot at a glance"
            description="Glowing tiles are spots your neighbors have shared right now. Tap one to see who’s sharing and until when, then claim it. Try it here."
          />
          <div className="mt-10 rounded-2xl bg-white/[0.05] p-5 ring-1 ring-white/10">
            {current ? (
              <>
                <div className="flex items-baseline justify-between">
                  <p className="font-mono text-3xl font-semibold">{current.label}</p>
                  <p className="text-xs uppercase tracking-[0.14em] text-white/45">{current.status}</p>
                </div>
                <p className="mt-1 text-sm text-white/60">{current.detail ?? 'In use by its owner'}</p>
                {current.status === 'available' ? (
                  <button onClick={claim} className={buttonVariants({ className: 'mt-5 w-full' })}>
                    Claim {current.label}
                  </button>
                ) : current.status === 'reserved' ? (
                  <p className="mt-5 flex items-center gap-2 text-sm font-medium text-accent">
                    <Check className="h-4 w-4" /> It’s yours for the window.
                  </p>
                ) : null}
              </>
            ) : (
              <p className="text-sm text-white/60">Select a spot on the map.</p>
            )}
          </div>
          <Link href="/demo" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline">
            Open the full interactive demo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <GarageMap spots={spots} selectedId={selected} onSelect={(s) => setSelected(s.id)} title="Level P1 · The Wharf" />
      </div>
    </section>
  )
}
