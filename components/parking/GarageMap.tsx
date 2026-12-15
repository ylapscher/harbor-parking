'use client'

import { Car, Zap } from 'lucide-react'
import { cn } from '@/utils/cn'

export type MapSpotStatus = 'available' | 'claimed' | 'occupied' | 'yours' | 'reserved'

export interface MapSpot {
  id: string
  label: string
  status: MapSpotStatus
  /** e.g. "Apt 12B · until 6:00 PM" */
  detail?: string
  ev?: boolean
  availabilityId?: string
}

const legend: { status: MapSpotStatus; label: string }[] = [
  { status: 'available', label: 'Available' },
  { status: 'reserved', label: 'Your reservation' },
  { status: 'yours', label: 'Your spot' },
  { status: 'claimed', label: 'Claimed' },
  { status: 'occupied', label: 'In use' },
]

function SpotTile({
  spot,
  selected,
  flip,
  onSelect,
}: {
  spot: MapSpot
  selected: boolean
  flip?: boolean
  onSelect?: (spot: MapSpot) => void
}) {
  const interactive = Boolean(onSelect)
  return (
    <button
      type="button"
      disabled={!interactive}
      onClick={() => onSelect?.(spot)}
      aria-label={`Spot ${spot.label}: ${spot.status}${spot.detail ? `, ${spot.detail}` : ''}`}
      aria-pressed={selected}
      className={cn(
        'group relative flex aspect-[5/8] min-w-0 flex-col items-center justify-between rounded-md border p-1 text-[10px] font-medium transition-all duration-200 sm:p-1.5 sm:text-[11px]',
        flip ? 'flex-col-reverse' : '',
        interactive && 'cursor-pointer hover:-translate-y-0.5',
        spot.status === 'available' && 'border-accent/70 bg-accent/15 text-accent hover:bg-accent/25',
        spot.status === 'reserved' && 'border-accent bg-accent text-ink',
        spot.status === 'yours' && 'border-dashed border-white/50 bg-white/5 text-white',
        spot.status === 'claimed' && 'border-white/20 bg-white/[0.08] text-white/60',
        spot.status === 'occupied' && 'border-white/10 bg-white/[0.04] text-white/30',
        selected && 'ring-2 ring-accent ring-offset-2 ring-offset-ink'
      )}
    >
      <span className="font-mono tracking-tight">{spot.label}</span>
      {spot.status === 'available' ? (
        <span className="h-2 w-2 rounded-full bg-accent animate-pulse-ring" aria-hidden />
      ) : spot.status === 'yours' ? (
        <span className="text-[9px] uppercase tracking-wider text-white/60">You</span>
      ) : (
        <Car className={cn('h-4 w-4 sm:h-5 sm:w-5', flip ? 'rotate-180' : '')} aria-hidden />
      )}
      {spot.ev && (
        <Zap className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-accent/80" aria-hidden />
      )}
    </button>
  )
}

export function GarageMap({
  spots,
  selectedId,
  onSelect,
  title = 'Level P1',
  className,
  compact,
}: {
  spots: MapSpot[]
  selectedId?: string | null
  onSelect?: (spot: MapSpot) => void
  title?: string
  className?: string
  compact?: boolean
}) {
  const half = Math.ceil(spots.length / 2)
  const top = spots.slice(0, half)
  const bottom = spots.slice(half)
  const available = spots.filter((s) => s.status === 'available').length
  const cols = Math.max(top.length, 1)

  return (
    <div className={cn('min-w-0 rounded-3xl bg-ink p-4 text-white sm:p-6', className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-white/10 px-2 py-1 font-mono text-xs text-white/80">{title}</span>
          <span className="text-sm text-white/60">
            <span className="font-semibold text-accent">{available}</span> available
          </span>
        </div>
        {!compact && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/55">
            {legend.map((l) => (
              <li key={l.status} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'h-2.5 w-2.5 rounded-sm border',
                    l.status === 'available' && 'border-accent bg-accent/30',
                    l.status === 'reserved' && 'border-accent bg-accent',
                    l.status === 'yours' && 'border-dashed border-white/60',
                    (l.status === 'claimed' || l.status === 'occupied') && 'border-white/20 bg-white/10'
                  )}
                />
                {l.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
      <div className="min-w-[600px] rounded-2xl border border-white/10 bg-ink-2 p-3 sm:p-4">
        <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {top.map((s) => (
            <SpotTile key={s.id} spot={s} selected={selectedId === s.id} onSelect={onSelect} />
          ))}
        </div>

        {/* Drive aisle */}
        <div className="relative my-2.5 flex h-10 items-center sm:my-3 sm:h-12" aria-hidden>
          <div className="w-full border-t-2 border-dashed border-white/15" />
          <span className="absolute left-2 text-[10px] uppercase tracking-[0.2em] text-white/30">Entry →</span>
          <span className="absolute right-2 text-[10px] uppercase tracking-[0.2em] text-white/30">Elevator 2</span>
        </div>

        <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {bottom.map((s) => (
            <SpotTile key={s.id} spot={s} flip selected={selectedId === s.id} onSelect={onSelect} />
          ))}
        </div>
      </div>
      </div>
    </div>
  )
}
