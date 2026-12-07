'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Modal & Chat State
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)
  const [messages, setMessages] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)

  const loadEnquiries = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('No session found')

      const result = await apiRequest('/enquiries', { token: session.accessToken })
      setEnquiries(Array.isArray(result) ? result : result?.items || [])
    } catch (err) {
      setError(err.message || 'Failed to load enquiries.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEnquiries()
  }, [loadEnquiries])

  async function openEnquiry(enquiryId) {
    setIsModalOpen(true)
    setSelectedEnquiry(null)
    setMessages([])
    setReplyText('')
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()
      // Fetch the specific enquiry details (includes messages if your API supports it)
      const result = await apiRequest(`/enquiries/${enquiryId}`, { token: session.accessToken })
      setSelectedEnquiry(result)
      setMessages(result.messages || []) // Assuming messages are returned here
    } catch (err) {
      setError('Failed to load enquiry details.')
      setIsModalOpen(false)
    }
  }

  async function handleSendReply(e) {
    e.preventDefault()
    if (!replyText.trim()) return

    setSending(true)
    setError('')
    
    try {
      const session = readAdminSession()
      await apiRequest(`/enquiries/${selectedEnquiry.id}/messages`, {
        method: 'POST',
        token: session.accessToken,
        body: JSON.stringify({ message: replyText }),
      })

      // Instantly update the chat window without reloading the whole page
      setMessages([...messages, { 
        id: Date.now(), 
        message: replyText, 
        sender_type: 'staff', // or 'admin'
        created_at: new Date().toISOString() 
      }])
      setReplyText('')
    } catch (err) {
      setError(err.message || 'Failed to send reply.')
    } finally {
      setSending(false)
    }
  }

  async function handleCloseEnquiry() {
    try {
      const session = readAdminSession()
      await apiRequest(`/enquiries/${selectedEnquiry.id}/status`, {
        method: 'PATCH',
        token: session.accessToken,
        body: JSON.stringify({ status: 'closed' }),
      })
      setSuccess('Enquiry marked as closed.')
      setIsModalOpen(false)
      await loadEnquiries() // Refresh list
    } catch (err) {
      setError('Failed to close enquiry.')
    }
  }

  const getStatusBadge = (status) => {
    const styles = {
      open: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800',
      resolved: 'bg-green-100 text-green-800',
      closed: 'bg-neutral-100 text-neutral-600',
    }
    return styles[status?.toLowerCase()] || 'bg-neutral-100 text-neutral-800'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Support Desk
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            Customer Enquiries
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Manage support tickets, respond to repairs, and answer questions.
          </p>
        </div>
        <button onClick={loadEnquiries} className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-bold text-neutral-700 hover:bg-neutral-50">
          Refresh
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">{success}</div>}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm font-bold text-neutral-500">Loading enquiries...</div>
        ) : enquiries.length === 0 ? (
          <div className="p-16 text-center">
            <h3 className="text-lg font-bold text-neutral-900">No enquiries found</h3>
            <p className="mt-1 text-sm text-neutral-500">The support inbox is currently empty.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[800px]">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-neutral-900">{enquiry.customer_name || enquiry.email || 'Guest'}</p>
                      <p className="text-xs text-neutral-500">{enquiry.phone || 'No phone'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-neutral-800 line-clamp-1">{enquiry.subject || 'Support Request'}</p>
                    </td>
                    <td className="px-6 py-4 text-neutral-600">
                      {new Date(enquiry.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${getStatusBadge(enquiry.status)}`}>
                        {enquiry.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => openEnquiry(enquiry.id)}
                        className="rounded bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                      >
                        Open Chat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CHAT / CONVERSATION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4 bg-neutral-50 shrink-0">
              <div>
                <h2 className="text-lg font-extrabold text-neutral-900">Enquiry #{selectedEnquiry?.id?.slice(0, 6) || '...'}</h2>
                <p className="text-xs font-semibold text-neutral-500">{selectedEnquiry?.status?.toUpperCase()}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 hover:text-red-600">✕</button>
            </div>

            {!selectedEnquiry ? (
              <div className="p-20 text-center text-sm font-bold text-neutral-500 animate-pulse">Loading conversation...</div>
            ) : (
              <>
                {/* Chat History Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#f7f7f8]">
                  {/* Original Enquiry Message */}
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] font-bold text-neutral-500 mb-1">Customer</span>
                    <div className="rounded-2xl rounded-tl-sm bg-white border border-neutral-200 p-4 shadow-sm max-w-[85%]">
                      <p className="text-sm text-neutral-800">{selectedEnquiry.message || selectedEnquiry.description}</p>
                    </div>
                  </div>

                  {/* Replies */}
                  {messages.map((msg, index) => {
                    const isStaff = msg.sender_type === 'staff' || msg.sender_type === 'admin'
                    return (
                      <div key={index} className={`flex flex-col ${isStaff ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] font-bold text-neutral-500 mb-1">{isStaff ? 'You' : 'Customer'}</span>
                        <div className={`rounded-2xl p-4 shadow-sm max-w-[85%] ${isStaff ? 'bg-red-600 text-white rounded-tr-sm' : 'bg-white border border-neutral-200 text-neutral-800 rounded-tl-sm'}`}>
                          <p className="text-sm">{msg.message}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Reply Form */}
                {selectedEnquiry.status !== 'closed' && (
                  <div className="border-t border-neutral-200 p-4 bg-white shrink-0">
                    <form onSubmit={handleSendReply} className="flex gap-3">
                      <input 
                        type="text" 
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your reply..." 
                        className="h-11 flex-1 rounded-lg border border-neutral-200 px-4 text-sm outline-none focus:border-red-500"
                      />
                      <button type="submit" disabled={sending || !replyText.trim()} className="rounded-lg bg-red-600 px-6 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50">
                        Send
                      </button>
                    </form>
                  </div>
                )}

                {/* Modal Footer */}
                <div className="border-t border-neutral-100 px-6 py-3 bg-neutral-50 flex justify-between items-center shrink-0">
                  <p className="text-xs text-neutral-500">Received: {new Date(selectedEnquiry.created_at).toLocaleString()}</p>
                  {selectedEnquiry.status !== 'closed' && (
                    <button onClick={handleCloseEnquiry} className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100">
                      Mark as Closed
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}