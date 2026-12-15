'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/utils/cn'

export interface AppNavLink {
  label: string
  href?: string
  onClick?: () => void
  active?: boolean
  external?: boolean
}

/** Presentational top bar shared by the signed-in app and the public demo. */
export function AppHeader({
  links,
  userName,
  isApproved,
  homeHref = '/dashboard',
  actions,
}: {
  links: AppNavLink[]
  userName?: string
  isApproved?: boolean
  homeHref?: string
  actions?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)

  const renderLink = (l: AppNavLink, mobile = false) => {
    const cls = cn(
      'rounded-full px-3.5 py-2 text-sm font-medium transition',
      mobile && 'block w-full rounded-xl text-left text-base',
      l.active ? 'bg-ink text-paper' : 'text-ink/60 hover:bg-ink/5 hover:text-ink'
    )
    if (l.href) {
      return (
        <Link
          key={l.label}
          href={l.href}
          className={cls}
          target={l.external ? '_blank' : undefined}
          rel={l.external ? 'noopener noreferrer' : undefined}
          onClick={() => setOpen(false)}
        >
          {l.label}
        </Link>
      )
    }
    return (
      <button
        key={l.label}
        className={cls}
        onClick={() => {
          l.onClick?.()
          setOpen(false)
        }}
      >
        {l.label}
      </button>
    )
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-ink/8 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-8">
          <Link href={homeHref} aria-label="Harbor Parking home">
            <Logo />
          </Link>
          <div className="hidden items-center gap-1 md:flex">{links.map((l) => renderLink(l))}</div>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {userName && (
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-semibold text-accent">
                {userName
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-medium text-ink">{userName}</p>
                {isApproved !== undefined && (
                  <p className={cn('text-[11px]', isApproved ? 'text-accent-ink' : 'text-amber-700')}>
                    {isApproved ? 'Verified resident' : 'Pending approval'}
                  </p>
                )}
              </div>
            </div>
          )}
          {actions}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-full p-2 text-ink/70 hover:bg-ink/5 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink/8 px-5 pb-5 pt-3 md:hidden">
          <div className="space-y-1">{links.map((l) => renderLink(l, true))}</div>
          <div className="mt-4 flex items-center justify-between border-t border-ink/8 pt-4">
            {userName && <span className="text-sm text-ink/70">{userName}</span>}
            {isApproved !== undefined && (
              <Badge tone={isApproved ? 'available' : 'pending'} dot>
                {isApproved ? 'Verified' : 'Pending'}
              </Badge>
            )}
          </div>
          {actions && <div className="mt-4 [&>*]:w-full">{actions}</div>}
        </div>
      )}
    </nav>
  )
}
