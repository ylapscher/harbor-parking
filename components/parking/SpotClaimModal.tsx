'use client'

import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { AvailabilityWithSpot } from '@/types'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Alert, Label, inputClass } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { formatDuration, formatWhen } from '@/lib/parking/format'

interface SpotClaimModalProps {
  availability: AvailabilityWithSpot
  onClaim?: () => void
  onClose?: () => void
  /** Optional override used by the demo; defaults to the live API. */
  claimHandler?: (notes: string) => Promise<void>
}

export function SpotClaimModal({ availability, onClaim, onClose, claimHandler }: SpotClaimModalProps) {
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const claimViaApi = async () => {
    const supabase = createSupabaseBrowserClient()

    // Final check: verify no confirmed claims exist for this availability
    const { data: claims } = await supabase
      .from('claims')
      .select('id')
      .eq('availability_id', availability.id)
      .eq('status', 'confirmed')

    if (claims && claims.length > 0) {
      throw new Error('This spot has already been claimed by someone else. Please try another spot.')
    }

    const response = await fetch('/api/claims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availability_id: availability.id, notes }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      if (response.status === 409) {
        if (errorData.error?.includes('already been claimed')) {
          throw new Error('This spot has already been claimed by someone else. Please try another spot.')
        } else if (errorData.error?.includes('already have a claim')) {
          throw new Error('You already have a claim for this spot.')
        }
      }
      throw new Error(errorData.error || 'Failed to claim spot')
    }
  }

  const handleClaim = async () => {
    setLoading(true)
    setError('')

    try {
      if (!availability.is_active) {
        setError('This spot is no longer available')
        return
      }
      if (new Date(availability.end_time) <= new Date()) {
        setError('This availability window has expired')
        return
      }

      await (claimHandler ? claimHandler(notes) : claimViaApi())

      onClaim?.()
      onClose?.()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to claim spot')
    } finally {
      setLoading(false)
    }
  }

  const spot = availability.parking_spots

  return (
    <Modal title="Claim this spot" description="First come, first served. No owner confirmation needed." onClose={onClose}>
      <div className="overflow-hidden rounded-2xl bg-ink text-white">
        <div className="flex items-start justify-between p-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Spot</p>
            <p className="font-mono text-3xl font-semibold">{spot.spot_number}</p>
            {spot.location && <p className="mt-1 text-sm text-white/55">Near {spot.location}</p>}
          </div>
          <Badge tone="available" dot>Available</Badge>
        </div>
        <dl className="grid grid-cols-3 border-t border-white/10 text-sm">
          {[
            ['From', formatWhen(availability.start_time)],
            ['Until', formatWhen(availability.end_time)],
            ['Duration', formatDuration(availability.start_time, availability.end_time)],
          ].map(([k, v]) => (
            <div key={k} className="border-r border-white/10 p-4 last:border-r-0">
              <dt className="text-[11px] uppercase tracking-[0.14em] text-white/40">{k}</dt>
              <dd className="mt-1 font-medium leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="mt-4 text-sm text-ink/60">
        Shared by <span className="font-medium text-ink">{spot.profiles.full_name}</span> · Apt {spot.profiles.apartment_number}
      </p>
      {availability.notes && (
        <p className="mt-2 rounded-xl bg-white p-3 text-sm text-ink/70 ring-1 ring-ink/8">“{availability.notes}”</p>
      )}

      {error && <Alert className="mt-4">{error}</Alert>}

      <div className="mt-5">
        <Label htmlFor="notes">Note for the owner (optional)</Label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className={inputClass}
          placeholder="Arrival time, car make & color, plate…"
        />
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink/50">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
        Claims are enforced by a database constraint, so two neighbors can never hold the same window.
      </p>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
        <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={handleClaim} disabled={loading}>
          {loading ? 'Claiming…' : 'Confirm claim'}
        </Button>
      </div>
    </Modal>
  )
}
