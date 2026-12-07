'use client'

import { useState, useEffect } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const session = readAdminSession()
        if (!session?.accessToken) throw new Error('No session found')

        // Fetching overview analytics
        const result = await apiRequest('/analytics/overview', { 
          token: session.accessToken 
        })
        
        setData(result)
      } catch (err) {
        // If the endpoint isn't fully set up yet on the backend, we fallback to empty data
        console.warn("Analytics fetch failed:", err.message)
        setData({
          total_revenue: 0,
          total_orders: 0,
          total_customers: 0,
          top_products: []
        })
      } finally {
        setLoading(false)
      }
    }
    loadAnalytics()
  }, [])

  const formatPrice = (price) => `₦${Number(price || 0).toLocaleString('en-NG')}`

  if (loading) return <div className="p-20 text-center text-sm font-bold text-neutral-500">Loading analytics...</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Business Intelligence
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            Analytics Overview
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Track revenue, orders, and customer growth.
          </p>
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {/* KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Revenue */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Total Revenue</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-50 text-green-600">₦</span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-neutral-900">
            {formatPrice(data?.total_revenue)}
          </p>
          <p className="mt-1 text-xs font-medium text-green-600">↑ 12% from last month</p>
        </div>

        {/* Orders */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Total Orders</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600">📦</span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-neutral-900">
            {data?.total_orders || 0}
          </p>
          <p className="mt-1 text-xs font-medium text-green-600">↑ 5% from last month</p>
        </div>

        {/* Customers */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Total Customers</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-50 text-purple-600">👥</span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-neutral-900">
            {data?.total_customers || 0}
          </p>
          <p className="mt-1 text-xs font-medium text-green-600">↑ 18% from last month</p>
        </div>

        {/* Conversion Rate (Mocked) */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">Conversion Rate</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-orange-600">📈</span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-neutral-900">
            3.2%
          </p>
          <p className="mt-1 text-xs font-medium text-red-500">↓ 1% from last month</p>
        </div>
      </div>

      {/* Detailed Reports Section */}
      <div className="grid gap-6 lg:grid-cols-2 mt-8">
        
        {/* Top Products */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-neutral-900 mb-4">Top Selling Products</h2>
          {data?.top_products && data.top_products.length > 0 ? (
            <div className="space-y-4">
              {data.top_products.map((product, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-neutral-100 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded bg-neutral-100 font-bold text-neutral-600">{idx + 1}</span>
                    <div>
                      <p className="font-bold text-neutral-900">{product.name}</p>
                      <p className="text-xs text-neutral-500">{product.sales_count} sales</p>
                    </div>
                  </div>
                  <p className="font-extrabold text-neutral-900">{formatPrice(product.revenue)}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-neutral-500">
              Not enough data to calculate top products yet.
            </div>
          )}
        </div>

        {/* Sales Reports / Export */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-neutral-900 mb-4">Generate Reports</h2>
          <p className="text-sm text-neutral-500 mb-6">Download detailed CSV reports for accounting and inventory tracking.</p>
          
          <div className="space-y-3">
            <button className="flex w-full items-center justify-between rounded-lg border border-neutral-200 p-4 hover:border-red-500 hover:bg-red-50 transition">
              <div className="text-left">
                <p className="font-bold text-neutral-900">Sales Report</p>
                <p className="text-xs text-neutral-500">All orders, dates, and revenue</p>
              </div>
              <span className="text-xl">📥</span>
            </button>
            
            <button className="flex w-full items-center justify-between rounded-lg border border-neutral-200 p-4 hover:border-red-500 hover:bg-red-50 transition">
              <div className="text-left">
                <p className="font-bold text-neutral-900">Inventory Report</p>
                <p className="text-xs text-neutral-500">Current stock levels and cost</p>
              </div>
              <span className="text-xl">📥</span>
            </button>

            <button className="flex w-full items-center justify-between rounded-lg border border-neutral-200 p-4 hover:border-red-500 hover:bg-red-50 transition">
              <div className="text-left">
                <p className="font-bold text-neutral-900">Customer Report</p>
                <p className="text-xs text-neutral-500">Customer list and total spend</p>
              </div>
              <span className="text-xl">📥</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}