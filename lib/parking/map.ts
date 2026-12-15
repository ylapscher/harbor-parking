import type { MapSpot } from '@/components/parking/GarageMap'
import type { AvailabilityWithSpot, ClaimWithDetails, ParkingSpotWithOwner } from '@/types'
import { formatWhen } from './format'

/**
 * Derive garage-map tiles from the same records the dashboard already loads.
 * Spots are sorted by label so the A row and B row line up.
 */
export function buildMapSpots({
  spots,
  availabilities,
  claims,
  meId,
  evSpots,
}: {
  spots: ParkingSpotWithOwner[]
  availabilities: AvailabilityWithSpot[]
  claims: ClaimWithDetails[]
  meId?: string
  evSpots?: (label: string) => boolean
}): MapSpot[] {
  const now = Date.now()
  const unique = new Map<string, ParkingSpotWithOwner>()
  spots.forEach((s) => unique.set(s.id, s))
  availabilities.forEach((a) => a.parking_spots && unique.set(a.parking_spots.id, a.parking_spots))

  return [...unique.values()]
    .sort((a, b) => a.spot_number.localeCompare(b.spot_number, undefined, { numeric: true }))
    .map((spot) => {
      const base = { id: spot.id, label: spot.spot_number, ev: evSpots?.(spot.spot_number) }
      const owner = spot.profiles ? `Apt ${spot.profiles.apartment_number}` : undefined
      const win = availabilities.find(
        (a) => a.spot_id === spot.id && a.is_active && new Date(a.end_time).getTime() > now
      )
      const confirmed = win
        ? claims.find((c) => c.availability_id === win.id && c.status === 'confirmed')
        : undefined

      if (meId && spot.owner_id === meId) {
        const sharing = win ? (confirmed ? ' · shared, claimed' : ' · shared') : ''
        return { ...base, status: 'yours' as const, detail: `Your spot${sharing}` }
      }
      if (!win) return { ...base, status: 'occupied' as const, detail: owner }
      if (confirmed) {
        return confirmed.claimer_id === meId
          ? { ...base, status: 'reserved' as const, detail: `Reserved for you until ${formatWhen(win.end_time)}`, availabilityId: win.id }
          : { ...base, status: 'claimed' as const, detail: `Claimed by Apt ${confirmed.profiles?.apartment_number ?? '-'}` }
      }
      return {
        ...base,
        status: 'available' as const,
        availabilityId: win.id,
        detail: `${owner ?? 'Neighbor'} · until ${formatWhen(win.end_time)}`,
      }
    })
}
