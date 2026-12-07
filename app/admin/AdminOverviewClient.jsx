'use client'

import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../lib/admin-api'
import { readAdminSession } from '../../lib/admin-session'

function StatCard({ label, value, note, icon, accent = 'red' }) {
  const accentClasses = accent === 'green' ? 'bg-green-50 text-green-700' : accent === 'blue' ? 'bg-blue-50 text-blue-700' : accent === 'amber' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.025)]">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs font-semibold text-neutral-500">{label}</p><p className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-950">{value ?? '—'}</p><p className="mt-1.5 text-[11px] text-neutral-500">{note}</p></div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${accentClasses}`}>{icon}</div>
      </div>
    </div>
  )
}

function SectionCard({ title, subtitle, children, action }) {
  return <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.025)] sm:p-6"><div className="mb-5 flex items-start justify-between gap-3"><div><h2 className="text-sm font-extrabold text-neutral-900">{title}</h2><p className="mt-1 text-xs text-neutral-500">{subtitle}</p></div>{action}</div>{children}</section>
}

export default function AdminOverviewPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadOverview() {
      const session = readAdminSession()
      if (!session?.accessToken) return
      try {
        const result = await apiRequest('/super-admin/dashboard/overview', { token: session.accessToken })
        if (active) setData(result)
      } catch (requestError) {
        if (active) setError(requestError.message || 'Unable to load dashboard information.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadOverview()
    return () => { active = false }
  }, [])

  const userRoles = useMemo(() => Object.entries(data?.users?.by_role || {}).sort((a, b) => b[1] - a[1]), [data])
  const maxRoleCount = Math.max(1, ...userRoles.map(([, count]) => count))
  const applicationStatuses = Object.entries(data?.engineer_applications?.by_status || {})
  const orderStatuses = Object.entries(data?.orders?.by_status || {})

  const formatNumber = (value) => Number(value || 0).toLocaleString()

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600"><span className="h-1.5 w-1.5 rounded-full bg-red-600"/> Dashboard overview</div><h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">Good to see you again.</h1><p className="mt-2 text-sm text-neutral-500">Here is what is happening across your TEM-TECH platform.</p></div>
        <div className="text-xs font-medium text-neutral-500">Live platform data <span className="ml-1 inline-block h-2 w-2 rounded-full bg-green-500"/></div>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Dashboard data could not be loaded: {error}. Check that the backend is running and the API URL is configured correctly.</div>}

      {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-32 animate-pulse rounded-xl border border-neutral-200 bg-white" />)}</div> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total users" value={formatNumber(data?.users?.total)} note={`${formatNumber(data?.users?.active)} active accounts`} icon="♙" accent="blue" />
          <StatCard label="Total products" value={formatNumber(data?.products?.total)} note={`${formatNumber(data?.products?.active)} active products`} icon="▣" accent="amber" />
          <StatCard label="Total orders" value={formatNumber(data?.orders?.total)} note={`${formatNumber(data?.orders?.by_payment_status?.paid)} paid orders`} icon="▤" accent="green" />
          <StatCard label="Engineer applications" value={formatNumber(data?.engineer_applications?.total)} note={`${formatNumber(data?.engineer_applications?.by_status?.pending)} awaiting review`} icon="⚒" />
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <SectionCard title="User accounts" subtitle="Account distribution across platform roles">
          {loading ? <div className="h-48 animate-pulse rounded-lg bg-neutral-100"/> : <div className="space-y-4">{userRoles.map(([role, count]) => <div key={role}><div className="mb-1.5 flex items-center justify-between text-xs"><span className="font-semibold capitalize text-neutral-700">{role.replaceAll('_', ' ')}</span><span className="font-bold tabular-nums text-neutral-900">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-red-600" style={{ width: `${(count / maxRoleCount) * 100}%` }}/></div></div>)}{!userRoles.length && <p className="py-10 text-center text-xs text-neutral-400">No role data available.</p>}</div>}
          {!loading && data?.users && <div className="mt-6 grid grid-cols-3 gap-3 border-t border-neutral-100 pt-5"><div><p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Active</p><p className="mt-1 text-lg font-extrabold text-neutral-900">{formatNumber(data.users.active)}</p></div><div><p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Verified</p><p className="mt-1 text-lg font-extrabold text-neutral-900">{formatNumber(data.users.verified)}</p></div><div><p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Unverified</p><p className="mt-1 text-lg font-extrabold text-neutral-900">{formatNumber(data.users.unverified)}</p></div></div>}
        </SectionCard>

        <SectionCard title="Operational snapshot" subtitle="Orders and engineer application statuses">
          {loading ? <div className="h-48 animate-pulse rounded-lg bg-neutral-100"/> : <div className="space-y-6">
            <div><div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold text-neutral-800">Orders by status</p><span className="text-[10px] text-neutral-400">{formatNumber(data?.orders?.total)} total</span></div>{orderStatuses.length ? <div className="space-y-2">{orderStatuses.map(([status, count]) => <div key={status} className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2.5"><span className="text-xs capitalize text-neutral-600">{status.replaceAll('_', ' ')}</span><span className="text-xs font-extrabold text-neutral-900">{count}</span></div>)}</div> : <p className="rounded-lg bg-neutral-50 px-3 py-4 text-xs text-neutral-400">No order status data yet.</p>}</div>
            <div className="border-t border-neutral-100 pt-5"><div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold text-neutral-800">Engineer applications</p><span className="text-[10px] text-neutral-400">{formatNumber(data?.engineer_applications?.total)} total</span></div>{applicationStatuses.length ? <div className="space-y-2">{applicationStatuses.map(([status, count]) => <div key={status} className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2.5"><span className="text-xs capitalize text-neutral-600">{status.replaceAll('_', ' ')}</span><span className="text-xs font-extrabold text-neutral-900">{count}</span></div>)}</div> : <p className="rounded-lg bg-neutral-50 px-3 py-4 text-xs text-neutral-400">No applications yet.</p>}</div>
          </div>}
        </SectionCard>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <SectionCard title="Product catalogue" subtitle="Current product availability"><div className="flex items-end justify-between"><p className="text-3xl font-extrabold text-neutral-950">{loading ? '—' : formatNumber(data?.products?.total)}</p><p className="text-xs text-neutral-500">{formatNumber(data?.products?.inactive)} inactive</p></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-green-500" style={{ width: `${data?.products?.total ? (data.products.active / data.products.total) * 100 : 0}%` }}/></div><p className="mt-2 text-[10px] text-neutral-400">Active product ratio</p></SectionCard>
        <SectionCard title="Customer enquiries" subtitle="Support workload"><p className="text-3xl font-extrabold text-neutral-950">{loading ? '—' : formatNumber(data?.enquiries?.total)}</p><p className="mt-2 text-xs text-neutral-500">Total enquiries recorded</p><div className="mt-4 rounded-lg bg-neutral-50 px-3 py-2 text-[11px] text-neutral-500">Enquiry management module is next in the build sequence.</div></SectionCard>
        <SectionCard title="Payment overview" subtitle="Order payment status"><p className="text-3xl font-extrabold text-neutral-950">{loading ? '—' : formatNumber(data?.orders?.by_payment_status?.paid)}</p><p className="mt-2 text-xs text-neutral-500">Paid orders recorded</p><div className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800">{formatNumber(data?.orders?.by_payment_status?.unpaid)} unpaid orders</div></SectionCard>
      </div>

      <div className="rounded-xl border border-red-100 bg-red-50/70 p-5 sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-6"><div><p className="text-sm font-extrabold text-neutral-900">Next up: business analytics</p><p className="mt-1 max-w-2xl text-xs leading-5 text-neutral-600">We will add privacy-conscious event tracking for page views, product views, searches, cart actions and checkout conversions, then turn those events into useful reports.</p></div><span className="mt-4 inline-flex shrink-0 rounded-lg bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-red-700 ring-1 ring-red-100 sm:mt-0">Planned module</span></div>
    </div>
  )
}
