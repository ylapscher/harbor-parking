'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [validSession, setValidSession] = useState(false)
  
  const router = useRouter()
  // One client per mount (not per render); null when the backend isn't configured.
  const [supabase] = useState(() => (isSupabaseConfigured ? createSupabaseBrowserClient() : null))

  useEffect(() => {
    if (!supabase) {
      setError('Password reset is unavailable: the backend is not configured.')
      return
    }
    // Check if we have a valid password reset session
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          setError('Invalid or expired reset link. Please request a new password reset.')
          return
        }
        
        if (session) {
          setValidSession(true)
        } else {
          setError('Invalid or expired reset link. Please request a new password reset.')
        }
      } catch {
        setError('Unable to verify reset link. Please try again.')
      }
    }

    checkSession()

    // Listen for auth state changes (when user comes from email link)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'PASSWORD_RECOVERY' && session) {
          setValidSession(true)
          setError('')
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!newPassword || !confirmPassword) {
      setError('Please fill in both password fields')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (!supabase) return
    setLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) throw error

      setSuccess('Password updated successfully! Redirecting to dashboard...')
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        router.push('/dashboard')
      }, 2000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  const handleRequestNewReset = async () => {
    router.push('/profile')
  }

  if (!validSession && !error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-md border border-ink/8">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-mist rounded w-3/4 mx-auto"></div>
            <div className="space-y-3">
              <div className="h-4 bg-mist rounded"></div>
              <div className="h-4 bg-mist rounded w-2/3"></div>
            </div>
          </div>
          <p className="text-center text-ink/55 mt-4">Verifying reset link...</p>
        </div>
      </div>
    )
  }

  if (error && !validSession) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-md border border-ink/8">
          <div className="text-center">
            <div className="text-red-600 mb-4">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-ink mb-4">Reset Link Invalid</h1>
            <p className="text-ink/55 mb-6">{error}</p>
            <button
              onClick={handleRequestNewReset}
              className="w-full bg-accent hover:bg-accent-strong text-ink font-semibold px-4 py-2 rounded-xl font-medium transition-colors"
            >
              Request New Reset Link
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md border border-ink/8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-ink mb-2">Reset Your Password</h1>
          <p className="text-ink/55">Enter your new password below</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-accent-soft border border-accent-ink/20 text-accent-ink px-4 py-3 rounded">
              {success}
            </div>
          )}

          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-ink/80 mb-1">
              New Password
            </label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
              placeholder="Enter your new password"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-ink/80 mb-1">
              Confirm New Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
              placeholder="Confirm your new password"
            />
          </div>

          <div className="text-sm text-ink/55">
            <ul className="space-y-1">
              <li>• Password must be at least 6 characters long</li>
              <li>• Use a strong, unique password</li>
              <li>• Consider using a password manager</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accent-strong disabled:opacity-50 disabled:cursor-not-allowed text-ink px-4 py-2 rounded-xl font-medium transition-colors"
          >
            {loading ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-accent-ink hover:text-sky-800 text-sm font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}