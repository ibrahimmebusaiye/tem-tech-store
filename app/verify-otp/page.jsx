'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { apiRequest } from '../../lib/admin-api'

function OTPForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isEngineer = searchParams.get('role') === 'engineer'
  
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  useEffect(() => {
    // Get the email saved from the registration page
    const savedEmail = sessionStorage.getItem('temtech_verify_email')
    if (!savedEmail) {
      // If no email is found, send them back to register
      router.push('/register')
    } else {
      setEmail(savedEmail)
    }
  }, [router])

    async function handleVerify(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      await apiRequest('/auth/verify-email/confirm', {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      })

      setSuccess('Email verified successfully! Redirecting to login...')
      sessionStorage.removeItem('temtech_verify_email')
      
      // Always take them to login after verification
      // Preserve the checkout destination after email verification.
    const next =
        searchParams.get('next') ||
        sessionStorage.getItem('temtech_auth_next')

    setTimeout(() => {
        router.push(
            next === '/checkout'
            ? '/login?verified=true&next=%2Fcheckout'
            : '/login?verified=true'
        )
    }, 1500)

    } catch (err) {
      setError(err.message || 'Invalid or expired verification code.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setError('')
    setSuccess('')
    setResending(true)

    try {
      await apiRequest('/auth/verify-email/request', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setSuccess('A new verification code has been sent to your email.')
    } catch (err) {
      setError(err.message || 'Failed to resend code. Please try again.')
    } finally {
      setResending(false)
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
            <h2 className="mt-4 text-2xl font-extrabold text-neutral-950">Verify your email</h2>
            <p className="mt-2 text-sm text-neutral-500">
              We sent a 6-digit code to <strong className="text-neutral-900">{email}</strong>
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Verification Code</label>
              <input 
                name="code" 
                type="text" 
                required 
                maxLength={6}
                pattern="\d{6}"
                title="Please enter a 6-digit code"
                placeholder="Enter 6-digit code" 
                value={code} 
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} // Only allow numbers
                className="h-14 w-full rounded-lg border border-neutral-200 px-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-red-500" 
              />
            </div>

            <button type="submit" disabled={loading || code.length !== 6} className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
              {loading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>

          <div className="mt-6 border-t border-neutral-100 pt-6 text-center">
            <p className="text-sm text-neutral-600">
              Didn't see the code or email?{' '}
              <button 
                type="button" 
                onClick={handleResend} 
                disabled={resending}
                className="font-bold text-red-600 hover:underline disabled:opacity-50"
              >
                {resending ? 'Sending...' : 'Request another code'}
              </button>
            </p>
          </div>
          
          <p className="mt-6 text-center text-sm text-neutral-600">
            <Link href="/register" className="font-bold text-neutral-500 hover:text-neutral-900">
              ← Back to registration
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-neutral-500">Loading...</div>}>
      <OTPForm />
    </Suspense>
  )
}