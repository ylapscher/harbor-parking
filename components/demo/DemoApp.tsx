'use client'

import { useCallback, useMemo, useState } from 'react'
import Link from 'next/link'
import { RotateCcw, Sparkles } from 'lucide-react'
import { DashboardView } from '@/components/dashboard/DashboardView'
import { DemoAdmin } from '@/components/demo/DemoAdmin'
import { AppHeader } from '@/components/layout/AppHeader'
import { buttonVariants } from '@/components/ui/Button'
import { createDemoState, DEMO_BUILDING, DEMO_ME_ID, demoResidentCount, isEvSpot } from '@/lib/demo/data'
import { buildMapSpots } from '@/lib/parking/map'
import type { AvailabilityWithSpot, ClaimWithDetails } from '@/types'
import { cn } from '@/utils/cn'

const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms))

/** Fully client-side copy of the resident + admin experience, backed by seeded data. */
export function DemoApp({ initialRole = 'resident' }: { initialRole?: 'resident' | 'admin' }) {
  const [state, setState] = useState(() => createDemoState())
  const [role, setRole] = useState<'resident' | 'admin'>(initialRole)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [approvedCount, setApprovedCount] = useState(0)

  const flash = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setNotice({ type, message })
    setTimeout(() => setNotice(null), 3200)
  }, [])

  const now = Date.now()
  const live = (a: AvailabilityWithSpot) => Boolean(a.is_active) && new Date(a.end_time).getTime() > now
  const confirmedIds = new Set(state.claims.filter((c) => c.status === 'confirmed').map((c) => c.availability_id))

  const mySpots = state.spots.filter((s) => s.owner_id === DEMO_ME_ID)
  const ownerWindows = Object.fromEntries(
    mySpots.map((s) => [s.id, state.availabilities.find((a) => a.spot_id === s.id && live(a))])
  )
  const availableSpots = state.availabilities
    .filter((a) => live(a) && a.parking_spots.owner_id !== DEMO_ME_ID && a.parking_spots.is_verified && !confirmedIds.has(a.id))
    .sort((a, b) => a.start_time.localeCompare(b.start_time))
  const myClaims = state.claims
    .filter((c) => c.claimer_id === DEMO_ME_ID)
    .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))

  const mapContext = useMemo(
    () => ({ spots: state.spots, availabilities: state.availabilities, claims: state.claims }),
    [state]
  )
  const adminMap = useMemo(
    () => buildMapSpots({ ...mapContext, evSpots: isEvSpot }),
    [mapContext]
  )

  const claimHandler = async (availabilityId: string, notes: string) => {
    await wait()
    if (confirmedIds.has(availabilityId)) throw new Error('This spot has already been claimed by someone else.')
    setState((s) => {
      const availability = s.availabilities.find((a) => a.id === availabilityId)!
      const claim: ClaimWithDetails = {
        id: `claim-${Date.now()}`,
        availability_id: availabilityId,
        claimer_id: DEMO_ME_ID,
        status: 'confirmed',
        notes,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        availabilities: availability,
        profiles: { full_name: s.me.full_name, apartment_number: s.me.apartment_number, email: s.me.email },
      }
      return { ...s, claims: [claim, ...s.claims] }
    })
  }

  const header = (
    <>
      <div className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 text-sm sm:px-8">
          <p className="flex items-center gap-2 text-white/75">
            <Sparkles className="h-4 w-4 text-accent" />
            <span>
              <span className="font-medium text-white">Interactive demo</span>: {DEMO_BUILDING.name}, seeded data, nothing is saved.
            </span>
          </p>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-white/10 p-0.5" role="tablist" aria-label="Demo role">
              {(['resident', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  role="tab"
                  aria-selected={role === r}
                  onClick={() => setRole(r)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium capitalize transition',
                    role === r ? 'bg-accent text-ink' : 'text-white/70 hover:text-white'
                  )}
                >
                  {r === 'admin' ? 'Building admin' : 'Resident'}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setState(createDemoState())
                setApprovedCount(0)
                flash('Demo data reset.')
              }}
              className="rounded-full p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="Reset demo"
              title="Reset demo"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <AppHeader
        homeHref="/"
        links={[
          { label: 'Dashboard', onClick: () => setRole('resident'), active: role === 'resident' },
          { label: 'Admin', onClick: () => setRole('admin'), active: role === 'admin' },
          { label: 'Back to site', href: '/' },
        ]}
        userName={state.me.full_name ?? 'Alex Rivera'}
        isApproved
        actions={
          <Link href="/#get-started" className={buttonVariants({ size: 'sm' })}>
            Get Harbor
          </Link>
        }
      />
    </>
  )

  if (role === 'admin') {
    return (
      <div className="min-h-screen bg-paper">
        {header}
        <DemoAdmin
          pendingResidents={state.pendingResidents}
          unverifiedSpots={state.spots.filter((s) => !s.is_verified)}
          claims={[...state.claims].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))}
          mapSpots={adminMap}
          totals={{
            residents: demoResidentCount + approvedCount,
            spots: state.spots.length,
            verified: state.spots.filter((s) => s.is_verified).length,
            activeClaims: confirmedIds.size,
          }}
          onApproveResident={(id) => {
            setState((s) => ({ ...s, pendingResidents: s.pendingResidents.filter((p) => p.id !== id) }))
            setApprovedCount((n) => n + 1)
          }}
          onRejectResident={(id) =>
            setState((s) => ({ ...s, pendingResidents: s.pendingResidents.filter((p) => p.id !== id) }))
          }
          onVerifySpot={(id) =>
            setState((s) => ({ ...s, spots: s.spots.map((sp) => (sp.id === id ? { ...sp, is_verified: true } : sp)) }))
          }
          onRejectSpot={(id) => setState((s) => ({ ...s, spots: s.spots.filter((sp) => sp.id !== id) }))}
        />
      </div>
    )
  }

  return (
    <DashboardView
      headerSlot={header}
      buildingName={`${DEMO_BUILDING.name} · ${DEMO_BUILDING.address}`}
      user={{ id: DEMO_ME_ID, name: state.me.full_name ?? 'Alex', isApproved: true }}
      mySpots={mySpots}
      availableSpots={availableSpots}
      myClaims={myClaims}
      ownerWindows={ownerWindows}
      mapContext={mapContext}
      isEv={isEvSpot}
      notice={notice}
      skipClaimCheck
      claimHandler={claimHandler}
      saveWindowHandler={async (spotId, input, existingId) => {
        await wait()
        setState((s) => {
          if (existingId) {
            return {
              ...s,
              availabilities: s.availabilities.map((a) =>
                a.id === existingId
                  ? { ...a, ...input, notes: input.notes || a.notes, updated_at: new Date().toISOString() }
                  : a
              ),
            }
          }
          const spot = s.spots.find((sp) => sp.id === spotId)!
          const availability: AvailabilityWithSpot = {
            id: `avail-${Date.now()}`,
            spot_id: spotId,
            ...input,
            notes: input.notes || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            parking_spots: spot,
          }
          return { ...s, availabilities: [...s.availabilities, availability] }
        })
      }}
      onAvailabilityUpdated={() => flash('Sharing window saved. Neighbors can see it now.')}
      onClaimed={() => flash('Spot claimed. It’s yours for the window.')}
      onReleaseClaim={(claimId) => {
        setState((s) => ({
          ...s,
          claims: s.claims.map((c) => (c.id === claimId ? { ...c, status: 'released' } : c)),
        }))
        flash('Spot released. It’s open for neighbors again.')
      }}
      onDeleteSpot={(spotId) => {
        setState((s) => ({ ...s, spots: s.spots.filter((sp) => sp.id !== spotId) }))
        flash('Spot removed.')
      }}
      onAddSpot={async (spotNumber, location) => {
        await wait(300)
        if (state.spots.some((s) => s.spot_number.toLowerCase() === spotNumber.toLowerCase())) {
          return 'A parking spot with this number already exists.'
        }
        setState((s) => ({
          ...s,
          spots: [
            ...s.spots,
            {
              id: `spot-${spotNumber}-${Date.now()}`,
              owner_id: DEMO_ME_ID,
              spot_number: spotNumber.toUpperCase(),
              location,
              is_active: true,
              is_verified: false,
              description: null,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              profiles: { full_name: s.me.full_name, apartment_number: s.me.apartment_number, email: s.me.email },
            },
          ],
        }))
        flash(`Spot ${spotNumber.toUpperCase()} added. Switch to Building admin to verify it.`)
        return null
      }}
    />
  )
}
