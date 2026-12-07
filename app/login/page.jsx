'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { apiRequest } from '../../lib/admin-api'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Clear any old session when they land on the login page

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })

      // 1. Save to sessionStorage
      sessionStorage.setItem('temtech_session', JSON.stringify({
        accessToken: result.access_token,
        roles: result.roles || []
      }))

      // 2. 🔥 CRUCIAL: Tell the Header to update instantly
      window.dispatchEvent(new Event('authChanged'))

      // 3. Redirect them based on their role
      const roles = result.roles || []

      const isAdmin = roles.some(role =>
        ['admin', 'staff', 'manager', 'super_admin'].includes(role)
      )

      if (isAdmin) {
        sessionStorage.removeItem('temtech_auth_next')
        router.push('/admin')
      } else {
        const requestedNext = searchParams.get('next')
        const savedNext = sessionStorage.getItem('temtech_auth_next')

        const destination =
            requestedNext === '/checkout' || savedNext === '/checkout'
            ? '/checkout'
            : '/shop'

        sessionStorage.removeItem('temtech_auth_next')
        router.push(destination)
      }

    } catch (err) {
      setError(err.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  const isVerified = searchParams.get('verified') === 'true'

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-block">
              <img src="/image/tem-tech-logo.jpg" alt="TEM-TECH" className="mx-auto h-14 w-14 rounded-xl object-contain" />
            </Link>
            <h2 className="mt-4 text-2xl font-extrabold text-neutral-950">Welcome back</h2>
            <p className="mt-2 text-sm text-neutral-500">Log in to your TEM-TECH account</p>
          </div>

          {/* Show success message if they just verified their email */}
          {isVerified && !error && (
            <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              Email verified successfully! Please log in.
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Email Address</label>
              <input 
                name="email" 
                type="email" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" 
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Password</label>
              <div className="relative">
                <input 
                  name="password" 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="h-11 w-full rounded-lg border border-neutral-200 px-3 pr-16 text-sm text-neutral-900 outline-none focus:border-red-500" 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 text-xs font-bold text-neutral-500 hover:text-red-600"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="mt-2 flex justify-end">
                <Link href="/forgot-password" className="text-xs font-bold text-red-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="mt-2 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-neutral-600">
            Don't have an account? 
            <Link
                href="/register"
                onClick={() => {
                    if (searchParams.get('next') === '/checkout') {
                    sessionStorage.setItem('temtech_auth_next', '/checkout')
                    }
                }}
                className="font-bold text-red-600 hover:underline"
                >
                Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-neutral-500">Loading sign-in...</div>}>
      <LoginForm />
    </Suspense>
  )
}