'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { apiRequest } from '../../../lib/admin-api'

export default function OrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadOrders() {
      const sessionRaw = sessionStorage.getItem('temtech_session')
      if (!sessionRaw) {
        router.push('/login')
        return
      }

      const session = JSON.parse(sessionRaw)

      try {
        // Fetch orders from the backend
        const result = await apiRequest('/orders/my', { 
          token: session.accessToken 
        })
        
        setOrders(Array.isArray(result) ? result : result?.items || [])
      } catch (err) {
        if (err.status === 401) {
          sessionStorage.removeItem('temtech_session')
          router.push('/login')
        } else {
          setError('Failed to load your orders. Please try again later.')
        }
      } finally {
        setLoading(false)
      }
    }
    loadOrders()
  }, [router])

  const formatPrice = (price) => `₦${Number(price || 0).toLocaleString('en-NG')}`
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  }

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      ready_for_dispatch: 'bg-indigo-100 text-indigo-800',
      dispatched: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    }
    return styles[status?.toLowerCase()] || 'bg-neutral-100 text-neutral-800'
  }

  if (loading) return <div className="p-20 text-center text-sm font-bold text-neutral-500">Loading your orders...</div>

  return (
    // 🔥 ADDED THE EXACT PADDING HERE: px-5 sm:px-8
    <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8 pb-12">
      
      <div className="mt-6">
        <h1 className="text-2xl font-extrabold text-neutral-900">My Orders</h1>
        <p className="text-sm text-neutral-500 mt-1">View and track your recent purchases.</p>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 sm:p-16 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-neutral-50 text-4xl mb-6">
            📦
          </div>
          <h2 className="text-xl font-bold text-neutral-900">No orders yet</h2>
          <p className="mt-2 text-sm text-neutral-500 max-w-md mx-auto">
            You haven't placed any orders. Explore our shop to find phones, gadgets, and repair essentials.
          </p>
          <Link href="/shop" className="mt-6 inline-block rounded-lg bg-red-600 px-8 py-3 text-sm font-bold text-white hover:bg-red-700 transition">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 shadow-sm">
              
              {/* Order Header - Stacks vertically on mobile, horizontal on desktop */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-5 mb-5">
                <div className="flex items-center justify-between sm:block">
                  <p className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Order Ref</p>
                  <p className="font-extrabold text-neutral-900 mt-1">{order.order_number || order.id}</p>
                </div>
                <div className="flex items-center justify-between sm:block">
                  <p className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Date</p>
                  <p className="font-semibold text-neutral-900 mt-1">{formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center justify-between sm:block">
                  <p className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Total</p>
                  <p className="font-extrabold text-red-600 mt-1">{formatPrice(order.total_amount)}</p>
                </div>
                <div className="mt-2 sm:mt-0">
                  <span className={`inline-block rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${getStatusBadge(order.status)}`}>
                    {order.status?.replaceAll('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-3">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm gap-4">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="h-12 w-12 rounded border border-neutral-200 bg-neutral-50 overflow-hidden flex-shrink-0">
                        {item.product_image ? (
                           <img src={item.product_image} alt={item.product_name} className="h-full w-full object-cover" />
                        ) : (
                           <div className="flex h-full items-center justify-center text-neutral-400">📱</div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-neutral-900 line-clamp-1">{item.product_name || 'Product'}</p>
                        <p className="text-xs text-neutral-500">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-semibold text-neutral-900 flex-shrink-0">{formatPrice(item.unit_price)}</p>
                  </div>
                ))}
              </div>

              {/* Order Footer Actions */}
              <div className="mt-6 pt-5 border-t border-neutral-100 flex justify-end">
                 <button className="w-full sm:w-auto rounded-lg border border-neutral-200 px-5 py-2.5 text-xs font-bold text-neutral-700 hover:bg-neutral-50 transition">
                   View Details
                 </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  )
}