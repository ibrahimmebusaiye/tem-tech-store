'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { apiRequest } from '../../../../lib/admin-api'

export default function ApplyEngineerPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    business_name: '',
    business_location: '',
    repair_experience: '',
    phone: '',
    full_name: ''
  })

  // File State
  const [selfie, setSelfie] = useState(null)
  const [logo, setLogo] = useState(null)
  const [evidence, setEvidence] = useState([])

  useEffect(() => {
    async function loadUser() {
      const sessionRaw = sessionStorage.getItem('temtech_session')
      if (!sessionRaw) {
        router.push('/login')
        return
      }
      const session = JSON.parse(sessionRaw)
      try {
        const profile = await apiRequest('/auth/me', { token: session.accessToken })
        setUser(profile)
        setFormData(prev => ({
          ...prev,
          full_name: `${profile.first_name} ${profile.last_name}`,
          phone: profile.phone || ''
        }))
      } catch (err) {
        router.push('/login')
      }
    }
    loadUser()
  }, [router])

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!selfie) {
      setError('A selfie is required for verification.')
      setLoading(false)
      return
    }

    try {
      const session = JSON.parse(sessionStorage.getItem('temtech_session'))

      // Prepare FormData
      const data = new FormData()
      data.append('full_name', formData.full_name)
      data.append('email', user.email)
      data.append('phone', formData.phone)
      data.append('business_name', formData.business_name)
      data.append('business_location', formData.business_location)
      data.append('repair_experience', formData.repair_experience)
      
      data.append('selfie', selfie)
      if (logo) data.append('business_logo', logo)
      evidence.forEach(file => data.append('evidence_files', file))

      // Submit to backend
      await apiRequest('/engineer-applications', {
        method: 'POST',
        token: session.accessToken,
        body: data
      })

      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Failed to submit application.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600 mb-6">
          <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
        </div>
        <h2 className="text-2xl font-extrabold text-neutral-900">Application Submitted!</h2>
        <p className="mt-3 text-neutral-500">
          Your engineer application has been received and is currently under review. We will notify you once it is approved.
        </p>
        <Link href="/dashboard" className="mt-8 inline-block rounded-lg bg-neutral-900 px-8 py-3 font-bold text-white hover:bg-neutral-800">
          Return to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-12">
      <div>
        <Link href="/dashboard/profile" className="text-sm font-bold text-neutral-500 hover:text-red-600 mb-4 inline-block">← Back to Settings</Link>
        <h1 className="text-2xl font-extrabold text-neutral-900">Engineer Application</h1>
        <p className="text-sm text-neutral-500 mt-1">Provide your business details and verification documents to apply for an engineer account.</p>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
        
        {/* Business Details */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-neutral-900">Business Details</h2>
          
          <div className="grid gap-4 sm:grid-cols-2">
             <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Full Name</label>
              <input name="full_name" required value={formData.full_name} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Phone Number</label>
              <input name="phone" required value={formData.phone} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Business Name</label>
            <input name="business_name" required value={formData.business_name} onChange={handleChange} placeholder="e.g. IBY Tech Solutions" className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Business Location</label>
            <input name="business_location" required value={formData.business_location} onChange={handleChange} placeholder="e.g. 12 Computer Village, Ikeja, Lagos" className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Repair Experience</label>
            <textarea name="repair_experience" required minLength={20} rows={3} value={formData.repair_experience} onChange={handleChange} placeholder="Briefly describe your experience in phone repair..." className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-red-500" />
          </div>
        </div>

        {/* Verification Documents */}
        <div className="border-t border-neutral-100 pt-6 space-y-4">
          <h2 className="text-lg font-bold text-neutral-900">Verification Documents</h2>

          <div>
            <label className="mb-1 block text-sm font-bold text-neutral-900">Selfie (Required)</label>
            <p className="text-xs text-neutral-500 mb-2">Please upload a clear photo of your face for identity verification.</p>
            <input type="file" accept="image/*" required onChange={(e) => setSelfie(e.target.files[0])} className="block w-full text-sm text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-red-700 hover:file:bg-red-100" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-neutral-900">Business Logo (Optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files[0])} className="block w-full text-sm text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-neutral-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-neutral-700 hover:file:bg-neutral-100" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-neutral-900">Evidence of Work (Optional)</label>
            <p className="text-xs text-neutral-500 mb-2">Upload up to 5 photos of your shop or previous repair work.</p>
            <input type="file" accept="image/*" multiple onChange={(e) => {
              const files = Array.from(e.target.files)
              if (files.length > 5) {
                setError('You can only upload a maximum of 5 evidence files.')
                e.target.value = null
                setEvidence([])
              } else {
                setEvidence(files)
              }
            }} className="block w-full text-sm text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-neutral-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-neutral-700 hover:file:bg-neutral-100" />
          </div>
        </div>

        <button type="submit" disabled={loading} className="mt-4 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
          {loading ? 'Submitting Application...' : 'Submit Application'}
        </button>

      </form>
    </div>
  )
}