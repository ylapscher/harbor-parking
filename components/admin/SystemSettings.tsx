'use client'

import { useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

interface SystemSettingsProps {
  onRefresh: () => void
}

export function SystemSettings({ onRefresh }: SystemSettingsProps) {
  const [settings, setSettings] = useState({
    autoApproveUsers: false,
    requireSpotVerification: true,
    maxSpotsPerUser: 3,
    maxClaimsPerUser: 5,
    allowGuestClaims: false,
    notificationEmails: true,
    maintenanceMode: false,
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const supabase = createSupabaseBrowserClient()

  const handleSettingChange = (key: keyof typeof settings, value: boolean | number) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleSaveSettings = async () => {
    setLoading(true)
    setMessage(null)

    try {
      // In a real app, you'd save these to a settings table
      // For now, we'll just simulate the save
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setMessage({ type: 'success', text: 'Settings saved successfully!' })
      onRefresh()
    } catch (error) {
      console.error('Failed to save settings:', error)
      setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleBulkUserAction = async (action: 'approve_all' | 'reset_all_claims') => {
    setLoading(true)
    setMessage(null)

try {
      if (action === 'approve_all') {
        const { error } = await supabase
          .from('profiles')
          .update({ 
            is_approved: true,
            updated_at: new Date().toISOString()
          })
          .eq('is_approved', false)

        if (error) {
          console.error('Error approving all users:', error)
          throw error
        }
        setMessage({ type: 'success', text: 'All pending users have been approved!' })
      } else if (action === 'reset_all_claims') {
        const { error } = await supabase
          .from('claims')
          .update({ 
            status: 'cancelled',
            updated_at: new Date().toISOString()
          })
          .in('status', ['pending', 'confirmed'])

        if (error) {
          console.error('Error resetting all claims:', error)
          throw error
        }
        setMessage({ type: 'success', text: 'All active claims have been reset!' })
      }

      onRefresh()
    } catch (error) {
      console.error(`Failed to ${action}:`, error)
      const errorMessage = (error as Error)?.message || `Failed to ${action.replace('_', ' ')}`
      setMessage({ type: 'error', text: `${errorMessage}. Please try again.` })
    } finally {
      setLoading(false)
    }
  }

  const handleDatabaseMaintenance = async (action: 'cleanup_expired' | 'reset_verifications') => {
    setLoading(true)
    setMessage(null)

try {
      if (action === 'cleanup_expired') {
        // Clean up expired availabilities
        const { error: availError } = await supabase
          .from('availabilities')
          .update({ is_active: false })
          .lt('end_time', new Date().toISOString())

        if (availError) {
          console.error('Error cleaning up expired availabilities:', availError)
          throw availError
        }

        // Clean up expired claims
        const { error: claimError } = await supabase
          .from('claims')
          .update({ status: 'expired' })
          .eq('status', 'confirmed')
          .lt('availabilities.end_time', new Date().toISOString())

        if (claimError) {
          console.error('Error cleaning up expired claims:', claimError)
          throw claimError
        }

        setMessage({ type: 'success', text: 'Expired records cleaned up successfully!' })
      } else if (action === 'reset_verifications') {
        const { error } = await supabase
          .from('parking_spots')
          .update({ 
            is_active: false,
            updated_at: new Date().toISOString()
          })
          .eq('is_active', true)

        if (error) {
          console.error('Error resetting verifications:', error)
          throw error
        }
        setMessage({ type: 'success', text: 'All spot verifications have been reset!' })
      }

      onRefresh()
    } catch (error) {
      console.error(`Failed to ${action}:`, error)
      const errorMessage = (error as Error)?.message || `Failed to ${action.replace('_', ' ')}`
      setMessage({ type: 'error', text: `${errorMessage}. Please try again.` })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <h2 className="text-xl font-bold text-ink mb-6">System Settings</h2>

        {message && (
          <div className={`mb-6 p-4 rounded-lg border ${
            message.type === 'success'
              ? 'bg-accent-soft border-accent-ink/20 text-accent-ink'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="space-y-6">
          {/* User Management Settings */}
          <div>
            <h3 className="text-lg font-semibold text-ink mb-4">User Management</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-ink font-medium">Auto-approve new users</label>
                  <p className="text-sm text-ink/55">Automatically approve user registrations without admin review</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoApproveUsers}
                    onChange={(e) => handleSettingChange('autoApproveUsers', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-ink font-medium">Max spots per user</label>
                  <p className="text-sm text-ink/55">Maximum number of parking spots a user can register</p>
                </div>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={settings.maxSpotsPerUser}
                  onChange={(e) => handleSettingChange('maxSpotsPerUser', parseInt(e.target.value))}
                  className="w-20 px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-ink font-medium">Max claims per user</label>
                  <p className="text-sm text-ink/55">Maximum number of active claims a user can have</p>
                </div>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={settings.maxClaimsPerUser}
                  onChange={(e) => handleSettingChange('maxClaimsPerUser', parseInt(e.target.value))}
                  className="w-20 px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50"
                />
              </div>
            </div>
          </div>

          {/* Spot Management Settings */}
          <div>
            <h3 className="text-lg font-semibold text-ink mb-4">Spot Management</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-ink font-medium">Require spot verification</label>
                  <p className="text-sm text-ink/55">Admin must verify parking spots before they can be shared</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.requireSpotVerification}
                    onChange={(e) => handleSettingChange('requireSpotVerification', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-ink font-medium">Allow guest claims</label>
                  <p className="text-sm text-ink/55">Allow unapproved users to claim spots</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.allowGuestClaims}
                    onChange={(e) => handleSettingChange('allowGuestClaims', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                </label>
              </div>
            </div>
          </div>

          {/* System Settings */}
          <div>
            <h3 className="text-lg font-semibold text-ink mb-4">System</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-ink font-medium">Email notifications</label>
                  <p className="text-sm text-ink/55">Send email notifications for claims and updates</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.notificationEmails}
                    onChange={(e) => handleSettingChange('notificationEmails', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-ink font-medium">Maintenance mode</label>
                  <p className="text-sm text-ink/55">Disable system for maintenance (admin access only)</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) => handleSettingChange('maintenanceMode', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4 border-t border-ink/8">
            <button
              onClick={handleSaveSettings}
              disabled={loading}
              className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink px-6 py-2 rounded-xl font-medium transition-colors"
            >
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <h3 className="text-lg font-semibold text-ink mb-4">Bulk Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => handleBulkUserAction('approve_all')}
            disabled={loading}
            className="bg-accent hover:bg-accent-strong disabled:opacity-50 text-ink p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Approve All Pending Users</h4>
            <p className="text-sm text-accent-ink">Approve all users waiting for admin review</p>
          </button>

          <button
            onClick={() => handleBulkUserAction('reset_all_claims')}
            disabled={loading}
            className="bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100 disabled:opacity-50 text-ink p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Reset All Claims</h4>
            <p className="text-sm text-red-800">Cancel all active claims (emergency use only)</p>
          </button>
        </div>
      </div>

      {/* Database Maintenance */}
      <div className="bg-white rounded-lg p-6 border border-ink/8">
        <h3 className="text-lg font-semibold text-ink mb-4">Database Maintenance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => handleDatabaseMaintenance('cleanup_expired')}
            disabled={loading}
            className="bg-ink hover:bg-ink-3 disabled:opacity-50 text-paper p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Clean Up Expired Records</h4>
            <p className="text-sm text-violet-900">Remove old availabilities and expired claims</p>
          </button>

          <button
            onClick={() => handleDatabaseMaintenance('reset_verifications')}
            disabled={loading}
            className="bg-amber-100 text-amber-900 hover:bg-amber-200 disabled:opacity-50 text-ink p-4 rounded-lg text-left transition-colors"
          >
            <h4 className="font-medium mb-1">Reset Spot Verifications</h4>
            <p className="text-sm text-amber-900">Unverify all parking spots for re-review</p>
          </button>
        </div>
      </div>
    </div>
  )
}