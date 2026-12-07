'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('')

  // Modal State
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('No session found')

      const result = await apiRequest('/customers', { token: session.accessToken })
      setCustomers(Array.isArray(result) ? result : result?.items || [])
    } catch (err) {
      setError(err.message || 'Failed to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  // Filter customers based on search
  const filteredCustomers = customers.filter(c => 
    c.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone?.includes(searchTerm)
  )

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
            Directory
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            Customers
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            View registered users, their contact details, and account status.
          </p>
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <input 
          type="text" 
          placeholder="Search by name, email, or phone..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-11 w-full max-w-md rounded-lg border border-neutral-200 px-4 text-sm outline-none focus:border-red-500"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm font-bold text-neutral-500">Loading customers...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-16 text-center">
            <h3 className="text-lg font-bold text-neutral-900">No customers found</h3>
            <p className="mt-1 text-sm text-neutral-500">Try adjusting your search or wait for new registrations.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[800px]">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-neutral-900">{customer.first_name} {customer.last_name}</p>
                      <p className="text-xs text-neutral-500">{customer.roles?.includes('engineer') ? 'Engineer' : 'Customer'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-neutral-700">{customer.email}</p>
                      <p className="text-xs text-neutral-500">{customer.phone || 'No phone'}</p>
                    </td>
                    <td className="px-6 py-4 text-neutral-600">{formatDate(customer.created_at)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${customer.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {customer.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => { setSelectedCustomer(customer); setIsModalOpen(true); }}
                        className="rounded bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {isModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 bg-neutral-50 shrink-0">
              <h2 className="text-lg font-extrabold text-neutral-900">Customer Profile</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 hover:text-red-600">✕</button>
            </div>

            <div className="p-6 overflow-y-auto">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-xl font-bold text-red-700">
                  {selectedCustomer.first_name?.[0]}{selectedCustomer.last_name?.[0]}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-neutral-900">{selectedCustomer.first_name} {selectedCustomer.last_name}</h3>
                  <p className="text-sm text-neutral-500">{selectedCustomer.email}</p>
                </div>
              </div>

              <div className="space-y-4 text-sm border-t border-neutral-100 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold text-neutral-500 uppercase">Phone</p>
                    <p className="font-medium text-neutral-900 mt-1">{selectedCustomer.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-500 uppercase">Status</p>
                    <p className="font-medium text-neutral-900 mt-1">{selectedCustomer.is_active ? 'Active' : 'Disabled'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-500 uppercase">Account Type</p>
                    <p className="font-medium text-neutral-900 mt-1">
                      {selectedCustomer.roles?.includes('engineer') ? 'Engineer Account' : 'Standard Customer'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-500 uppercase">Joined</p>
                    <p className="font-medium text-neutral-900 mt-1">{formatDate(selectedCustomer.created_at)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-100 px-6 py-4 bg-neutral-50 flex justify-end shrink-0">
              <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg bg-neutral-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-neutral-800">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}