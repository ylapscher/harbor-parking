'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { Profile } from '@/types'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/supabase/config'

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  isAdmin: boolean
  isApproved: boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: React.ReactNode
  initialUser: User | null
}

export function AuthProvider({ children, initialUser }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(initialUser)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  // Without credentials (marketing-only or demo deploys) there is no session to load.
  const supabase = useMemo(() => (isSupabaseConfigured ? createSupabaseBrowserClient() : null), [])

  const refreshProfile = async () => {
    if (!user || !supabase) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!profile) {
      console.warn("Refreshing Profile: No profile found")
      return
    }

    setProfile(profile)
  }

  useEffect(() => {
    if (!supabase) return

    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()

      if (!session?.user) {
        setLoading(false)
        return
      }

      setUser(session.user)

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()

      if (!profile) {
        console.warn("Getting Initial Session: No profile found")
        setLoading(false)
        return
      }

      setProfile(profile)
      setLoading(false)
    }

    getInitialSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase, initialUser])

  const value: AuthContextType = {
    user,
    profile,
    loading,
    isAdmin: profile?.is_admin || false,
    isApproved: profile?.is_approved || false,
    refreshProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}
