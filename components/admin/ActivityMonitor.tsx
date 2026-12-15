'use client'

import { useState } from 'react'

interface Activity {
  type: string
  id: string
  created_at: string
  user: string
  description: string
  status: string
}

interface ActivityMonitorProps {
  activities: Activity[]
  onRefresh: () => void
}

export function ActivityMonitor({ activities, onRefresh }: ActivityMonitorProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'claim' | 'availability'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'confirmed' | 'cancelled'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.user?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = typeFilter === 'all' || activity.type === typeFilter

    const matchesStatus = statusFilter === 'all' || activity.status === statusFilter

    return matchesSearch && matchesType && matchesStatus
  })

  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentActivities = filteredActivities.slice(startIndex, startIndex + itemsPerPage)

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'claim':
        return '🚗'
      case 'availability':
        return '📅'
      default:
        return '📋'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'cancelled':
      case 'expired':
        return 'bg-red-100 text-red-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-ink">Activity Monitor</h2>
            <button
              onClick={onRefresh}
              className="bg-accent hover:bg-accent-strong text-ink font-semibold px-3 py-1 rounded text-sm font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
          
          <div className="text-sm text-ink/70">
            {filteredActivities.length} activities found
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search activities by description or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            />
          </div>
          
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'claim' | 'availability')}
            className="px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40"
          >
            <option value="all">All Types</option>
            <option value="claim">Claims</option>
            <option value="availability">Availabilities</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'pending' | 'confirmed' | 'cancelled')}
            className="px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-lg border border-ink/8">
        <div className="p-6">
          <div className="space-y-4">
            {currentActivities.map((activity, index) => (
              <div key={`${activity.type}-${activity.id}-${index}`} className="flex items-start gap-4 p-4 bg-mist rounded-lg border border-ink/15">
                <div className="text-2xl">{getActivityIcon(activity.type)}</div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-ink font-medium">{activity.description}</p>
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusColor(activity.status)}`}>
                      {activity.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-ink/55">
                    <span>👤 {activity.user || 'Unknown User'}</span>
                    <span>📅 {new Date(activity.created_at).toLocaleString()}</span>
                    <span className="capitalize">🏷️ {activity.type}</span>
                  </div>
                </div>
              </div>
            ))}

            {currentActivities.length === 0 && (
              <div className="text-center py-12">
                <div className="text-ink/55 mb-4">
                  <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <p className="text-ink/55 text-lg mb-2">No activities found</p>
                <p className="text-ink/50 text-sm">
                  {searchTerm || typeFilter !== 'all' || statusFilter !== 'all'
                    ? 'Try adjusting your filters'
                    : 'Activity will appear here as users interact with the system'
                  }
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-mist px-6 py-3 flex items-center justify-between border-t border-ink/15">
            <div className="text-sm text-ink/70">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredActivities.length)} of {filteredActivities.length} activities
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