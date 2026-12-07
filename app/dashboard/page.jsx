'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { apiRequest } from '../../lib/admin-api'

export default function DashboardOverview() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboard() {
      const sessionRaw = sessionStorage.getItem('temtech_session')
      if (!sessionRaw) {
        router.push('/login')
        return
      }

      const session = JSON.parse(sessionRaw)
      
      const roles = session.roles || []
      if (roles.includes('admin') || roles.includes('staff') || roles.includes('manager') || roles.includes('super_admin')) {
        router.push('/admin')
        return
      }

      try {
        const profile = await apiRequest('/auth/me', { token: session.accessToken })
        setUser(profile)

        try {
          // Try to get dashboard stats
          const dashData = await apiRequest('/dashboards/me', { token: session.accessToken })
          setDashboardData(dashData)
        } catch (dashErr) {
          // If dashboard data fails (e.g., 404), just default to empty stats
          // so the page still loads for the user.
          console.warn("Dashboard stats not available yet:", dashErr.message)
          setDashboardData({
            total_orders: 0,
            pending_deliveries: 0,
            cart_items: 0
          })
        }

      } catch (err) {
        // Only log them out if the PROFILE fetch fails (meaning token is bad)
        if (err.status === 401) {
          sessionStorage.removeItem('temtech_session')
          router.push('/login')
        }
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [router])

  if (loading) return <div className="p-20 text-center text-sm font-bold text-neutral-500">Loading your dashboard...</div>
  if (!user) return null;

  const isEngineer = user.roles?.includes('engineer')
  const firstName = user.first_name || 'Customer'

  return (
    // 🔥 Added px-5 sm:px-8 for mobile spacing
    <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8 pb-12 mt-6">
      
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-[#171717] p-6 sm:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-red-600/20 blur-2xl" />
        
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome back, {firstName}!</h1>
            {isEngineer && (
              <span className="w-fit rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Engineer Account
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-neutral-400 max-w-lg">
            {isEngineer 
              ? 'You have access to wholesale engineer pricing. Manage your orders and account settings here.' 
              : 'Manage your orders, check your transactions, and update your profile settings here.'}
          </p>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Total Orders</p>
          <p className="mt-2 text-3xl font-extrabold text-neutral-900">
            {dashboardData?.total_orders || 0}
          </p>
        </div>
        
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Pending Deliveries</p>
          <p className="mt-2 text-3xl font-extrabold text-neutral-900">
            {dashboardData?.pending_deliveries || 0}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Cart Items</p>
          <p className="mt-2 text-3xl font-extrabold text-neutral-900">
            {dashboardData?.cart_items || 0}
          </p>
        </div>
      </div>

      {/* Account Navigation Cards */}
      <h2 className="text-lg font-extrabold text-neutral-900 mt-8">Quick Links</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/orders" className="group rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:border-red-500 hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-600 group-hover:bg-red-600 group-hover:text-white transition">
              📦
            </div>
            <div>
              <h3 className="font-bold text-neutral-900">My Orders</h3>
              <p className="text-xs text-neutral-500 mt-1">View your order history and track deliveries.</p>
            </div>
          </div>
        </Link>

        <Link href="/dashboard/transactions" className="group rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:border-red-500 hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-600 group-hover:bg-red-600 group-hover:text-white transition">
              💳
            </div>
            <div>
              <h3 className="font-bold text-neutral-900">Transactions</h3>
              <p className="text-xs text-neutral-500 mt-1">Check your payment history and receipts.</p>
            </div>
          </div>
        </Link>

        <Link href="/dashboard/profile" className="group rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:border-red-500 hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-600 group-hover:bg-red-600 group-hover:text-white transition">
              ⚙️
            </div>
            <div>
              <h3 className="font-bold text-neutral-900">Account Settings</h3>
              <p className="text-xs text-neutral-500 mt-1">Update your profile and change your password.</p>
            </div>
          </div>
        </Link>

        <Link href="/shop" className="group rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:border-red-500 hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-600 group-hover:bg-red-600 group-hover:text-white transition">
              🛍️
            </div>
            <div>
              <h3 className="font-bold text-neutral-900">Continue Shopping</h3>
              <p className="text-xs text-neutral-500 mt-1">Browse new phones, gadgets and accessories.</p>
            </div>
          </div>
        </Link>
      </div>

    </div>
  )
}