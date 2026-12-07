'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { saveAdminSession } from '../../../lib/admin-session'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })

      // Check if the backend is forcing MFA setup
      if (result.mfa_setup_required) {
        // Save the temporary token so the setup page can use it
        sessionStorage.setItem('temtech_mfa_temp_token', result.access_token)
        router.replace('/admin/mfa-setup')
        return
      }

      // If MFA is not required, proceed normally
      const roles = Array.isArray(result?.roles) ? result.roles : []
      const isStaff = roles.some(role => ['super_admin', 'admin', 'manager', 'staff'].includes(role))
      
      if (!isStaff) {
        setError('This administration workspace requires a Staff, Manager, Admin, or Super Admin account.')
        setLoading(false)
        return
      }

      saveAdminSession({
        accessToken: result.access_token,
        tokenType: result.token_type || 'bearer',
        roles: roles,
      })

      window.dispatchEvent(new Event('authChanged'))
      router.replace('/admin')
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in.')
      setLoading(false)
    }
  }

  const reason = searchParams.get('reason')

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-[#171717] px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full border-[55px] border-red-600/15" />
        <div className="absolute -bottom-40 -left-32 h-[480px] w-[480px] rounded-full bg-red-600/10 blur-2xl" />
        <Link href="/" className="relative z-10 flex w-fit items-center gap-3">
          <img src="/image/tem-tech-logo.jpg" alt="TEM-TECH logo" className="h-14 w-14 rounded-xl bg-white object-contain p-1" />
          <span><strong className="block text-lg tracking-wide">TEM-TECH</strong><small className="text-xs font-bold tracking-[0.2em] text-red-400">COMMUNICATION</small></span>
        </Link>
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-red-300">Management portal</span>
          <h1 className="mt-7 text-5xl font-extrabold leading-[1.12] tracking-tight">One workspace.<br/><span className="text-red-500">Complete control.</span></h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-neutral-400">Manage products, orders, customers and business operations from your TEM-TECH administration workspace.</p>
        </div>
        <p className="relative z-10 text-xs text-neutral-500">© {new Date().getFullYear()} TEM-TECH Communication. Secure administration access.</p>
      </section>

      <section className="flex items-center justify-center bg-[#f7f7f8] px-5 py-12 sm:px-10">
        <div className="w-full max-w-[430px]">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-red-600 lg:hidden">← Back to website</Link>
          <div className="mb-8 lg:hidden"><img src="/image/tem-tech-logo.jpg" alt="TEM-TECH logo" className="h-14 w-14 rounded-xl border border-neutral-200 bg-white object-contain p-1"/></div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">Administrator access</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-950">Welcome back</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500">Sign in with your TEM-TECH administrator account to continue.</p>

          {reason === 'access' && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">This workspace requires a SUPER_ADMIN account.</div>}
          {reason === 'expired' && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">Your session has expired. Please sign in again.</div>}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-xs font-bold text-neutral-700">Email address</label>
              <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@temtech.com" className="h-12 w-full rounded-lg border border-neutral-200 bg-white px-4 text-sm outline-none transition placeholder:text-neutral-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10" />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-xs font-bold text-neutral-700">Password</label>
              <div className="relative">
                <input id="admin-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="h-12 w-full rounded-lg border border-neutral-200 bg-white px-4 pr-20 text-sm outline-none transition placeholder:text-neutral-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 text-xs font-bold text-neutral-500 hover:text-red-600">{showPassword ? 'Hide' : 'Show'}</button>
              </div>
            </div>
            {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700">{error}</div>}
            <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60">{loading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"/> Signing in...</> : 'Sign in to dashboard'}</button>
            <p className="text-center text-[11px] leading-5 text-neutral-400">Protected administration area. Access is restricted by account role.</p>
          </form>
          <Link href="/" className="mt-7 hidden text-center text-xs font-semibold text-neutral-500 transition hover:text-red-600 lg:block">← Return to TEM-TECH website</Link>
        </div>
      </section>
    </div>
  )
}

export default function AdminLoginPage() {
  return <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-neutral-500">Loading sign-in...</div>}><LoginForm /></Suspense>
}
