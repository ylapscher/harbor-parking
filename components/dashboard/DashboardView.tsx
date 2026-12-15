'use client'

import { useMemo, useState } from 'react'
import { CalendarClock, Car, LayoutGrid, Map as MapIcon, Plus, Share2, Ticket } from 'lucide-react'
import { ParkingSpotCard } from '@/components/parking/ParkingSpotCard'
import { AvailabilityToggle, type AvailabilityWindowInput } from '@/components/parking/AvailabilityToggle'
import { SpotClaimModal } from '@/components/parking/SpotClaimModal'
import { GarageMap, type MapSpot } from '@/components/parking/GarageMap'
import { Badge, claimStatusTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Alert, Label, inputClass } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { formatWhen, relativeWindow } from '@/lib/parking/format'
import { buildMapSpots } from '@/lib/parking/map'
import type { AvailabilityWithSpot, ClaimWithDetails, ParkingSpotWithOwner } from '@/types'
import { cn } from '@/utils/cn'

export interface DashboardViewProps {
  user: { id?: string; name: string; isApproved: boolean }
  mySpots: ParkingSpotWithOwner[]
  availableSpots: AvailabilityWithSpot[]
  myClaims: ClaimWithDetails[]
  /** Active sharing windows on the user's own spots (keyed by spot id). */
  ownerWindows?: Record<string, AvailabilityWithSpot | undefined>
  /** Extra context for the garage map (e.g. other residents' spots in demo mode). */
  mapContext?: { spots: ParkingSpotWithOwner[]; availabilities: AvailabilityWithSpot[]; claims: ClaimWithDetails[] }
  isEv?: (label: string) => boolean
  notice?: { type: 'success' | 'error'; message: string } | null
  headerSlot?: React.ReactNode
  buildingName?: string

  onAddSpot: (spotNumber: string, location: string) => Promise<string | null>
  onDeleteSpot: (spotId: string) => void
  onReleaseClaim: (claimId: string) => void
  onBeforeClaim?: (availabilityId: string) => Promise<void>
  onClaimed: () => void
  onAvailabilityUpdated: () => void

  /** Demo overrides; when omitted the modals call the live API. */
  claimHandler?: (availabilityId: string, notes: string) => Promise<void>
  saveWindowHandler?: (spotId: string, input: AvailabilityWindowInput, existingId?: string) => Promise<void>
  skipClaimCheck?: boolean
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: number | string
  hint: string
  accent?: boolean
}) {
  return (
    <div className={cn('rounded-2xl p-5', accent ? 'bg-ink text-white' : 'bg-white ring-1 ring-ink/8')}>
      <div className="flex items-center justify-between">
        <p className={cn('text-sm', accent ? 'text-white/60' : 'text-ink/55')}>{label}</p>
        <span className={cn('grid h-8 w-8 place-items-center rounded-full', accent ? 'bg-accent text-ink' : 'bg-stone text-ink/70')}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-4xl font-semibold tracking-tight">{value}</p>
      <p className={cn('mt-1 text-xs', accent ? 'text-white/45' : 'text-ink/45')}>{hint}</p>
    </div>
  )
}

export function DashboardView(props: DashboardViewProps) {
  const {
    user,
    mySpots,
    availableSpots,
    myClaims,
    ownerWindows = {},
    mapContext,
    isEv,
    notice,
    headerSlot,
    buildingName,
  } = props

  const [view, setView] = useState<'list' | 'map'>('map')
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null)
  const [availabilityFor, setAvailabilityFor] = useState<ParkingSpotWithOwner | null>(null)
  const [claimTarget, setClaimTarget] = useState<AvailabilityWithSpot | null>(null)
  const [showAddSpot, setShowAddSpot] = useState(false)
  const [newSpot, setNewSpot] = useState({ spotNumber: '', location: '' })
  const [addError, setAddError] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)

  const activeClaims = myClaims.filter((c) => c.status === 'confirmed')
  const sharingCount = Object.values(ownerWindows).filter(Boolean).length

  const mapSpots: MapSpot[] = useMemo(
    () =>
      buildMapSpots({
        spots: [...(mapContext?.spots ?? []), ...mySpots],
        availabilities: mapContext?.availabilities ?? [
          ...availableSpots,
          ...myClaims.filter((c) => c.status === 'confirmed').map((c) => c.availabilities),
        ],
        claims: mapContext?.claims ?? myClaims,
        meId: user.id,
        evSpots: isEv,
      }),
    [mapContext, mySpots, availableSpots, myClaims, user.id, isEv]
  )

  const openClaim = async (availabilityId: string) => {
    await props.onBeforeClaim?.(availabilityId)
    const availability = availableSpots.find((a) => a.id === availabilityId)
    if (availability) setClaimTarget(availability)
  }

  const selectedMapSpot = mapSpots.find((s) => s.id === selectedMapId) ?? null
  const selectedAvailability = selectedMapSpot?.availabilityId
    ? availableSpots.find((a) => a.id === selectedMapSpot.availabilityId)
    : undefined

  const submitNewSpot = async (e: React.FormEvent) => {
    e.preventDefault()
    setAdding(true)
    setAddError(null)
    const err = await props.onAddSpot(newSpot.spotNumber.trim(), newSpot.location)
    setAdding(false)
    if (err) return setAddError(err)
    setNewSpot({ spotNumber: '', location: '' })
    setShowAddSpot(false)
  }

  return (
    <div className="min-h-screen bg-paper">
      {headerSlot}
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8 sm:py-10">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-ink/50">{buildingName ?? 'Your building'}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-ink sm:text-4xl">
              {greeting()}, {user.name.split(' ')[0]}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {user.isApproved ? (
              <Badge tone="available" dot>Verified resident</Badge>
            ) : (
              <Badge tone="pending" dot>Pending approval</Badge>
            )}
            <Button
              size="sm"
              variant="ink"
              onClick={() => {
                setAddError(null)
                setShowAddSpot(true)
              }}
              disabled={!user.isApproved}
            >
              <Plus className="h-4 w-4" /> Add spot
            </Button>
          </div>
        </div>

        {notice && <Alert tone={notice.type}>{notice.message}</Alert>}

        {!user.isApproved && (
          <Alert tone="warning">
            <strong className="font-semibold">Your account is pending approval.</strong> A building administrator
            verifies every resident before they can share or claim spots.
          </Alert>
        )}
        {mySpots.some((s) => !s.is_verified) && (
          <Alert tone="info">
            {mySpots.filter((s) => !s.is_verified).length} of your spots are awaiting ownership verification by an admin.
          </Alert>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <Kpi icon={Ticket} label="Available" value={availableSpots.length} hint="Open now or opening soon" accent />
          <Kpi icon={Car} label="My spots" value={mySpots.length} hint={`${mySpots.filter((s) => s.is_verified).length} verified`} />
          <Kpi icon={Share2} label="Sharing" value={sharingCount} hint="Active windows on your spots" />
          <Kpi icon={CalendarClock} label="My reservations" value={activeClaims.length} hint="Confirmed claims" />
        </div>

        {/* Active reservation highlight */}
        {activeClaims[0] && (
          <div className="flex flex-col gap-4 overflow-hidden rounded-3xl bg-accent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink font-mono text-lg font-semibold text-accent">
                {activeClaims[0].availabilities?.parking_spots.spot_number}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">Your reservation</p>
                <p className="text-lg font-semibold text-ink">
                  Spot {activeClaims[0].availabilities?.parking_spots.spot_number} ·{' '}
                  {relativeWindow(activeClaims[0].availabilities.start_time, activeClaims[0].availabilities.end_time).toLowerCase()}
                </p>
                <p className="text-sm text-ink/65">
                  Shared by {activeClaims[0].availabilities?.parking_spots.profiles.full_name} · until{' '}
                  {formatWhen(activeClaims[0].availabilities.end_time)}
                </p>
              </div>
            </div>
            <Button variant="ink" size="sm" onClick={() => props.onReleaseClaim(activeClaims[0].id)}>
              Release early
            </Button>
          </div>
        )}

        {/* Find a spot */}
        <Card className="p-5 sm:p-6">
          <CardHeader
            title="Find a spot"
            description={`${availableSpots.length} neighbor spots open or opening soon`}
            action={
              <div className="inline-flex rounded-full bg-stone p-1 text-sm" role="tablist" aria-label="View">
                {(['map', 'list'] as const).map((v) => (
                  <button
                    key={v}
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => setView(v)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium capitalize transition',
                      view === v ? 'bg-white text-ink shadow-sm' : 'text-ink/55 hover:text-ink'
                    )}
                  >
                    {v === 'map' ? <MapIcon className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
                    {v}
                  </button>
                ))}
              </div>
            }
          />

          <div className="mt-6">
            {view === 'map' ? (
              <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
                <GarageMap
                  spots={mapSpots}
                  selectedId={selectedMapId}
                  onSelect={(s) => setSelectedMapId(s.id)}
                />
                <div className="rounded-3xl bg-mist p-5 ring-1 ring-inset ring-ink/5">
                  {selectedMapSpot ? (
                    <div className="flex h-full flex-col">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-ink/45">Selected</p>
                      <p className="font-mono text-3xl font-semibold text-ink">{selectedMapSpot.label}</p>
                      <div className="mt-2">
                        <Badge
                          tone={
                            selectedMapSpot.status === 'available'
                              ? 'available'
                              : selectedMapSpot.status === 'reserved'
                                ? 'claimed'
                                : 'neutral'
                          }
                          dot
                        >
                          {
                            {
                              available: 'Available',
                              reserved: 'Reserved for you',
                              yours: 'Your spot',
                              claimed: 'Claimed',
                              occupied: 'In use by owner',
                            }[selectedMapSpot.status]
                          }
                        </Badge>
                      </div>
                      {selectedMapSpot.detail && <p className="mt-3 text-sm text-ink/60">{selectedMapSpot.detail}</p>}
                      {selectedAvailability?.notes && (
                        <p className="mt-2 text-sm text-ink/60">“{selectedAvailability.notes}”</p>
                      )}
                      <div className="mt-auto pt-6">
                        {selectedMapSpot.status === 'available' && selectedAvailability && (
                          <Button className="w-full" disabled={!user.isApproved} onClick={() => openClaim(selectedAvailability.id)}>
                            Claim {selectedMapSpot.label}
                          </Button>
                        )}
                        {selectedMapSpot.status === 'yours' && (
                          <Button
                            variant="ink"
                            className="w-full"
                            onClick={() => setAvailabilityFor(mySpots.find((s) => s.id === selectedMapSpot.id) ?? null)}
                          >
                            Manage sharing
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                      <div className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft">
                        <span className="h-3 w-3 rounded-full bg-accent animate-pulse-ring" />
                      </div>
                      <p className="mt-4 font-medium text-ink">Tap a glowing spot</p>
                      <p className="mt-1 text-sm text-ink/55">Green tiles are open right now. Pick one to see the window and claim it.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : availableSpots.length === 0 ? (
              <EmptyState title="No spots open right now" body="When a neighbor shares their spot it'll show up here instantly." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {availableSpots.map((availability) => (
                  <ParkingSpotCard
                    key={availability.id}
                    availability={availability}
                    disabled={!user.isApproved}
                    skipClaimCheck={props.skipClaimCheck}
                    ev={isEv?.(availability.parking_spots.spot_number)}
                    onClaim={openClaim}
                  />
                ))}
              </div>
            )}
          </div>
        </Card>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* My spots */}
          <Card className="p-5 sm:p-6">
            <CardHeader title="My spots" description="Share your spot whenever you're away" />
            <div className="mt-6">
              {mySpots.length === 0 ? (
                <EmptyState
                  title="No spots registered yet"
                  body="Add your assigned spot. An admin verifies ownership, then you can share it."
                  action={
                    <Button size="sm" onClick={() => setShowAddSpot(true)} disabled={!user.isApproved}>
                      <Plus className="h-4 w-4" /> Register your first spot
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {mySpots.map((spot) => (
                    <ParkingSpotCard
                      key={spot.id}
                      spot={spot}
                      isOwner
                      ownerWindow={ownerWindows[spot.id]}
                      ev={isEv?.(spot.spot_number)}
                      onToggleAvailability={(id) => setAvailabilityFor(mySpots.find((s) => s.id === id) ?? null)}
                      onDeleteSpot={props.onDeleteSpot}
                    />
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Claims */}
          <Card className="p-5 sm:p-6">
            <CardHeader title="Claim history" description="Your recent reservations" />
            <div className="mt-5">
              {myClaims.length === 0 ? (
                <EmptyState title="No claims yet" body="Claimed spots will appear here." />
              ) : (
                <ul className="divide-y divide-ink/8">
                  {myClaims.slice(0, 6).map((claim) => (
                    <li key={claim.id} className="flex items-center gap-3 py-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-stone font-mono text-xs font-semibold text-ink">
                        {claim.availabilities?.parking_spots.spot_number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">
                          {claim.availabilities?.parking_spots.profiles.full_name}
                        </p>
                        <p className="text-xs text-ink/50">
                          {claim.status === 'confirmed'
                            ? `Until ${formatWhen(claim.availabilities?.end_time)}`
                            : `Claimed ${new Date(claim.created_at!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge tone={claimStatusTone(claim.status)} className="capitalize">
                          {claim.status}
                        </Badge>
                        {claim.status === 'confirmed' && (
                          <button
                            onClick={() => props.onReleaseClaim(claim.id)}
                            className="text-xs font-medium text-ink/50 underline-offset-2 hover:text-ink hover:underline"
                          >
                            Release
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </div>

      {availabilityFor && (
        <AvailabilityToggle
          spotId={availabilityFor.id}
          spotLabel={availabilityFor.spot_number}
          spotVerified={availabilityFor.is_verified ?? false}
          currentAvailability={ownerWindows[availabilityFor.id]}
          saveHandler={
            props.saveWindowHandler
              ? (input, existingId) => props.saveWindowHandler!(availabilityFor.id, input, existingId)
              : undefined
          }
          onUpdate={props.onAvailabilityUpdated}
          onClose={() => setAvailabilityFor(null)}
        />
      )}

      {claimTarget && (
        <SpotClaimModal
          availability={claimTarget}
          claimHandler={props.claimHandler ? (notes) => props.claimHandler!(claimTarget.id, notes) : undefined}
          onClaim={() => {
            setSelectedMapId(null)
            props.onClaimed()
          }}
          onClose={() => setClaimTarget(null)}
        />
      )}

      {showAddSpot && (
        <Modal
          title="Register a spot"
          description="An admin verifies ownership before it can be shared."
          onClose={() => setShowAddSpot(false)}
        >
          <form onSubmit={submitNewSpot} className="space-y-4">
            {addError && <Alert>{addError}</Alert>}
            <div>
              <Label htmlFor="spotNumber">Spot number</Label>
              <input
                id="spotNumber"
                value={newSpot.spotNumber}
                onChange={(e) => setNewSpot((p) => ({ ...p, spotNumber: e.target.value }))}
                required
                className={inputClass}
                placeholder="e.g. B-14"
              />
            </div>
            <div>
              <Label htmlFor="nearestElevator">Nearest elevator</Label>
              <select
                id="nearestElevator"
                value={newSpot.location}
                onChange={(e) => setNewSpot((p) => ({ ...p, location: e.target.value }))}
                required
                className={inputClass}
              >
                <option value="">Select nearest elevator</option>
                {['Elevator 1', 'Elevator 2', 'Elevator 3', 'Elevator 4'].map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setShowAddSpot(false)}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={adding}>
                {adding ? 'Adding…' : 'Add spot'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink/15 px-6 py-10 text-center">
      <Car className="h-8 w-8 text-ink/25" />
      <p className="mt-3 font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-ink/55">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
