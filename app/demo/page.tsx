import type { Metadata } from 'next'
import { DemoClient } from '@/components/demo/DemoClient'

export const metadata: Metadata = {
  title: 'Live demo',
  description: 'Click through Harbor Parking as a resident or building admin. No account needed.',
}

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams
  return <DemoClient role={role === 'admin' ? 'admin' : 'resident'} />
}
