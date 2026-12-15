'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Button, buttonVariants } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { API_DOCS_URL } from '@/components/layout/Navigation'

const links = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'For managers', href: '#managers' },
  { label: 'Under the hood', href: '#tech' },
  { label: 'API', href: API_DOCS_URL, external: true },
]

export function MarketingNav({
  signedIn,
  onSignIn,
}: {
  signedIn: boolean
  onSignIn: () => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const dark = !scrolled && !open

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          'transition-all duration-300',
          dark ? 'bg-transparent' : 'border-b border-ink/8 bg-paper/85 backdrop-blur-md'
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-18 sm:px-8">
          <Link href="/" aria-label="Harbor Parking home">
            <Logo dark={dark} />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.external ? '_blank' : undefined}
                rel={l.external ? 'noopener noreferrer' : undefined}
                className={cn(
                  'rounded-full px-3.5 py-2 text-sm font-medium transition',
                  dark ? 'text-white/70 hover:text-white' : 'text-ink/60 hover:text-ink'
                )}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {signedIn ? (
              <Link href="/dashboard" className={buttonVariants({ size: 'sm' })}>
                Open dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Button size="sm" variant={dark ? 'outline-light' : 'ghost'} onClick={onSignIn}>
                  Sign in
                </Button>
                <Link href="/demo" className={buttonVariants({ size: 'sm' })}>
                  Try the demo <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          <button
            className={cn('rounded-full p-2 lg:hidden', dark ? 'text-white' : 'text-ink')}
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-ink/8 px-5 pb-6 pt-2 lg:hidden">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-3 text-base font-medium text-ink/80 hover:bg-ink/5"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {signedIn ? (
                <Link href="/dashboard" className={cn(buttonVariants(), 'col-span-2')}>
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setOpen(false)
                      onSignIn()
                    }}
                  >
                    Sign in
                  </Button>
                  <Link href="/demo" className={buttonVariants()}>
                    Try the demo
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
