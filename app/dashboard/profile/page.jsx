'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { apiRequest } from '../../../lib/admin-api'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadUser() {
      const sessionRaw = sessionStorage.getItem('temtech_session')
      if (!sessionRaw) {
        router.push('/login')
        return
      }

      const session = JSON.parse(sessionRaw)

      try {
        const profile = await apiRequest('/auth/me', { token: session.accessToken })
        setUser(profile)
      } catch (err) {
        setError('Failed to load profile.')
      } finally {
        setLoading(false)
      }
    }
    loadUser()
  }, [router])

  if (loading) return <div className="p-20 text-center text-sm font-bold text-neutral-500">Loading settings...</div>
  if (error) return <div className="p-10 text-center text-red-600 font-bold">{error}</div>
  if (!user) return null

  const isEngineer = user.roles?.includes('engineer')

  return (
    // 🔥 Added px-5 sm:px-8 for mobile spacing
    <div className="mx-auto max-w-4xl px-5 sm:px-8 space-y-8 pb-12 mt-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-neutral-900">Profile Settings</h1>
        <p className="text-sm text-neutral-500 mt-1">Manage your personal information and account status.</p>
      </div>

      {/* Personal Info Card */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-neutral-900 mb-6">Personal Information</h2>
        
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">First Name</label>
            <p className="font-semibold text-neutral-900">{user.first_name || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Last Name</label>
            <p className="font-semibold text-neutral-900">{user.last_name || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Email Address</label>
            <p className="font-semibold text-neutral-900">{user.email}</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Phone Number</label>
            <p className="font-semibold text-neutral-900">{user.phone || 'Not provided'}</p>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-neutral-100">
           <button className="text-sm font-bold text-red-600 hover:underline">Change Password</button>
        </div>
      </div>

      {/* Engineer Status / Application Card */}
      {isEngineer ? (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-200 text-2xl">⚡</div>
            <div>
              <h2 className="text-lg font-extrabold text-green-900">Verified Engineer Account</h2>
              <p className="text-sm text-green-700 mt-1">
                Your account is fully verified. You have access to engineer/wholesale pricing across the store.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-lg font-extrabold text-neutral-900">Become a Phone Repair Engineer</h2>
              <p className="text-sm text-neutral-500 mt-2 max-w-xl">
                Upgrade your account to an Engineer to access wholesale pricing, special offers, and get your business listed on TEM-TECH.
              </p>
            </div>
            <Link 
              href="/dashboard/profile/apply"
              className="shrink-0 rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 text-center"
            >
              Apply Now
            </Link>
          </div>
        </div>
      )}

    </div>
  )
}