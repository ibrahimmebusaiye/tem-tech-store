'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { apiRequest } from '../../../lib/admin-api'

function ActivateForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!token) {
      setError('Invalid or missing invitation token.')
      return
    }

    setLoading(true)

    try {
      await apiRequest('/staff/activate', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      })
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Failed to activate account. The link may be expired.')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm border border-neutral-200">
          <h2 className="text-xl font-bold text-red-600">Invalid Link</h2>
          <p className="mt-2 text-sm text-neutral-500">This activation link is missing a token. Please contact your administrator.</p>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm border border-neutral-200">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 mb-4">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-2xl font-extrabold text-neutral-900">Account Activated!</h2>
          <p className="mt-2 text-sm text-neutral-500">Your password has been set. You can now log in to the staff portal.</p>
          <Link href="/admin/login" className="mt-6 inline-block rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-700">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-neutral-200">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-extrabold text-neutral-900">Set Your Password</h2>
          <p className="mt-1 text-sm text-neutral-500">Create a secure password for your staff account.</p>
        </div>

        {error && <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">New Password</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} required minLength={12} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-lg border border-neutral-200 px-3 pr-12 text-sm outline-none focus:border-red-500" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-3 text-xs font-bold text-neutral-500">Show</button>
            </div>
            <p className="mt-1 text-[11px] text-neutral-500">Must be 12+ characters with uppercase, lowercase, number, and special character.</p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Confirm Password</label>
            <input type={showPassword ? 'text' : 'password'} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
          </div>

          <button type="submit" disabled={loading} className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white hover:bg-red-700 disabled:opacity-60">
            {loading ? 'Activating...' : 'Activate Account'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function ActivatePage() {
  return (
    <Suspense fallback={<div className="p-20 text-center text-sm font-bold text-neutral-500">Loading...</div>}>
      <ActivateForm />
    </Suspense>
  )
}