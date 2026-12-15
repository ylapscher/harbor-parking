'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { ParkingSpotWithOwner } from '@/types'

interface SpotVerificationTableProps {
  spots: ParkingSpotWithOwner[]
  onRefresh: () => void
}

export function SpotVerificationTable({ spots, onRefresh }: SpotVerificationTableProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedSpots, setSelectedSpots] = useState<string[]>([])
  const itemsPerPage = 10

  const supabase = createSupabaseBrowserClient()

  const handleSpotAction = async (spotId: string, action: 'verify' | 'unverify' | 'delete') => {
    setLoading(spotId)
    try {
      if (action === 'delete') {
        // Delete associated availabilities first
        await supabase
          .from('availabilities')
          .delete()
          .eq('spot_id', spotId)

        // Delete the spot
        const { error } = await supabase
          .from('parking_spots')
          .delete()
          .eq('id', spotId)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('parking_spots')
          .update({
            is_verified: action === 'verify',
            is_active: action === 'verify', // Only active if verified
            updated_at: new Date().toISOString(),
          })
          .eq('id', spotId)

        if (error) throw error
      }

      onRefresh()
    } catch (error) {
      console.error(`Failed to ${action} spot:`, error)
    } finally {
      setLoading(null)
    }
  }

  const handleBulkAction = async (action: 'verify' | 'unverify' | 'delete') => {
    if (selectedSpots.length === 0) return

    setLoading('bulk')
    try {
      if (action === 'delete') {
        // Delete associated availabilities first
        await supabase
          .from('availabilities')
          .delete()
          .in('spot_id', selectedSpots)

        // Delete the spots
        const { error } = await supabase
          .from('parking_spots')
          .delete()
          .in('id', selectedSpots)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('parking_spots')
          .update({
            is_verified: action === 'verify',
            is_active: action === 'verify', // Only active if verified
            updated_at: new Date().toISOString(),
          })
          .in('id', selectedSpots)

        if (error) throw error
      }

      setSelectedSpots([])
      onRefresh()
    } catch (error) {
      console.error(`Failed to ${action} spots:`, error)
    } finally {
      setLoading(null)
    }
  }

  const filteredSpots = spots.filter(spot => {
    const matchesSearch = spot.spot_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         spot.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         spot.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         spot.profiles?.apartment_number?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === 'all' ||
                         (statusFilter === 'verified' && spot.is_verified) ||
                         (statusFilter === 'pending' && !spot.is_verified)

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(filteredSpots.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentSpots = filteredSpots.slice(startIndex, startIndex + itemsPerPage)

  const toggleSpotSelection = (spotId: string) => {
    setSelectedSpots(prev => 
      prev.includes(spotId) 
        ? prev.filter(id => id !== spotId)
        : [...prev, spotId]
    )
  }

  const toggleAllSpots = () => {
    setSelectedSpots(
      selectedSpots.length === currentSpots.length 
        ? [] 
        : currentSpots.map(spot => spot.id)
    )
  }

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h2 className="text-xl font-bold text-ink">Spot Verification</h2>
          
          {selectedSpots.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-ink/70">
                {selectedSpots.length} selected
              </span>
              <button
                onClick={() => handleBulkAction('verify')}
                disabled={loading === 'bulk'}
                className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink px-3 py-1 rounded text-sm font-medium transition-colors"
              >
                Bulk Verify
              </button>
              <button
                onClick={() => handleBulkAction('unverify')}
                disabled={loading === 'bulk'}
                className="bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-50 text-ink px-3 py-1 rounded text-sm font-medium transition-colors"
              >
                Bulk Reject
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                disabled={loading === 'bulk'}
                className="bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100 disabled:opacity-50 text-ink px-3 py-1 rounded text-sm font-medium transition-colors"
              >
                Bulk Delete
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search spots by number, owner, apartment, or elevator..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'verified' | 'pending')}
            className="px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40"
          >
            <option value="all">All Spots</option>
            <option value="verified">Verified</option>
            <option value="pending">Pending Approval</option>
          </select>
        </div>
      </div>

      {/* Spots Table */}
      <div className="bg-white rounded-lg border border-ink/8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-mist">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedSpots.length === currentSpots.length && currentSpots.length > 0}
                    onChange={toggleAllSpots}
                    className="rounded border-ink/15 bg-mist text-accent-ink focus:ring-accent/50"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Spot #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Owner
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Apartment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Elevator
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Registered
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {currentSpots.map((spot) => (
                <tr key={spot.id} className="hover:bg-stone">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedSpots.includes(spot.id)}
                      onChange={() => toggleSpotSelection(spot.id)}
                      className="rounded border-ink/15 bg-mist text-accent-ink focus:ring-accent/50"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-ink">
                      {spot.spot_number}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-ink">
                      {spot.profiles?.full_name || 'Unknown'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-ink">
                    {spot.profiles?.apartment_number || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 text-sm text-ink">
                    {spot.location || 'Not specified'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      spot.is_verified
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {spot.is_verified ? 'Verified' : 'Pending Approval'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-ink/55">
                    {new Date(spot.created_at ?? 0).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {!spot.is_verified ? (
                        <button
                          onClick={() => handleSpotAction(spot.id, 'verify')}
                          disabled={loading === spot.id}
                          className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink px-2 py-1 rounded text-xs font-medium transition-colors"
                        >
                          {loading === spot.id ? '...' : 'Approve'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSpotAction(spot.id, 'unverify')}
                          disabled={loading === spot.id}
                          className="bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-50 text-ink px-2 py-1 rounded text-xs font-medium transition-colors"
                        >
                          {loading === spot.id ? '...' : 'Reject'}
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleSpotAction(spot.id, 'delete')}
                        disabled={loading === spot.id}
                        className="bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100 disabled:opacity-50 text-ink px-2 py-1 rounded text-xs font-medium transition-colors"
                        title="Delete spot and all associated availabilities"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-mist px-6 py-3 flex items-center justify-between border-t border-ink/15">
            <div className="text-sm text-ink/70">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredSpots.length)} of {filteredSpots.length} spots
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-white ring-1 ring-ink/15 hover:bg-stone disabled:opacity-50 disabled:cursor-not-allowed text-ink rounded text-sm transition-colors"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = currentPage <= 3 ? i + 1 : currentPage - 2 + i
                  if (page > totalPages) return null
                  
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        currentPage === page
                          ? 'bg-accent text-ink'
                          : 'bg-white ring-1 ring-ink/15 hover:bg-stone text-ink/70'
                      }`}
                    >
                      {page}
                    </button>
                  )
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-white ring-1 ring-ink/15 hover:bg-stone disabled:opacity-50 disabled:cursor-not-allowed text-ink rounded text-sm transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}