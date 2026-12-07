'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [newStatus, setNewStatus] = useState('')

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('No session found')

      // Endpoint from API docs for all orders
      const result = await apiRequest('/orders', { token: session.accessToken })
      setOrders(Array.isArray(result) ? result : result?.items || [])
    } catch (err) {
      setError(err.message || 'Failed to load orders.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  function openOrderDetails(order) {
    setSelectedOrder(order)
    setNewStatus(order.status)
    setIsModalOpen(true)
    setError('')
    setSuccess('')
  }

  async function handleUpdateStatus(e) {
    e.preventDefault()
    setUpdating(true)
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('Session expired')

      // Using the PATCH endpoint from the documentation
      await apiRequest(`/orders/${selectedOrder.id}/status`, {
        method: 'PATCH',
        token: session.accessToken,
        body: JSON.stringify({ status: newStatus }),
      })

      setSuccess(`Order status updated to ${newStatus.replaceAll('_', ' ')}.`)
      setIsModalOpen(false)
      await loadOrders() // Refresh list
    } catch (err) {
      setError(err.message || 'Failed to update order status.')
    } finally {
      setUpdating(false)
    }
  }

  const formatPrice = (price) => `₦${Number(price || 0).toLocaleString('en-NG')}`
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const getPaymentBadge = (status) => {
    if (status?.toLowerCase() === 'paid') return 'bg-green-100 text-green-800'
    if (status?.toLowerCase() === 'pending') return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  const getOrderStatusBadge = (status) => {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Fulfillment
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            Orders Management
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Track customer orders, update delivery statuses, and manage fulfillment.
          </p>
        </div>
        <button onClick={loadOrders} className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-bold text-neutral-700 hover:bg-neutral-50">
          Refresh Data
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">{success}</div>}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm font-bold text-neutral-500">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-16 text-center">
            <h3 className="text-lg font-bold text-neutral-900">No orders yet</h3>
            <p className="mt-1 text-sm text-neutral-500">When customers place orders, they will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[800px]">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                  <th className="px-6 py-4">Order Ref</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Delivery Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4 font-bold text-neutral-900">
                      {order.order_number || order.id.slice(0, 8)}
                    </td>
                    <td className="px-6 py-4 text-neutral-600">{formatDate(order.created_at)}</td>
                    <td className="px-6 py-4 font-extrabold text-neutral-900">{formatPrice(order.total_amount)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${getPaymentBadge(order.payment_status)}`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${getOrderStatusBadge(order.status)}`}>
                        {order.status?.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => openOrderDetails(order)}
                        className="rounded bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MANAGE ORDER MODAL */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 bg-neutral-50 shrink-0">
              <h2 className="text-lg font-extrabold text-neutral-900">Manage Order</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 hover:text-red-600">✕</button>
            </div>

            <div className="p-6 overflow-y-auto">
              <div className="mb-6 space-y-2 text-sm">
                <p><span className="font-bold text-neutral-700">Order Ref:</span> {selectedOrder.order_number || selectedOrder.id}</p>
                <p><span className="font-bold text-neutral-700">Total Amount:</span> {formatPrice(selectedOrder.total_amount)}</p>
                <p><span className="font-bold text-neutral-700">Payment Status:</span> {selectedOrder.payment_status}</p>
              </div>

              <form id="statusForm" onSubmit={handleUpdateStatus} className="pt-4 border-t border-neutral-100">
                <label className="mb-2 block text-xs font-bold text-neutral-700">Update Delivery Status</label>
                <select 
                  value={newStatus} 
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="ready_for_dispatch">Ready for Dispatch</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </form>
            </div>

            <div className="border-t border-neutral-100 px-6 py-4 bg-neutral-50 flex justify-end gap-3 shrink-0">
              <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-50">Cancel</button>
              <button type="submit" form="statusForm" disabled={updating} className="rounded-lg bg-red-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60">
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}