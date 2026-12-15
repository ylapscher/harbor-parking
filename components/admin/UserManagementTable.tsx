'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { Profile } from '@/types'

interface ExtendedProfile extends Profile {
  parking_spots_count?: number
  claims_count?: number
  last_activity?: string
}

interface UserManagementTableProps {
  users: ExtendedProfile[]
  onRefresh: () => void
}

export function UserManagementTable({ users, onRefresh }: UserManagementTableProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'admin'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const itemsPerPage = 10

  const supabase = createSupabaseBrowserClient()

  const handleUserAction = async (userId: string, action: 'approve' | 'reject' | 'make_admin' | 'remove_admin') => {
    setLoading(userId)
    try {
      let updateData: Partial<Profile> = {}
      
      switch (action) {
        case 'approve':
          updateData = { is_approved: true }
          break
        case 'reject':
          updateData = { is_approved: false }
          break
        case 'make_admin':
          updateData = { is_admin: true, is_approved: true }
          break
        case 'remove_admin':
          updateData = { is_admin: false }
          break
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          ...updateData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      if (error) throw error

      onRefresh()
    } catch (error) {
      console.error(`Failed to ${action} user:`, error)
    } finally {
      setLoading(null)
    }
  }

  const handleBulkAction = async (action: 'approve' | 'reject') => {
    if (selectedUsers.length === 0) return

    setLoading('bulk')
    try {
      const updateData = action === 'approve' ? { is_approved: true } : { is_approved: false }

      const { error } = await supabase
        .from('profiles')
        .update({
          ...updateData,
          updated_at: new Date().toISOString(),
        })
        .in('id', selectedUsers)

      if (error) throw error

      setSelectedUsers([])
      onRefresh()
    } catch (error) {
      console.error(`Failed to ${action} users:`, error)
    } finally {
      setLoading(null)
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.apartment_number.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === 'all' ||
                         (statusFilter === 'pending' && !user.is_approved) ||
                         (statusFilter === 'approved' && user.is_approved && !user.is_admin) ||
                         (statusFilter === 'admin' && user.is_admin)

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage)

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const toggleAllUsers = () => {
    setSelectedUsers(
      selectedUsers.length === currentUsers.length 
        ? [] 
        : currentUsers.map(user => user.id)
    )
  }

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h2 className="text-xl font-bold text-ink">User Management</h2>
          
          {selectedUsers.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-ink/70">
                {selectedUsers.length} selected
              </span>
              <button
                onClick={() => handleBulkAction('approve')}
                disabled={loading === 'bulk'}
                className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink px-3 py-1 rounded text-sm font-medium transition-colors"
              >
                Bulk Approve
              </button>
              <button
                onClick={() => handleBulkAction('reject')}
                disabled={loading === 'bulk'}
                className="bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100 disabled:opacity-50 text-ink px-3 py-1 rounded text-sm font-medium transition-colors"
              >
                Bulk Reject
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search users by name, email, or apartment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'approved' | 'admin')}
            className="px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40"
          >
            <option value="all">All Users</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved Users</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-ink/8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-mist">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === currentUsers.length && currentUsers.length > 0}
                    onChange={toggleAllUsers}
                    className="rounded border-ink/15 bg-mist text-accent-ink focus:ring-accent/50"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Apartment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Spots
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Claims
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-ink/70 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {currentUsers.map((user) => (
                <tr key={user.id} className="hover:bg-stone">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => toggleUserSelection(user.id)}
                      className="rounded border-ink/15 bg-mist text-accent-ink focus:ring-accent/50"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-ink">
                        {user.full_name || 'No name provided'}
                      </div>
                      <div className="text-sm text-ink/55">{user.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-ink">
                    {user.apartment_number}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.is_approved
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {user.is_approved ? 'Approved' : 'Pending'}
                      </span>
                      {user.is_admin && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Admin
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-ink">
                    {user.parking_spots_count || 0}
                  </td>
                  <td className="px-6 py-4 text-sm text-ink">
                    {user.claims_count || 0}
                  </td>
                  <td className="px-6 py-4 text-sm text-ink/55">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {!user.is_approved && (
                        <>
                          <button
                            onClick={() => handleUserAction(user.id, 'approve')}
                            disabled={loading === user.id}
                            className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink px-2 py-1 rounded text-xs font-medium transition-colors"
                          >
                            {loading === user.id ? '...' : 'Approve'}
                          </button>
                          <button
                            onClick={() => handleUserAction(user.id, 'reject')}
                            disabled={loading === user.id}
                            className="bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100 disabled:opacity-50 text-ink px-2 py-1 rounded text-xs font-medium transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      
                      {user.is_approved && !user.is_admin && (
                        <button
                          onClick={() => handleUserAction(user.id, 'make_admin')}
                          disabled={loading === user.id}
                          className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink px-2 py-1 rounded text-xs font-medium transition-colors"
                        >
                          Make Admin
                        </button>
                      )}
                      
                      {user.is_admin && (
                        <button
                          onClick={() => handleUserAction(user.id, 'remove_admin')}
                          disabled={loading === user.id}
                          className="bg-white ring-1 ring-ink/15 hover:bg-stone disabled:opacity-50 text-ink px-2 py-1 rounded text-xs font-medium transition-colors"
                        >
                          Remove Admin
                        </button>
                      )}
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
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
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