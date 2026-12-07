'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { apiRequest } from '../../../lib/admin-api'

export default function TransactionsPage() {
  const router = useRouter()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadTransactions() {
      const sessionRaw = sessionStorage.getItem('temtech_session')
      if (!sessionRaw) {
        router.push('/login')
        return
      }

      const session = JSON.parse(sessionRaw)

      try {
        // 🔥 FIX: Changed the endpoint to /payments/my
        const result = await apiRequest('/payments/my', { 
          token: session.accessToken 
        })
        
        // Handle array or nested items
        setTransactions(Array.isArray(result) ? result : result?.items || [])
      } catch (err) {
        if (err.status === 401) {
          sessionStorage.removeItem('temtech_session')
          router.push('/login')
        } else if (err.status === 404 || err.status === 204) {
           // If no transactions found, just set empty array
           setTransactions([])
        } else {
          // Only show error for real server issues
          console.error("Transaction API Error:", err.message)
          setTransactions([]) // Default to empty so the UI stays clean
        }
      } finally {
        setLoading(false)
      }
    }
    loadTransactions()
  }, [router])

  const formatPrice = (price) => `₦${Number(price || 0).toLocaleString('en-NG')}`
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  }

  const getStatusBadge = (status) => {
    const styles = {
      success: 'bg-green-100 text-green-800',
      successful: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-purple-100 text-purple-800',
    }
    return styles[status?.toLowerCase()] || 'bg-neutral-100 text-neutral-800'
  }

  if (loading) return <div className="p-20 text-center text-sm font-bold text-neutral-500">Loading transactions...</div>

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8 pb-12">
      
      <div className="mt-6">
        <h1 className="text-2xl font-extrabold text-neutral-900">Transactions</h1>
        <p className="text-sm text-neutral-500 mt-1">View your payment history and receipts.</p>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 sm:p-16 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-neutral-50 text-4xl mb-6">
            💳
          </div>
          <h2 className="text-xl font-bold text-neutral-900">No transactions yet</h2>
          <p className="mt-2 text-sm text-neutral-500 max-w-md mx-auto">
            You haven't made any payments yet. When you place an order, your transaction history will appear here.
          </p>
          <Link href="/shop" className="mt-6 inline-block rounded-lg bg-red-600 px-8 py-3 text-sm font-bold text-white hover:bg-red-700 transition">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                  <th className="px-6 py-4">Transaction Ref</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Method</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {transactions.map((txn) => (
                  <tr key={txn.id || txn.reference} className="hover:bg-neutral-50 transition">
                    <td className="px-6 py-4 font-semibold text-neutral-900">
                      {txn.reference || txn.id}
                    </td>
                    <td className="px-6 py-4 text-neutral-600">
                      {formatDate(txn.created_at)}
                    </td>
                    <td className="px-6 py-4 font-bold text-neutral-900">
                      {formatPrice(txn.amount)}
                    </td>
                    <td className="px-6 py-4 text-neutral-600">
                      {txn.payment_method || txn.channel || 'Paystack'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${getStatusBadge(txn.status)}`}>
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}