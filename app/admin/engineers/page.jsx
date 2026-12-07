'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function EngineerReviewPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Modal State
  const [selectedApp, setSelectedApp] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [decisionNotes, setDecisionNotes] = useState('')

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('No session found')

      const result = await apiRequest('/engineer-applications/review', { token: session.accessToken })
      setApplications(Array.isArray(result) ? result : result?.items || [])
    } catch (err) {
      setError(err.message || 'Failed to load engineer applications.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadApplications()
  }, [loadApplications])

  // Open details modal
  async function openReview(appId) {
    setIsModalOpen(true)
    setSelectedApp(null) // Show loading state inside modal
    setDecisionNotes('')
    setError('')
    
    try {
      const session = readAdminSession()
      const result = await apiRequest(`/engineer-applications/review/${appId}`, { token: session.accessToken })
      setSelectedApp(result)
    } catch (err) {
      setError('Failed to load application details.')
      setIsModalOpen(false)
    }
  }

  // Submit decision (Approve/Reject)
  async function handleDecision(decision) {
    setIsSubmitting(true)
    setError('')
    
    try {
      const session = readAdminSession()
      await apiRequest(`/engineer-applications/review/${selectedApp.id}/decision`, {
        method: 'POST',
        token: session.accessToken,
        body: JSON.stringify({ 
          decision: decision, // "approved" or "rejected"
          notes: decisionNotes 
        }),
      })

      setSuccess(`Application ${decision} successfully.`)
      setIsModalOpen(false)
      await loadApplications() // Refresh the list
    } catch (err) {
      setError(err.message || 'Failed to submit decision.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      under_review: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      suspended: 'bg-neutral-200 text-neutral-700',
    }
    return styles[status?.toLowerCase()] || 'bg-neutral-100 text-neutral-800'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Approvals
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            Engineer Applications
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Review and verify users applying for engineer access.
          </p>
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">{success}</div>}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm font-bold text-neutral-500">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="p-16 text-center">
            <h3 className="text-lg font-bold text-neutral-900">No applications found</h3>
            <p className="mt-1 text-sm text-neutral-500">There are currently no engineer applications to review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[800px]">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                  <th className="px-6 py-4">Applicant</th>
                  <th className="px-6 py-4">Business</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-neutral-900">{app.full_name}</p>
                      <p className="text-xs text-neutral-500">{app.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-neutral-900">{app.business_name}</p>
                      <p className="text-xs text-neutral-500 line-clamp-1">{app.business_location}</p>
                    </td>
                    <td className="px-6 py-4 text-neutral-600">
                      {new Date(app.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${getStatusBadge(app.status)}`}>
                        {app.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => openReview(app.id)}
                        className="rounded bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* REVIEW MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 bg-neutral-50 shrink-0">
              <h2 className="text-lg font-extrabold text-neutral-900">Application Review</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 hover:text-red-600">✕</button>
            </div>

            <div className="p-6 overflow-y-auto">
              {!selectedApp ? (
                <div className="py-20 text-center text-sm font-bold text-neutral-500 animate-pulse">Loading details...</div>
              ) : (
                <div className="space-y-6">
                  {/* Applicant Details */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <h3 className="text-sm font-bold text-red-600 uppercase tracking-wide mb-3">Personal Info</h3>
                      <p className="text-sm mb-1"><span className="font-bold text-neutral-700">Name:</span> {selectedApp.full_name}</p>
                      <p className="text-sm mb-1"><span className="font-bold text-neutral-700">Email:</span> {selectedApp.email}</p>
                      <p className="text-sm mb-1"><span className="font-bold text-neutral-700">Phone:</span> {selectedApp.phone}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-red-600 uppercase tracking-wide mb-3">Business Info</h3>
                      <p className="text-sm mb-1"><span className="font-bold text-neutral-700">Name:</span> {selectedApp.business_name}</p>
                      <p className="text-sm mb-1"><span className="font-bold text-neutral-700">Location:</span> {selectedApp.business_location}</p>
                    </div>
                  </div>

                  {/* Experience */}
                  <div>
                    <h3 className="text-sm font-bold text-red-600 uppercase tracking-wide mb-2">Repair Experience</h3>
                    <p className="text-sm text-neutral-700 bg-neutral-50 p-4 rounded-lg border border-neutral-100">
                      {selectedApp.repair_experience}
                    </p>
                  </div>

                  {/* Documents (Images) */}
                  <div>
                    <h3 className="text-sm font-bold text-red-600 uppercase tracking-wide mb-3">Verification Documents</h3>
                    <div className="flex flex-wrap gap-4">
                      {selectedApp.selfie_url ? (
                        <div className="space-y-1">
                          <p className="text-[11px] font-bold text-neutral-500">Selfie</p>
                          <a href={selectedApp.selfie_url} target="_blank" rel="noreferrer">
                            <img src={selectedApp.selfie_url} alt="Selfie" className="h-24 w-24 object-cover rounded-lg border border-neutral-200 hover:opacity-80 transition" />
                          </a>
                        </div>
                      ) : (
                         <p className="text-sm text-red-500">No selfie uploaded.</p>
                      )}

                      {selectedApp.business_logo_url && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-bold text-neutral-500">Logo</p>
                          <a href={selectedApp.business_logo_url} target="_blank" rel="noreferrer">
                            <img src={selectedApp.business_logo_url} alt="Logo" className="h-24 w-24 object-cover rounded-lg border border-neutral-200 hover:opacity-80 transition" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Review Decision Form */}
                  {selectedApp.status === 'pending' || selectedApp.status === 'under_review' ? (
                    <div className="border-t border-neutral-100 pt-6 mt-6">
                      <h3 className="text-sm font-bold text-neutral-900 mb-2">Decision Notes (Optional)</h3>
                      <textarea 
                        rows={2} 
                        value={decisionNotes}
                        onChange={(e) => setDecisionNotes(e.target.value)}
                        placeholder="Add any notes regarding this decision..."
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-red-500"
                      ></textarea>
                    </div>
                  ) : (
                     <div className="border-t border-neutral-100 pt-6 mt-6">
                        <p className="text-sm font-bold text-neutral-700">This application has already been marked as <span className="uppercase text-red-600">{selectedApp.status}</span>.</p>
                     </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer (Actions) */}
            {selectedApp && (selectedApp.status === 'pending' || selectedApp.status === 'under_review') && (
              <div className="border-t border-neutral-100 px-6 py-4 bg-neutral-50 flex justify-end gap-3 shrink-0">
                <button 
                  onClick={() => handleDecision('rejected')} 
                  disabled={isSubmitting}
                  className="rounded-lg border border-red-200 bg-white px-6 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  Reject Application
                </button>
                <button 
                  onClick={() => handleDecision('approved')} 
                  disabled={isSubmitting}
                  className="rounded-lg bg-green-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {isSubmitting ? 'Processing...' : 'Approve Engineer'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}