'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

export function SignupForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    apartmentNumber: '',
    phoneNumber: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const supabase = createSupabaseBrowserClient()

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            apartment_number: formData.apartmentNumber,
            phone_number: formData.phoneNumber,
          },
        },
      })

      if (error) {
        setError(error.message)
      } else {
        setSuccess('Account created! Please check your email to verify your account.')
        // Redirect to login after 2 seconds
        setTimeout(() => {
          router.push('/')
        }, 2000)
      }
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-center mb-6 text-ink">Sign Up</h1>
      
      <form onSubmit={handleSignup} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-accent-soft border border-accent-ink/20 text-accent-ink px-4 py-3 rounded">
            {success}
          </div>
        )}
        
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-ink/80 mb-1">
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={formData.fullName}
            onChange={handleInputChange}
            required
            className="w-full px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            placeholder="Enter your full name"
          />
        </div>
        
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-ink/80 mb-1">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            className="w-full px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            placeholder="Enter your email"
          />
        </div>
        
        <div>
          <label htmlFor="apartmentNumber" className="block text-sm font-medium text-ink/80 mb-1">
            Apartment Number
          </label>
          <input
            id="apartmentNumber"
            name="apartmentNumber"
            type="text"
            value={formData.apartmentNumber}
            onChange={handleInputChange}
            required
            className="w-full px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            placeholder="Enter your apartment number"
          />
        </div>
        
        <div>
          <label htmlFor="phoneNumber" className="block text-sm font-medium text-ink/80 mb-1">
            Phone Number (Optional)
          </label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            className="w-full px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            placeholder="Enter your phone number"
          />
        </div>
        
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-ink/80 mb-1">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            required
            className="w-full px-3.5 py-2.5 bg-white border border-ink/12 text-ink rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-ink/40 placeholder:text-ink/35"
            placeholder="Enter your password"
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent text-ink h-11 px-4 rounded-full hover:bg-accent-strong font-semibold transition focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:ring-offset-paper disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>
      
    </div>
  )
}