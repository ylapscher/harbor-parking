'use client'

import { useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { MarketingNav } from './MarketingNav'
import { Hero } from './Hero'
import { FactStrip } from './FactStrip'
import { ProblemSolution } from './ProblemSolution'
import { HowItWorks } from './HowItWorks'
import { MapShowcase } from './MapShowcase'
import { Features } from './Features'
import { Managers } from './Managers'
import { Tech } from './Tech'
import { Faq } from './Faq'
import { FinalCta } from './FinalCta'
import { Footer } from './Footer'
import { AuthModal } from './AuthModal'

export function Landing() {
  const { user } = useAuth()!
  const [auth, setAuth] = useState<'signin' | 'signup' | null>(null)

  return (
    <div className="bg-paper">
      <MarketingNav signedIn={Boolean(user)} onSignIn={() => setAuth('signin')} />
      <main>
        <Hero onGetStarted={() => setAuth('signup')} />
        <FactStrip />
        <ProblemSolution />
        <HowItWorks />
        <MapShowcase />
        <Features />
        <Managers />
        <Tech />
        <Faq />
        <FinalCta onGetStarted={() => setAuth('signup')} />
      </main>
      <Footer />
      {auth && <AuthModal mode={auth} onModeChange={setAuth} onClose={() => setAuth(null)} />}
    </div>
  )
}
