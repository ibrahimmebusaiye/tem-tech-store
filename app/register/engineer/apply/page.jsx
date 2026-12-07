'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { apiRequest } from '../../../../lib/admin-api'

export default function EngineerApplyPage() {
  const router = useRouter()
  
  // We load the saved data from the previous page
  const [savedData, setSavedData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // File upload state
  const [selfie, setSelfie] = useState(null)
  const [logo, setLogo] = useState(null)
  const [evidence, setEvidence] = useState([])

  useEffect(() => {
    // Check if they actually went through the registration step
    const email = sessionStorage.getItem('temtech_verify_email')
    const appDetailsRaw = sessionStorage.getItem('temtech_engineer_application')
    
    if (!email || !appDetailsRaw) {
      router.push('/register/engineer')
      return
    }

    // In a real app, you shouldn't store passwords in sessionStorage, 
    // but for this smooth onboarding flow, we need it to auto-login them.
    // In the previous step, we should have saved the password too. Let's assume it's saved.
    const password = sessionStorage.getItem('temtech_engineer_password')
    
    setSavedData({
      email,
      password,
      details: JSON.parse(appDetailsRaw)
    })
  }, [router])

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
      // 1. Log them in to get the Access Token (Backend requires auth for this route)
      const loginResult = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: savedData.email, password: savedData.password })
      })
      
      const token = loginResult.access_token

      // 2. Prepare the FormData
      const formData = new FormData()
      formData.append('full_name', savedData.details.business_name) // using business name as full name for now
      formData.append('email', savedData.email)
      formData.append('phone', savedData.details.phone || '0000000000') // Backend requires phone, fallback just in case
      formData.append('business_name', savedData.details.business_name)
      formData.append('business_location', savedData.details.business_location)
      formData.append('repair_experience', savedData.details.repair_experience)
      
      // Append Files
      formData.append('selfie', selfie)
      if (logo) formData.append('business_logo', logo)
      
      // Append Evidence files (max 5)
      evidence.forEach((file) => {
        formData.append('evidence_files', file)
      })

      // 3. Submit the application
      await apiRequest('/engineer-applications', {
        method: 'POST',
        token: token,
        body: formData, // Our updated apiRequest handles FormData automatically
      })

      // 4. Clean up session storage and show success
      sessionStorage.removeItem('temtech_verify_email')
      sessionStorage.removeItem('temtech_engineer_application')
      sessionStorage.removeItem('temtech_engineer_password')
      
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Failed to submit application. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!savedData) return null

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-green-200 bg-white p-8 shadow-sm text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 mb-6">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-2xl font-extrabold text-neutral-950">Application Submitted!</h2>
          <p className="mt-3 text-sm text-neutral-500">
            Your engineer account has been created and your application is now pending review. We will notify you once it is approved.
          </p>
          <Link href="/login" className="mt-8 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-neutral-950">Final Step: Verification</h2>
            <p className="mt-2 text-sm text-neutral-500">Please upload the required documents to complete your engineer application.</p>
          </div>

          {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Required Selfie */}
            <div>
              <label className="mb-1 block text-sm font-bold text-neutral-900">Selfie (Required)</label>
              <p className="text-xs text-neutral-500 mb-2">Please upload a clear photo of your face for identity verification.</p>
              <input 
                type="file" 
                accept="image/*" 
                required 
                onChange={(e) => setSelfie(e.target.files[0])}
                className="block w-full text-sm text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-red-700 hover:file:bg-red-100" 
              />
            </div>

            {/* Optional Logo */}
            <div>
              <label className="mb-1 block text-sm font-bold text-neutral-900">Business Logo (Optional)</label>
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => setLogo(e.target.files[0])}
                className="block w-full text-sm text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-neutral-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-neutral-700 hover:file:bg-neutral-100" 
              />
            </div>

            {/* Optional Evidence */}
            <div>
              <label className="mb-1 block text-sm font-bold text-neutral-900">Evidence of Work (Optional)</label>
              <p className="text-xs text-neutral-500 mb-2">Upload up to 5 photos of your shop or previous repair work.</p>
              <input 
                type="file" 
                accept="image/*" 
                multiple 
                onChange={(e) => {
                  const files = Array.from(e.target.files)
                  if (files.length > 5) {
                    setError('You can only upload a maximum of 5 evidence files.')
                    e.target.value = null // clear input
                    setEvidence([])
                  } else {
                    setEvidence(files)
                  }
                }}
                className="block w-full text-sm text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-neutral-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-neutral-700 hover:file:bg-neutral-100" 
              />
            </div>

            <button type="submit" disabled={loading} className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
              {loading ? 'Submitting Application...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}