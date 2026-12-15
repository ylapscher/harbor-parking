import { SignupForm } from '@/components/auth/SignupForm'

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md border border-ink/8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-ink mb-2">Harbor Parking</h1>
          <p className="text-ink/70">Create your account</p>
        </div>
        <SignupForm />
      </div>
    </div>
  )
}