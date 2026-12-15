'use client'

import { useState, useEffect } from 'react'
import { ArrowUpRight, CalendarClock, MapPin, Trash2, Zap } from 'lucide-react'
import { ParkingSpotWithOwner, AvailabilityWithSpot } from '@/types'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatWhen, isLive, relativeWindow, windowProgress } from '@/lib/parking/format'
import { cn } from '@/utils/cn'

interface ParkingSpotCardProps {
  spot?: ParkingSpotWithOwner
  availability?: AvailabilityWithSpot
  onClaim?: (availabilityId: string) => Promise<void>
  onToggleAvailability?: (spotId: string) => void
  onDeleteSpot?: (spotId: string) => void
  isOwner?: boolean
  showActions?: boolean
  loading?: boolean
  disabled?: boolean
  /** Demo mode: skip the live Supabase check for confirmed claims. */
  skipClaimCheck?: boolean
  /** The owner's current sharing window, shown on "my spot" cards. */
  ownerWindow?: AvailabilityWithSpot | null
  ev?: boolean
  highlighted?: boolean
}

export function ParkingSpotCard({
  spot,
  availability,
  onClaim,
  onToggleAvailability,
  onDeleteSpot,
  isOwner = false,
  showActions = true,
  loading = false,
  disabled = false,
  skipClaimCheck = false,
  ownerWindow,
  ev,
  highlighted,
}: ParkingSpotCardProps) {
  const [claiming, setClaiming] = useState(false)
  const [hasConfirmedClaim, setHasConfirmedClaim] = useState(false)
  const [checkingClaims, setCheckingClaims] = useState(false)

  // Check if there are any confirmed claims for this availability
  useEffect(() => {
    if (!availability || isOwner || skipClaimCheck) return

    const supabase = createSupabaseBrowserClient()
    const checkConfirmedClaims = async () => {
      setCheckingClaims(true)
      try {
        const { data: claims } = await supabase
          .from('claims')
          .select('id')
          .eq('availability_id', availability.id)
          .eq('status', 'confirmed')

        setHasConfirmedClaim(Boolean(claims && claims.length > 0))
      } catch (error) {
        console.error('Error checking claims:', error)
      } finally {
        setCheckingClaims(false)
      }
    }

    checkConfirmedClaims()
  }, [availability, isOwner, skipClaimCheck])

  const handleClaim = async () => {
    if (!availability || !onClaim) return
    setClaiming(true)
    try {
      await onClaim(availability.id)
    } finally {
      setClaiming(false)
    }
  }

  const spotData = spot || availability?.parking_spots
  if (!spotData) return null

  const slot = availability ?? ownerWindow ?? null
  const isAvailable = availability?.is_active && new Date(availability.end_time) > new Date()
  const isExpired = availability && new Date(availability.end_time) <= new Date()
  const live = slot ? isLive(slot.start_time, slot.end_time) : false
  const progress = slot ? windowProgress(slot.start_time, slot.end_time) : 0

  if (loading) {
    return (
      <div className="animate-pulse rounded-2xl border border-ink/8 bg-white p-5">
        <div className="mb-4 flex justify-between">
          <div className="h-7 w-20 rounded bg-stone" />
          <div className="h-5 w-16 rounded-full bg-stone" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-3/4 rounded bg-stone" />
          <div className="h-4 w-1/2 rounded bg-stone" />
        </div>
        <div className="mt-5 h-10 rounded-full bg-stone" />
      </div>
    )
  }

  const status = (() => {
    if (isOwner) {
      if (!spotData.is_verified) return <Badge tone="pending" dot>Pending verification</Badge>
      if (ownerWindow) return <Badge tone="available" dot>Shared</Badge>
      return <Badge tone="owner">Your spot</Badge>
    }
    if (hasConfirmedClaim) return <Badge tone="claimed">Claimed</Badge>
    if (isAvailable) return <Badge tone="available" dot>{live ? 'Open now' : 'Upcoming'}</Badge>
    if (isExpired) return <Badge tone="neutral">Expired</Badge>
    return <Badge tone="danger">Unavailable</Badge>
  })()

  return (
    <div
      className={cn(
        'group flex flex-col rounded-2xl border border-ink/8 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-[0_12px_30px_-12px_rgb(12_27_42/0.18)]',
        highlighted && 'ring-2 ring-accent ring-offset-2 ring-offset-paper'
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink/45">Spot</p>
          <h3 className="flex items-center gap-1.5 font-mono text-2xl font-semibold tracking-tight text-ink">
            {spotData.spot_number}
            {ev && <Zap className="h-4 w-4 text-accent-ink" aria-label="EV charger" />}
          </h3>
        </div>
        {status}
      </div>

      <div className="space-y-1.5 text-sm text-ink/60">
        {spotData.location && (
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-ink/35" />
            Near {spotData.location}
          </p>
        )}
        {!isOwner && spotData.profiles && (
          <p className="flex items-center gap-2">
            <span className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-stone text-[8px] font-bold text-ink/60">
              {spotData.profiles.full_name?.[0] ?? '?'}
            </span>
            {spotData.profiles.full_name} · Apt {spotData.profiles.apartment_number}
          </p>
        )}
      </div>

      {slot && (
        <div className="mt-4 rounded-xl bg-mist p-3 ring-1 ring-inset ring-ink/5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-ink/70">
              <CalendarClock className="h-3.5 w-3.5" />
              {relativeWindow(slot.start_time, slot.end_time)}
            </span>
            <span className="text-ink/45">{formatWhen(slot.end_time).replace(/^Today /, '')}</span>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink/8">
            <div
              className={cn('h-full rounded-full', live ? 'bg-accent' : 'bg-ink/20')}
              style={{ width: `${Math.max(live ? 6 : 0, progress * 100)}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-ink/40">
            <span>{formatWhen(slot.start_time)}</span>
            <span>{formatWhen(slot.end_time)}</span>
          </div>
          {slot.notes && <p className="mt-2 text-xs leading-relaxed text-ink/60">“{slot.notes}”</p>}
        </div>
      )}

      {showActions && (
        <div className="mt-auto flex gap-2 pt-5">
          {isOwner ? (
            <>
              <Button
                size="sm"
                variant={spotData.is_verified ? 'ink' : 'outline'}
                className="flex-1"
                onClick={() => onToggleAvailability?.(spotData.id)}
                disabled={!spotData.is_verified}
                title={!spotData.is_verified ? 'Spot pending admin approval' : ''}
              >
                {ownerWindow ? 'Edit window' : 'Share this spot'}
              </Button>
              <Button
                size="icon"
                variant="outline"
                aria-label={`Remove spot ${spotData.spot_number}`}
                className="hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                onClick={() => {
                  if (!onDeleteSpot) return
                  if (confirm(`Remove Spot ${spotData.spot_number}? This cannot be undone.`)) {
                    onDeleteSpot(spotData.id)
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              {availability && isAvailable && !hasConfirmedClaim && (
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={handleClaim}
                  disabled={claiming || checkingClaims || disabled}
                >
                  {claiming ? 'Claiming…' : checkingClaims ? 'Checking…' : 'Claim spot'}
                  {!claiming && !checkingClaims && <ArrowUpRight className="h-4 w-4" />}
                </Button>
              )}
              {availability && isAvailable && hasConfirmedClaim && (
                <div className="flex-1 rounded-full bg-stone px-4 py-2 text-center text-sm font-medium text-ink/50">
                  Already claimed
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
