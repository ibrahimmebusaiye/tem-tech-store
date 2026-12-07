'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState('orders') // 'orders' | 'inventory' | 'finance'
  const [reportData, setReportData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReport = useCallback(async (tab) => {
    setLoading(true)
    setError('')
    setReportData([])
    
    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('No session found')

      // Dynamically select the endpoint based on the active tab
      let endpoint = '/reports/orders'
      if (tab === 'inventory') endpoint = '/reports/inventory'
      if (tab === 'finance') endpoint = '/reports/finance'

      const result = await apiRequest(endpoint, { token: session.accessToken })
      
      // Handle different response formats (array or object with items)
      setReportData(Array.isArray(result) ? result : result?.items || [])
    } catch (err) {
      setError(err.message || `Failed to load ${tab} report.`)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReport(activeTab)
  }, [activeTab, loadReport])

  const formatPrice = (price) => `₦${Number(price || 0).toLocaleString('en-NG')}`
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Data & Exports
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            System Reports
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            View detailed logs and download data for accounting and inventory.
          </p>
        </div>
        <button 
          onClick={() => loadReport(activeTab)} 
          className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-bold text-neutral-700 hover:bg-neutral-50"
        >
          Refresh Report
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 border-b border-neutral-200">
        {['orders', 'inventory', 'finance'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-bold capitalize transition-colors ${
              activeTab === tab 
                ? 'border-b-2 border-red-600 text-red-600' 
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {tab} Report
          </button>
        ))}
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-16 text-center text-sm font-bold text-neutral-500">Generating {activeTab} report...</div>
        ) : reportData.length === 0 ? (
          <div className="p-16 text-center">
            <h3 className="text-lg font-bold text-neutral-900">No data available</h3>
            <p className="mt-1 text-sm text-neutral-500">There is no {activeTab} data to display for this period.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[800px]">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                
                {/* 🔥 DYNAMIC TABLE HEADERS BASED ON TAB */}
                {activeTab === 'orders' && (
                  <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                    <th className="px-6 py-4">Order Ref</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                )}
                {activeTab === 'inventory' && (
                  <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">SKU</th>
                    <th className="px-6 py-4">Stock Level</th>
                    <th className="px-6 py-4">Cost Price</th>
                    <th className="px-6 py-4">Total Value</th>
                  </tr>
                )}
                {activeTab === 'finance' && (
                  <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                )}
              </thead>
              
              <tbody className="divide-y divide-neutral-100">
                {reportData.map((item, index) => (
                  <tr key={item.id || index} className="hover:bg-neutral-50">
                    
                    {/* 🔥 DYNAMIC TABLE ROWS BASED ON TAB */}
                    {activeTab === 'orders' && (
                      <>
                        <td className="px-6 py-4 font-bold text-neutral-900">{item.order_number || item.id?.slice(0,8)}</td>
                        <td className="px-6 py-4 text-neutral-600">{formatDate(item.created_at)}</td>
                        <td className="px-6 py-4 text-neutral-600">{item.customer_name || item.customer_email}</td>
                        <td className="px-6 py-4 font-extrabold text-neutral-900">{formatPrice(item.total_amount)}</td>
                        <td className="px-6 py-4">
                          <span className="inline-block rounded px-2 py-1 text-[10px] font-bold uppercase bg-green-100 text-green-800">
                            {item.status}
                          </span>
                        </td>
                      </>
                    )}

                    {activeTab === 'inventory' && (
                      <>
                        <td className="px-6 py-4 font-bold text-neutral-900">{item.name}</td>
                        <td className="px-6 py-4 text-neutral-600">{item.sku || 'N/A'}</td>
                        <td className="px-6 py-4 font-extrabold text-neutral-900">{item.stock_quantity}</td>
                        <td className="px-6 py-4 text-neutral-600">{formatPrice(item.cost_price)}</td>
                        <td className="px-6 py-4 font-extrabold text-red-600">
                          {formatPrice((item.cost_price || 0) * (item.stock_quantity || 0))}
                        </td>
                      </>
                    )}

                    {activeTab === 'finance' && (
                      <>
                        <td className="px-6 py-4 font-bold text-neutral-900">{item.reference || item.id?.slice(0,8)}</td>
                        <td className="px-6 py-4 text-neutral-600">{formatDate(item.created_at)}</td>
                        <td className="px-6 py-4 text-neutral-600 capitalize">{item.type || 'Sale'}</td>
                        <td className={`px-6 py-4 font-extrabold ${item.type === 'expense' ? 'text-red-600' : 'text-green-600'}`}>
                          {item.type === 'expense' ? '-' : '+'}{formatPrice(item.amount)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-block rounded px-2 py-1 text-[10px] font-bold uppercase bg-neutral-100 text-neutral-800">
                            {item.status}
                          </span>
                        </td>
                      </>
                    )}
                    
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}