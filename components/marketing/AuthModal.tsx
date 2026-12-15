'use client'

import { LoginForm } from '@/components/auth/LoginForm'
import { SignupForm } from '@/components/auth/SignupForm'
import { Modal } from '@/components/ui/Modal'
import { Alert } from '@/components/ui/Field'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import Link from 'next/link'

export function AuthModal({
  mode,
  onModeChange,
  onClose,
}: {
  mode: 'signin' | 'signup'
  onModeChange: (m: 'signin' | 'signup') => void
  onClose: () => void
}) {
  return (
    <Modal
      title={mode === 'signup' ? 'Join your building' : 'Welcome back'}
      description={
        mode === 'signup'
          ? 'Create a resident account. An admin approves new members.'
          : 'Sign in to share or claim a spot.'
      }
      onClose={onClose}
    >
      {!isSupabaseConfigured ? (
        <Alert tone="info">
          This deployment is running without a backend. Explore everything in the{' '}
          <Link href="/demo" className="font-medium underline">
            interactive demo
          </Link>{' '}
          instead.
        </Alert>
      ) : mode === 'signup' ? (
        <SignupForm />
      ) : (
        <LoginForm />
      )}
      <p className="mt-6 text-center text-sm text-ink/60">
        {mode === 'signup' ? 'Already have an account?' : 'New to Harbor?'}{' '}
        <button
          onClick={() => onModeChange(mode === 'signup' ? 'signin' : 'signup')}
          className="font-medium text-ink underline-offset-4 hover:underline"
        >
          {mode === 'signup' ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </Modal>
  )
}
