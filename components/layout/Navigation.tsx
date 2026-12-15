'use client'

import { usePathname } from 'next/navigation'
import { LogoutButton } from '@/components/auth/LogoutButton'
import { buttonVariants } from '@/components/ui/Button'
import { useAuth } from '../providers/AuthProvider'
import { AppHeader, type AppNavLink } from './AppHeader'

export const API_DOCS_URL = 'https://lapscher.mintlify.app/api-reference/introduction'

export function Navigation() {
  const { user, profile, loading } = useAuth()!
  const pathname = usePathname()

  if (loading) {
    return (
      <nav className="sticky top-0 z-40 border-b border-ink/8 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-5 sm:px-8">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-stone" />
        </div>
      </nav>
    )
  }

  // Check for recent login as fallback
  const recentLogin = typeof window !== 'undefined' ? localStorage.getItem('harbor-login-success') : null
  const userEmail = typeof window !== 'undefined' ? localStorage.getItem('harbor-user-email') : null
  const isRecentLogin = recentLogin && Date.now() - parseInt(recentLogin) < 300000 // 5 minutes

  if (!user && !isRecentLogin) return null

  const links: AppNavLink[] = [
    { label: 'Dashboard', href: '/dashboard', active: pathname === '/dashboard' },
    ...(profile?.is_admin ? [{ label: 'Admin', href: '/admin', active: pathname === '/admin' }] : []),
    { label: 'Profile', href: '/profile', active: pathname === '/profile' },
    { label: 'API Docs', href: API_DOCS_URL, external: true },
  ]

  return (
    <AppHeader
      links={links}
      userName={profile?.full_name || user?.email || userEmail || 'Resident'}
      isApproved={Boolean(profile?.is_approved)}
      actions={
        <LogoutButton className={buttonVariants({ variant: 'outline', size: 'sm' })}>Sign out</LogoutButton>
      }
    />
  )
}
