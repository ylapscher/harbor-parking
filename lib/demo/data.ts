import type {
  AvailabilityWithSpot,
  ClaimWithDetails,
  ParkingSpotWithOwner,
  Profile,
} from '@/types'

/**
 * Seeded, fictional building used by the public /demo route. Everything is
 * generated relative to "now" so windows always look current. Nothing here
 * touches Supabase.
 */

export const DEMO_BUILDING = {
  name: 'The Wharf Residences',
  address: '120 Pier Street',
  level: 'Level P1',
}

type Resident = Pick<Profile, 'id' | 'full_name' | 'apartment_number' | 'email'>

const residents: Resident[] = [
  ['me', 'Alex Rivera', '9C'],
  ['r1', 'Priya Shah', '12B'],
  ['r2', 'Marcus Lee', '8A'],
  ['r3', 'Hannah Okafor', '15C'],
  ['r4', 'Diego Morales', '3D'],
  ['r5', 'Sofia Rossi', '6F'],
  ['r6', 'Noah Kim', '11A'],
  ['r7', 'Grace Liu', '4B'],
  ['r8', 'Owen Brooks', '14E'],
  ['r9', 'Leila Haddad', '7C'],
  ['r10', 'Sam Patel', '10D'],
  ['r11', 'Ava Martin', '2A'],
  ['r12', 'Ben Cohen', '5E'],
].map(([id, full_name, apartment_number]) => ({
  id,
  full_name,
  apartment_number,
  email: `${full_name.split(' ')[0].toLowerCase()}@example.com`,
}))

export const DEMO_ME_ID = 'me'

const byId = (id: string) => residents.find((r) => r.id === id)!

const EV_SPOTS = new Set(['A-02', 'A-03', 'B-11'])

export function isEvSpot(label: string) {
  return EV_SPOTS.has(label)
}

/** [spot label, owner id, verified] */
const spotSeed: [string, string, boolean][] = [
  ['A-01', 'r1', true], ['A-02', 'r2', true], ['A-03', 'r3', true], ['A-04', 'r4', true],
  ['A-05', 'r5', true], ['A-06', 'r6', true], ['A-07', 'r7', true], ['A-08', 'r8', true],
  ['A-09', 'r9', true], ['A-10', 'r10', true], ['A-11', 'me', false], ['A-12', 'r11', true],
  ['B-01', 'r12', true], ['B-02', 'r1', true], ['B-03', 'r2', true], ['B-04', 'r3', true],
  ['B-05', 'r4', true], ['B-06', 'r5', true], ['B-07', 'me', true], ['B-08', 'r6', true],
  ['B-09', 'r7', true], ['B-10', 'r8', true], ['B-11', 'r9', true], ['B-12', 'r10', true],
]

const elevatorFor = (label: string) => {
  const n = Number(label.slice(2))
  return n <= 4 ? 'Elevator 1' : n <= 8 ? 'Elevator 2' : 'Elevator 3'
}

export interface DemoState {
  me: Profile
  spots: ParkingSpotWithOwner[]
  availabilities: AvailabilityWithSpot[]
  claims: ClaimWithDetails[]
  pendingResidents: Profile[]
}

export function createDemoState(now = new Date()): DemoState {
  const iso = (d: Date) => d.toISOString()
  const created = iso(new Date(now.getTime() - 1000 * 60 * 60 * 24 * 40))
  const at = (hoursFromNow: number) => {
    const d = new Date(now)
    d.setMinutes(0, 0, 0)
    d.setHours(d.getHours() + hoursFromNow)
    return d
  }

  const spots: ParkingSpotWithOwner[] = spotSeed.map(([label, ownerId, verified]) => {
    const owner = byId(ownerId)
    return {
      id: `spot-${label}`,
      owner_id: ownerId,
      spot_number: label,
      location: elevatorFor(label),
      is_active: true,
      is_verified: verified,
      description: isEvSpot(label) ? 'EV charger (Level 2)' : null,
      created_at: created,
      updated_at: created,
      profiles: {
        full_name: owner.full_name,
        apartment_number: owner.apartment_number,
        email: owner.email,
      },
    }
  })
  const spot = (label: string) => spots.find((s) => s.spot_number === label)!

  /** [spot, startOffsetH, endOffsetH, notes] */
  const windows: [string, number, number, string | null][] = [
    ['A-02', -2, 7, 'EV charger works, please unplug when done'],
    ['A-03', -1, 26, 'Away for the weekend'],
    ['A-06', 0, 10, null],
    ['A-09', 2, 14, 'Compact cars only, there is a pillar on the left'],
    ['B-02', -3, 5, null],
    ['B-04', 4, 52, 'Traveling for work until Thursday'],
    ['B-09', 1, 9, 'Office day'],
    ['B-11', 6, 30, null],
    ['B-12', -4, 20, 'Guests welcome'],
    ['A-12', -1, 12, null],
    ['B-07', 1, 11, 'Visiting family, back tonight'],
  ]

  const availabilities: AvailabilityWithSpot[] = windows.map(([label, s, e, notes]) => ({
    id: `avail-${label}`,
    spot_id: spot(label).id,
    start_time: iso(at(s)),
    end_time: iso(at(e)),
    notes,
    is_active: true,
    created_at: iso(at(s - 6)),
    updated_at: iso(at(s - 6)),
    parking_spots: spot(label),
  }))
  const avail = (label: string) => availabilities.find((a) => a.parking_spots.spot_number === label)!

  const claim = (
    id: string,
    label: string,
    claimerId: string,
    status: string,
    createdHoursAgo: number,
    notes: string | null = null
  ): ClaimWithDetails => {
    const claimer = byId(claimerId)
    return {
      id,
      availability_id: avail(label).id,
      claimer_id: claimerId,
      status,
      notes,
      created_at: iso(new Date(now.getTime() - createdHoursAgo * 3600_000)),
      updated_at: iso(new Date(now.getTime() - createdHoursAgo * 3600_000)),
      availabilities: avail(label),
      profiles: {
        full_name: claimer.full_name,
        apartment_number: claimer.apartment_number,
        email: claimer.email,
      },
    }
  }

  const claims: ClaimWithDetails[] = [
    claim('claim-1', 'B-12', 'me', 'confirmed', 2, 'My parents visiting, silver Camry'),
    claim('claim-2', 'A-06', 'r4', 'confirmed', 1),
    claim('claim-3', 'B-02', 'r8', 'confirmed', 3),
    claim('claim-4', 'A-12', 'r5', 'confirmed', 1),
    claim('claim-5', 'B-07', 'r7', 'confirmed', 0.5, 'Plumber visit, white van'),
    claim('claim-6', 'A-09', 'me', 'released', 30),
  ]

  const me: Profile = {
    id: 'me',
    full_name: 'Alex Rivera',
    apartment_number: '9C',
    email: 'alex@example.com',
    phone_number: null,
    is_admin: true,
    is_approved: true,
    created_at: created,
    updated_at: created,
  }

  const pendingResidents: Profile[] = [
    ['p1', 'Jordan Ellis', '13A', 3],
    ['p2', 'Mei Tanaka', '5B', 20],
    ['p3', 'Chris Novak', '16D', 46],
  ].map(([id, full_name, apartment_number, hoursAgo]) => ({
    id: id as string,
    full_name: full_name as string,
    apartment_number: apartment_number as string,
    email: `${(full_name as string).split(' ')[0].toLowerCase()}@example.com`,
    phone_number: null,
    is_admin: false,
    is_approved: false,
    created_at: iso(new Date(now.getTime() - (hoursAgo as number) * 3600_000)),
    updated_at: iso(new Date(now.getTime() - (hoursAgo as number) * 3600_000)),
  }))

  return { me, spots, availabilities, claims, pendingResidents }
}

export const demoResidentCount = residents.length
