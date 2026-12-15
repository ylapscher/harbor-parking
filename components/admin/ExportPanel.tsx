'use client'

import { useState } from 'react'
import { Profile, ParkingSpotWithOwner } from '@/types'

interface ExtendedProfile extends Profile {
  parking_spots_count?: number
  claims_count?: number
  last_activity?: string
}


interface Activity {
  type: string
  id: string
  created_at: string
  user: string
  description: string
  status: string
}

interface ExportPanelProps {
  users: ExtendedProfile[]
  spots: ParkingSpotWithOwner[]
  activities: Activity[]
}

export function ExportPanel({ users, spots, activities }: ExportPanelProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv')

  const downloadCSV = (data: Record<string, unknown>[], filename: string, headers: string[]) => {
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header.toLowerCase().replace(/\s+/g, '_')] || ''
        return `"${String(value).replace(/"/g, '""')}"`
      }).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const downloadJSON = (data: Record<string, unknown>[] | Record<string, unknown>, filename: string) => {
    const jsonContent = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}.json`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const handleExport = (type: 'users' | 'spots' | 'activities' | 'full') => {
    setLoading(type)
    
    try {
      const timestamp = new Date().toISOString().split('T')[0]
      
      if (type === 'users') {
        const userData = users.map(user => ({
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          apartment_number: user.apartment_number,
          phone_number: user.phone_number,
          is_approved: user.is_approved,
          is_admin: user.is_admin,
          parking_spots_count: user.parking_spots_count || 0,
          claims_count: user.claims_count || 0,
          created_at: user.created_at,
          updated_at: user.updated_at,
        }))

        if (exportFormat === 'csv') {
          downloadCSV(userData, `users-${timestamp}`, [
            'ID', 'Full Name', 'Email', 'Apartment Number', 'Phone Number',
            'Is Approved', 'Is Admin', 'Parking Spots Count', 'Claims Count',
            'Created At', 'Updated At'
          ])
        } else {
          downloadJSON(userData, `users-${timestamp}`)
        }
      } else if (type === 'spots') {
        const spotData = spots.map(spot => ({
          id: spot.id,
          spot_number: spot.spot_number,
          owner_id: spot.owner_id,
          owner_name: spot.profiles?.full_name,
          owner_apartment: spot.profiles?.apartment_number,
          building_section: spot.location,
          is_verified: spot.is_active,
          created_at: spot.created_at,
          updated_at: spot.updated_at,
        }))

        if (exportFormat === 'csv') {
          downloadCSV(spotData, `parking-spots-${timestamp}`, [
            'ID', 'Spot Number', 'Owner ID', 'Owner Name', 'Owner Apartment',
            'Building Section', 'Is Verified', 'Created At', 'Updated At'
          ])
        } else {
          downloadJSON(spotData, `parking-spots-${timestamp}`)
        }
      } else if (type === 'activities') {
        const activityData = activities.map(activity => ({
          type: activity.type,
          id: activity.id,
          user: activity.user,
          description: activity.description,
          status: activity.status,
          created_at: activity.created_at,
        }))

        if (exportFormat === 'csv') {
          downloadCSV(activityData, `activities-${timestamp}`, [
            'Type', 'ID', 'User', 'Description', 'Status', 'Created At'
          ])
        } else {
          downloadJSON(activityData, `activities-${timestamp}`)
        }
      } else if (type === 'full') {
        const fullReport = {
          generated_at: new Date().toISOString(),
          summary: {
            total_users: users.length,
            pending_approvals: users.filter(u => !u.is_approved).length,
            total_spots: spots.length,
            unverified_spots: spots.filter(s => !s.is_active).length,
            total_activities: activities.length,
          },
          users: users.map(user => ({
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            apartment_number: user.apartment_number,
            phone_number: user.phone_number,
            is_approved: user.is_approved,
            is_admin: user.is_admin,
            parking_spots_count: user.parking_spots_count || 0,
            claims_count: user.claims_count || 0,
            created_at: user.created_at,
            updated_at: user.updated_at,
          })),
          parking_spots: spots.map(spot => ({
            id: spot.id,
            spot_number: spot.spot_number,
            owner_id: spot.owner_id,
            owner_name: spot.profiles?.full_name,
            owner_apartment: spot.profiles?.apartment_number,
            building_section: spot.location,
            is_verified: spot.is_active,
            created_at: spot.created_at,
            updated_at: spot.updated_at,
          })),
          recent_activities: activities.map(activity => ({
            type: activity.type,
            id: activity.id,
            user: activity.user,
            description: activity.description,
            status: activity.status,
            created_at: activity.created_at,
          })),
        }

        downloadJSON(fullReport, `harbor-parking-full-report-${timestamp}`)
      }
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setLoading(null)
    }
  }

  const generateSystemReport = () => {
    const approvedUsers = users.filter(u => u.is_approved)
    const pendingUsers = users.filter(u => !u.is_approved)
    const verifiedSpots = spots.filter(s => s.is_active)
    const unverifiedSpots = spots.filter(s => !s.is_active)
    const recentActivities = activities.slice(0, 10)

    return {
      summary: {
        totalUsers: users.length,
        approvedUsers: approvedUsers.length,
        pendingUsers: pendingUsers.length,
        totalSpots: spots.length,
        verifiedSpots: verifiedSpots.length,
        unverifiedSpots: unverifiedSpots.length,
        totalActivities: activities.length,
      },
      topActiveUsers: approvedUsers
        .sort((a, b) => (b.claims_count || 0) - (a.claims_count || 0))
        .slice(0, 5),
      recentActivities,
    }
  }

  const report = generateSystemReport()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <h2 className="text-xl font-bold text-ink mb-4">Export & Reports</h2>
        
        <div className="flex items-center gap-4 mb-4">
          <label className="text-ink font-medium">Export Format:</label>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as 'csv' | 'json')}
            className="px-4 py-2 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => handleExport('users')}
            disabled={loading === 'users'}
            className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Export Users</h4>
            <p className="text-sm text-sky-900">{users.length} users</p>
            {loading === 'users' && <p className="text-xs text-sky-800 mt-1">Exporting...</p>}
          </button>

          <button
            onClick={() => handleExport('spots')}
            disabled={loading === 'spots'}
            className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Export Spots</h4>
            <p className="text-sm text-accent-ink">{spots.length} spots</p>
            {loading === 'spots' && <p className="text-xs text-accent-ink mt-1">Exporting...</p>}
          </button>

          <button
            onClick={() => handleExport('activities')}
            disabled={loading === 'activities'}
            className="bg-ink hover:bg-ink-3 disabled:opacity-50 text-paper p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Export Activities</h4>
            <p className="text-sm text-violet-900">{activities.length} activities</p>
            {loading === 'activities' && <p className="text-xs text-violet-800 mt-1">Exporting...</p>}
          </button>

          <button
            onClick={() => handleExport('full')}
            disabled={loading === 'full'}
            className="bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-50 text-ink p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Full Report</h4>
            <p className="text-sm text-amber-900">Complete system data</p>
            {loading === 'full' && <p className="text-xs text-amber-800 mt-1">Generating...</p>}
          </button>
        </div>
      </div>

      {/* System Report Preview */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <h3 className="text-lg font-semibold text-ink mb-4">System Overview</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-mist rounded-lg p-4">
            <h4 className="text-sm font-medium text-ink/70">Users</h4>
            <p className="text-2xl font-bold text-ink">{report.summary.totalUsers}</p>
            <p className="text-xs text-ink/55">
              {report.summary.approvedUsers} approved, {report.summary.pendingUsers} pending
            </p>
          </div>

          <div className="bg-mist rounded-lg p-4">
            <h4 className="text-sm font-medium text-ink/70">Parking Spots</h4>
            <p className="text-2xl font-bold text-ink">{report.summary.totalSpots}</p>
            <p className="text-xs text-ink/55">
              {report.summary.verifiedSpots} verified, {report.summary.unverifiedSpots} unverified
            </p>
          </div>

          <div className="bg-mist rounded-lg p-4">
            <h4 className="text-sm font-medium text-ink/70">Activities</h4>
            <p className="text-2xl font-bold text-ink">{report.summary.totalActivities}</p>
            <p className="text-xs text-ink/55">Total system activities</p>
          </div>

          <div className="bg-mist rounded-lg p-4">
            <h4 className="text-sm font-medium text-ink/70">Utilization</h4>
            <p className="text-2xl font-bold text-ink">
              {report.summary.totalSpots > 0 
                ? Math.round((report.summary.verifiedSpots / report.summary.totalSpots) * 100)
                : 0}%
            </p>
            <p className="text-xs text-ink/55">Spots verified</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Active Users */}
          <div>
            <h4 className="text-lg font-medium text-ink mb-3">Most Active Users</h4>
            <div className="space-y-2">
              {report.topActiveUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between py-2 px-3 bg-mist rounded">
                  <div>
                    <span className="text-ink font-medium">{user.full_name}</span>
                    <span className="text-ink/55 text-sm ml-2">({user.apartment_number})</span>
                  </div>
                  <span className="text-accent-ink font-medium">{user.claims_count || 0} claims</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activities */}
          <div>
            <h4 className="text-lg font-medium text-ink mb-3">Recent Activity</h4>
            <div className="space-y-2">
              {report.recentActivities.map((activity, index) => (
                <div key={`${activity.type}-${activity.id}-${index}`} className="py-2 px-3 bg-mist rounded">
                  <p className="text-ink text-sm">{activity.description}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-ink/55 text-xs">{activity.user}</span>
                    <span className="text-ink/55 text-xs">
                      {new Date(activity.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Export Instructions */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <h3 className="text-lg font-semibold text-ink mb-4">Export Information</h3>
        <div className="prose prose-sm prose-invert">
          <ul className="text-ink/70 space-y-2">
            <li><strong>CSV Format:</strong> Compatible with Excel, Google Sheets, and most data analysis tools</li>
            <li><strong>JSON Format:</strong> Machine-readable format for technical integrations and backup</li>
            <li><strong>Full Report:</strong> Comprehensive JSON export including summary statistics</li>
            <li><strong>Data Privacy:</strong> Exports include only essential data for administrative purposes</li>
          </ul>
        </div>
      </div>
    </div>
  )
}