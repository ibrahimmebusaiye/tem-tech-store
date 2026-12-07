'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { apiRequest } from '../../lib/admin-api'

export default function RegisterPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          email: formData.email.trim().toLowerCase(),
        }),
      })

      sessionStorage.setItem(
        'temtech_verify_email',
        formData.email.trim().toLowerCase()
        )

        const next = sessionStorage.getItem('temtech_auth_next')

        router.push(
        next === '/checkout'
            ? '/verify-otp?next=%2Fcheckout'
            : '/verify-otp'
        )
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] px-4 py-12">
      <div className="w-full max-w-md">
        
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-block">
              <img src="/image/tem-tech-logo.jpg" alt="TEM-TECH" className="mx-auto h-14 w-14 rounded-xl object-contain" />
            </Link>
            <h2 className="mt-4 text-2xl font-extrabold text-neutral-950">Create an account</h2>
            <p className="mt-2 text-sm text-neutral-500">Join TEM-TECH Communication</p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">First Name</label>
                <input name="first_name" required minLength={2} value={formData.first_name} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Last Name</label>
                <input name="last_name" required minLength={2} value={formData.last_name} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Email Address</label>
              <input name="email" type="email" required value={formData.email} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Phone Number (Optional)</label>
              <input name="phone" type="tel" value={formData.phone} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Password</label>
              <div className="relative">
                <input 
                  name="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  minLength={12} 
                  value={formData.password} 
                  onChange={handleChange} 
                  className="h-11 w-full rounded-lg border border-neutral-200 px-3 pr-16 text-sm text-neutral-900 outline-none focus:border-red-500" 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 text-xs font-bold text-neutral-500 hover:text-red-600"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-neutral-500">
                Must be 12+ characters with uppercase, lowercase, number, and special character.
              </p>
            </div>

            <button type="submit" disabled={loading} className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
              {loading ? 'Creating account...' : 'Create customer account'}
            </button>
          </form>

          <div className="mt-6 border-t border-neutral-100 pt-6">
            <h3 className="text-center text-sm font-bold text-neutral-900">Are you a phone repair engineer?</h3>
            <p className="mt-1 text-center text-xs leading-5 text-neutral-500">
              Get a special engineer account to access wholesale pricing and apply for verification to get verified.
            </p>
            
            <Link 
              href="/register/engineer"
              className="mt-4 flex h-11 w-full items-center justify-center rounded-lg border border-red-200 bg-red-50 font-bold text-red-700 transition hover:bg-red-100"
            >
              Create Engineer Account
            </Link>
          </div>

          <p className="mt-6 text-center text-sm text-neutral-600">
            Already have an account? <Link href="/login" className="font-bold text-red-600 hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}