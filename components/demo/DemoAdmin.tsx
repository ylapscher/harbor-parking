'use client'

import { Activity, Check, ClipboardCheck, Download, UserCheck, Users, X } from 'lucide-react'
import { GarageMap, type MapSpot } from '@/components/parking/GarageMap'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { formatWhen } from '@/lib/parking/format'
import type { ClaimWithDetails, ParkingSpotWithOwner, Profile } from '@/types'

function timeAgo(iso: string | null) {
  if (!iso) return ''
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (mins < 60) return `${Math.max(mins, 1)}m ago`
  const hrs = Math.round(mins / 60)
  return hrs < 48 ? `${hrs}h ago` : `${Math.round(hrs / 24)}d ago`
}

export function DemoAdmin({
  pendingResidents,
  unverifiedSpots,
  claims,
  mapSpots,
  totals,
  onApproveResident,
  onRejectResident,
  onVerifySpot,
  onRejectSpot,
}: {
  pendingResidents: Profile[]
  unverifiedSpots: ParkingSpotWithOwner[]
  claims: ClaimWithDetails[]
  mapSpots: MapSpot[]
  totals: { residents: number; spots: number; verified: number; activeClaims: number }
  onApproveResident: (id: string) => void
  onRejectResident: (id: string) => void
  onVerifySpot: (id: string) => void
  onRejectSpot: (id: string) => void
}) {
  const kpis = [
    { label: 'Residents', value: totals.residents, icon: Users },
    { label: 'Awaiting approval', value: pendingResidents.length, icon: UserCheck, accent: pendingResidents.length > 0 },
    { label: 'Verified spots', value: `${totals.verified}/${totals.spots}`, icon: ClipboardCheck },
    { label: 'Active claims', value: totals.activeClaims, icon: Activity },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink/50">Building administration</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-ink sm:text-4xl">Admin console</h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => alert('In the live app this exports users, spots and claims as CSV.')}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {kpis.map((k) => (
          <div key={k.label} className={k.accent ? 'rounded-2xl bg-ink p-5 text-white' : 'rounded-2xl bg-white p-5 ring-1 ring-ink/8'}>
            <div className="flex items-center justify-between">
              <p className={k.accent ? 'text-sm text-white/60' : 'text-sm text-ink/55'}>{k.label}</p>
              <span className={k.accent ? 'grid h-8 w-8 place-items-center rounded-full bg-accent text-ink' : 'grid h-8 w-8 place-items-center rounded-full bg-stone text-ink/70'}>
                <k.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-4xl font-semibold tracking-tight">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <CardHeader title="Resident approvals" description="New sign-ups are locked out until you approve them" />
          <ul className="mt-5 divide-y divide-ink/8">
            {pendingResidents.length === 0 && <li className="py-6 text-center text-sm text-ink/50">All caught up 🎉</li>}
            {pendingResidents.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-stone text-sm font-semibold text-ink/70">
                  {r.full_name?.[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{r.full_name}</p>
                  <p className="truncate text-xs text-ink/50">
                    Apt {r.apartment_number} · {r.email} · {timeAgo(r.created_at)}
                  </p>
                </div>
                <Button size="icon" variant="outline" aria-label={`Reject ${r.full_name}`} onClick={() => onRejectResident(r.id)}>
                  <X className="h-4 w-4" />
                </Button>
                <Button size="sm" onClick={() => onApproveResident(r.id)}>
                  <Check className="h-4 w-4" /> Approve
                </Button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader title="Spot verification" description="Confirm residents actually own the spots they register" />
          <ul className="mt-5 divide-y divide-ink/8">
            {unverifiedSpots.length === 0 && <li className="py-6 text-center text-sm text-ink/50">No spots awaiting verification</li>}
            {unverifiedSpots.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink font-mono text-xs font-semibold text-accent">
                  {s.spot_number}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">
                    {s.profiles.full_name} <span className="font-normal text-ink/50">· Apt {s.profiles.apartment_number}</span>
                  </p>
                  <p className="text-xs text-ink/50">Near {s.location} · registered {timeAgo(s.created_at)}</p>
                </div>
                <Button size="icon" variant="outline" aria-label={`Reject spot ${s.spot_number}`} onClick={() => onRejectSpot(s.id)}>
                  <X className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ink" onClick={() => onVerifySpot(s.id)}>
                  Verify
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <GarageMap spots={mapSpots} title="Live occupancy · P1" />
        <Card className="p-5 sm:p-6">
          <CardHeader title="Activity" description="Latest claims across the building" />
          <ul className="mt-5 space-y-4">
            {claims.slice(0, 7).map((c) => (
              <li key={c.id} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent ring-4 ring-accent-soft" />
                <div className="min-w-0 flex-1">
                  <p className="text-ink">
                    <span className="font-medium">{c.profiles.full_name}</span>{' '}
                    {c.status === 'released' ? 'released' : 'claimed'} spot{' '}
                    <span className="whitespace-nowrap font-mono">{c.availabilities.parking_spots.spot_number}</span>
                  </p>
                  <p className="text-xs text-ink/50">
                    {timeAgo(c.created_at)} · until {formatWhen(c.availabilities.end_time)}
                  </p>
                </div>
                <Badge tone={c.status === 'confirmed' ? 'available' : 'neutral'} className="h-fit capitalize">
                  {c.status}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
