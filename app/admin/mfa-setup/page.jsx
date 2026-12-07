'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apiRequest } from '../../../lib/admin-api'

export default function MFASetupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [secret, setSecret] = useState('')
  const [code, setCode] = useState('')
  const [verifying, setVerifying] = useState(false)

  useEffect(() => {
    async function initMFA() {
      const tempToken = sessionStorage.getItem('temtech_mfa_temp_token')
      if (!tempToken) {
        router.replace('/admin/login')
        return
      }

      try {
        // Endpoint from API documentation
        const result = await apiRequest('/v2/auth/mfa/setup', {
          method: 'POST',
          token: tempToken,
        })
        
        setQrCode(result.otpauth_uri) // The URI to generate QR code
        setSecret(result.secret) // The text secret
      } catch (err) {
        setError(err.message || 'Failed to initialize MFA setup.')
      } finally {
        setLoading(false)
      }
    }
    initMFA()
  }, [router])

  async function handleVerify(e) {
    e.preventDefault()
    setVerifying(true)
    setError('')

    try {
      const tempToken = sessionStorage.getItem('temtech_mfa_temp_token')
      
      // Confirm MFA setup
      await apiRequest('/auth/mfa/confirm', {
        method: 'POST',
        token: tempToken,
        body: JSON.stringify({ code }),
      })

      // Clear the temporary token
      sessionStorage.removeItem('temtech_mfa_temp_token')
      
      // Redirect back to login with a success message
      router.replace('/admin/login?mfa_setup=success')
    } catch (err) {
      setError(err.message || 'Invalid code. Please try again.')
    } finally {
      setVerifying(false)
    }
  }

  if (loading) return <div className="p-20 text-center font-bold text-neutral-500">Loading MFA Setup...</div>

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-neutral-200">
        
        <div className="text-center mb-6">
          <h2 className="text-2xl font-extrabold text-neutral-900">Secure your account</h2>
          <p className="mt-2 text-sm text-neutral-500">
            As an Administrator, you are required to set up Multi-Factor Authentication.
          </p>
        </div>

        {error && <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {!qrCode ? (
          <div className="text-center text-sm font-bold text-neutral-500 py-10">Generating QR Code...</div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col items-center">
              {/* 
                NOTE: The backend returns an otpauth:// URI. 
                To display the QR code, you need a QR library like 'qrcode.react' or 'react-qr-code'
                For now, we will just show the secret text so you can manually add it.
              */}
              <div className="p-4 bg-neutral-100 rounded-lg mb-4">
                <p className="text-xs text-neutral-500 mb-2 text-center">Manual Setup Code</p>
                <p className="font-mono text-lg font-bold text-red-600 text-center">{secret}</p>
              </div>
              <p className="text-xs text-neutral-500 text-center">
                Open Google Authenticator or Authy, add a new account, and paste the code above.
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-4 pt-4 border-t border-neutral-100">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700 text-center">
                  Enter the 6-digit code from your app
                </label>
                <input 
                  type="text" 
                  required 
                  maxLength={6}
                  value={code} 
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} 
                  className="h-14 w-full rounded-lg border border-neutral-200 px-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-red-500" 
                  placeholder="000000"
                />
              </div>

              <button type="submit" disabled={verifying || code.length !== 6} className="w-full h-12 rounded-lg bg-red-600 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
                {verifying ? 'Verifying...' : 'Verify and Complete Setup'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}