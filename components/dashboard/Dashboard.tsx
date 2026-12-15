'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { ParkingSpotWithOwner, AvailabilityWithSpot, ClaimWithDetails } from '@/types'
import { useAuth } from '../providers/AuthProvider'
import { DashboardView } from './DashboardView'

/** Supabase-backed container. All presentation lives in DashboardView. */
export function Dashboard() {
  const { user, profile, loading: authLoading } = useAuth()!
  const [mySpots, setMySpots] = useState<ParkingSpotWithOwner[]>([])
  const [availableSpots, setAvailableSpots] = useState<AvailabilityWithSpot[]>([])
  const [myClaims, setMyClaims] = useState<ClaimWithDetails[]>([])
  const [ownerWindows, setOwnerWindows] = useState<Record<string, AvailabilityWithSpot>>({})
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const supabase = useMemo(() => createSupabaseBrowserClient(), [])

  const flash = (type: 'success' | 'error', message: string) => {
    setNotice({ type, message })
    setTimeout(() => setNotice(null), type === 'success' ? 3000 : 5000)
  }

  const fetchData = useCallback(async () => {
    if (!user) return

    try {
      // User's parking spots with owner profile info
      const { data: spots } = await supabase
        .from('parking_spots')
        .select(`
          *,
          profiles!parking_spots_owner_id_fkey(
            full_name,
            apartment_number,
            email
          )
        `)
        .eq('owner_id', user.id)
        .order('spot_number', { ascending: true })

      setMySpots(spots || [])

      // Active sharing windows on the user's own spots
      const spotIds = (spots || []).map((s) => s.id)
      if (spotIds.length > 0) {
        const { data: own } = await supabase
          .from('availabilities')
          .select('*')
          .in('spot_id', spotIds)
          .eq('is_active', true)
          .gt('end_time', new Date().toISOString())
          .order('start_time', { ascending: true })
        const windows: Record<string, AvailabilityWithSpot> = {}
        own?.forEach((a) => {
          const spot = spots!.find((s) => s.id === a.spot_id)
          if (spot && !windows[a.spot_id]) windows[a.spot_id] = { ...a, parking_spots: spot }
        })
        setOwnerWindows(windows)
      } else {
        setOwnerWindows({})
      }

      // Neighbors' open availabilities
      const { data: available } = await supabase
        .from('availabilities')
        .select(`
          *,
          parking_spots!inner (
            *,
            profiles!inner (
              id,
              full_name,
              apartment_number,
              email
            )
          )
        `)
        .eq('is_active', true)
        .gt('end_time', new Date().toISOString())
        .eq('parking_spots.is_verified', true) // Only show verified spots
        .neq('parking_spots.owner_id', user.id)
        .order('start_time', { ascending: true })

      // Filter out availabilities that already have a confirmed claim
      const { data: confirmedClaims } = await supabase
        .from('claims')
        .select('availability_id')
        .eq('status', 'confirmed')

      const claimedAvailabilityIds = new Set(confirmedClaims?.map((claim) => claim.availability_id) || [])
      setAvailableSpots(available?.filter((a) => !claimedAvailabilityIds.has(a.id)) || [])

      // User's claims with related availability and spot owner details
      const { data: claims } = await supabase
        .from('claims')
        .select(`
          *,
          profiles!claims_claimer_id_fkey(
            full_name,
            apartment_number,
            email
          ),
          availabilities!inner (
            *,
            parking_spots!inner (
              *,
              profiles!inner (
                id,
                full_name,
                apartment_number,
                email
              )
            )
          )
        `)
        .eq('claimer_id', user.id)
        .order('created_at', { ascending: false })

      setMyClaims(claims || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      flash('error', 'Failed to load dashboard data. Please refresh the page.')
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  useEffect(() => {
    if (user) fetchData()
  }, [user, fetchData])

  const handleReleaseClaim = async (claimId: string) => {
    try {
      const response = await fetch('/api/claims', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: claimId, action: 'release' }),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to release spot')
      }
      await fetchData()
      flash('success', 'Spot released. Thanks for giving it back early!')
    } catch (err) {
      console.error('Failed to release spot:', err)
      flash('error', (err as Error).message)
    }
  }

  const handleDeleteSpot = async (spotId: string) => {
    try {
      const response = await fetch('/api/parking-spots?id=' + encodeURIComponent(spotId), { method: 'DELETE' })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to delete spot')
      }
      await fetchData()
    } catch (err) {
      console.error('Failed to delete spot:', err)
      flash('error', (err as Error).message)
    }
  }

  const handleAddSpot = async (spotNumber: string, location: string): Promise<string | null> => {
    if (!user || !profile?.is_approved) return 'Your account must be approved first.'

    const { error } = await supabase
      .from('parking_spots')
      .insert([
        {
          spot_number: spotNumber,
          location,
          description: '',
          owner_id: user.id,
          is_active: false,
          is_verified: profile.is_admin || false,
        },
      ])
      .select()

    if (error) {
      console.error('Error trying to add new parking spot:', error)
      return error.code === '23505'
        ? 'A parking spot with this number already exists.'
        : error.message
    }

    flash('success', `Spot ${spotNumber} added${profile.is_admin ? '' : ' and sent for verification'}.`)
    fetchData()
    return null
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-paper">
        <div className="mx-auto max-w-7xl space-y-8 px-5 py-10 sm:px-8">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-stone" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone" />
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-3xl bg-stone" />
        </div>
      </div>
    )
  }

  return (
    <DashboardView
      user={{ id: user?.id, name: profile?.full_name || user?.email || 'neighbor', isApproved: Boolean(profile?.is_approved) }}
      mySpots={mySpots}
      availableSpots={availableSpots}
      myClaims={myClaims}
      ownerWindows={ownerWindows}
      notice={notice}
      onAddSpot={handleAddSpot}
      onDeleteSpot={handleDeleteSpot}
      onReleaseClaim={handleReleaseClaim}
      onBeforeClaim={async () => {
        await fetchData()
      }}
      onClaimed={() => {
        fetchData()
        flash('success', 'Spot claimed. It’s yours for the window.')
      }}
      onAvailabilityUpdated={() => {
        fetchData()
        flash('success', 'Sharing window saved.')
      }}
    />
  )
}
