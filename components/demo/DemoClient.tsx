'use client'

import dynamic from 'next/dynamic'

// Demo data is generated relative to the visitor's clock, so render client-side only.
const DemoApp = dynamic(() => import('./DemoApp').then((m) => m.DemoApp), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-paper">
      <div className="h-11 bg-ink" />
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-10 sm:px-8">
        <div className="h-10 w-72 animate-pulse rounded-lg bg-stone" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-3xl bg-stone" />
      </div>
    </div>
  ),
})

export function DemoClient({ role }: { role?: 'resident' | 'admin' }) {
  return <DemoApp initialRole={role} />
}
