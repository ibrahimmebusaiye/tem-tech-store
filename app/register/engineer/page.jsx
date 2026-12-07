'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { apiRequest } from '../../../lib/admin-api'

export default function EngineerRegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    business_name: '',
    business_location: '',
    repair_experience: '',
  })

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

    async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Try to register
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          email: formData.email.trim().toLowerCase(),
        }),
      })

      // If successful, go to OTP
      sessionStorage.setItem('temtech_verify_email', formData.email.trim().toLowerCase())
      router.push('/verify-otp')
      
    } catch (err) {
      // 👇 FIX: If email exists (409 Conflict), send them to OTP automatically
      if (err.status === 409) {
        try {
          // Automatically request a new OTP
          await apiRequest('/auth/verify-email/request', {
            method: 'POST',
            body: JSON.stringify({ email: formData.email.trim().toLowerCase() })
          })
          
          sessionStorage.setItem('temtech_verify_email', formData.email.trim().toLowerCase())
          setError('This email is already registered but unverified. We sent a new OTP. Redirecting...')
          
          // Send them to OTP page after 2 seconds
          setTimeout(() => {
            router.push('/verify-otp')
          }, 2000)
          
        } catch (reqErr) {
          setError('This email is already registered. Please try logging in or resetting your password.')
        }
      } else {
        setError(err.message || 'Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-block">
              <img src="/image/tem-tech-logo.jpg" alt="TEM-TECH" className="mx-auto h-14 w-14 rounded-xl object-contain" />
            </Link>
            <h2 className="mt-4 text-2xl font-extrabold text-neutral-950">Engineer Registration</h2>
            <p className="mt-2 text-sm text-neutral-500">Create your account and apply for engineer verification</p>
          </div>

          {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Section 1: Account Details */}
            <div>
              <h3 className="text-sm font-bold text-red-600 mb-3 uppercase tracking-wide">1. Account Details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">First Name</label>
                  <input name="first_name" required value={formData.first_name} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Last Name</label>
                  <input name="last_name" required value={formData.last_name} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Email Address</label>
                  <input name="email" type="email" required value={formData.email} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Phone Number</label>
                  <input name="phone" type="tel" required value={formData.phone} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
                </div>
                <div className="sm:col-span-2">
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
                  <p className="mt-1 text-[11px] text-neutral-500">Must be 12+ characters with uppercase, lowercase, number, and special character.</p>
                </div>
              </div>
            </div>

            {/* Section 2: Engineer Details */}
            <div className="border-t border-neutral-100 pt-6">
              <h3 className="text-sm font-bold text-red-600 mb-3 uppercase tracking-wide">2. Engineer Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Business Name</label>
                  <input name="business_name" required value={formData.business_name} onChange={handleChange} placeholder="e.g. IBY Tech Solutions" className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500 placeholder:text-neutral-400" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Business Location</label>
                  <input name="business_location" required value={formData.business_location} onChange={handleChange} placeholder="e.g. 12 Computer Village, Ikeja, Lagos" className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500 placeholder:text-neutral-400" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Repair Experience</label>
                  <textarea name="repair_experience" required minLength={20} rows={3} value={formData.repair_experience} onChange={handleChange} placeholder="Briefly describe your experience in phone repair..." className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-red-500 placeholder:text-neutral-400" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
              {loading ? 'Registering...' : 'Register & Continue'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-neutral-600">
            Already have an account? <Link href="/login" className="font-bold text-red-600 hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}