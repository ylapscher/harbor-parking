import Link from 'next/link'
import { Logo } from '@/components/ui/Logo'
import { API_DOCS_URL } from '@/components/layout/Navigation'

const REPO = 'https://github.com/ylapscher/harbor-parking'

const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '/#how-it-works' },
      { label: 'Features', href: '/#features' },
      { label: 'For managers', href: '/#managers' },
      { label: 'Live demo', href: '/demo' },
    ],
  },
  {
    title: 'Developers',
    links: [
      { label: 'API reference', href: API_DOCS_URL, external: true },
      { label: 'OpenAPI spec', href: `${REPO}/blob/main/openapi.yaml`, external: true },
      { label: 'Source on GitHub', href: REPO, external: true },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: '/privacy-policy' },
      { label: 'Terms of service', href: '/terms-of-service' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo dark />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Resident parking sharing for multifamily buildings. Built by residents who were tired of the group chat.
            </p>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-semibold text-white">{c.title}</p>
              <ul className="mt-4 space-y-3 text-sm">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      target={l.external ? '_blank' : undefined}
                      rel={l.external ? 'noopener noreferrer' : undefined}
                      className="text-white/55 transition hover:text-accent"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Harbor Parking. All rights reserved.</p>
          <p>
            Photography via{' '}
            <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              Unsplash
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
