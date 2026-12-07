'use client'

import { useState, useEffect } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form State
  const [settings, setSettings] = useState({
    inventory_reservation_minutes: '30',
  })

  // 1. Fetch current settings
  useEffect(() => {
    async function loadSettings() {
      try {
        const session = readAdminSession()
        if (!session?.accessToken) throw new Error('No session found')

        // Endpoint from docs: GET /system-settings/inventory-reservation
        const result = await apiRequest('/system-settings/inventory-reservation', { 
          token: session.accessToken 
        })
        
        if (result && result.minutes) {
          setSettings({ inventory_reservation_minutes: result.minutes.toString() })
        }
      } catch (err) {
        console.warn("Could not load settings:", err.message)
        // We don't throw an error here so the page still loads with defaults
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  // 2. Save settings
  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('Session expired')

      // Endpoint from docs: PATCH /system-settings/inventory-reservation
      await apiRequest('/system-settings/inventory-reservation', {
        method: 'PATCH',
        token: session.accessToken,
        body: JSON.stringify({ 
          minutes: parseInt(settings.inventory_reservation_minutes, 10) 
        }),
      })

      setSuccess('Settings saved successfully!')
    } catch (err) {
      setError(err.message || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  function handleChange(e) {
    setSettings({ ...settings, [e.target.name]: e.target.value })
  }

  if (loading) return <div className="p-20 text-center text-sm font-bold text-neutral-500">Loading settings...</div>

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
          <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
          Configuration
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
          System Settings
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Manage global store configurations and checkout behaviors.
        </p>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">{success}</div>}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Inventory Settings Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 border-b border-neutral-100 pb-4">
            <h2 className="text-lg font-bold text-neutral-900">Inventory & Checkout</h2>
            <p className="mt-1 text-sm text-neutral-500">Control how stock is handled when customers checkout.</p>
          </div>

          <div className="space-y-5">
            <div className="max-w-md">
              <label className="mb-2 block text-sm font-bold text-neutral-700">
                Inventory Reservation Time (Minutes)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  name="inventory_reservation_minutes" 
                  type="number" 
                  min="5" 
                  max="120"
                  required 
                  value={settings.inventory_reservation_minutes} 
                  onChange={handleChange} 
                  className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-900 outline-none focus:border-red-500" 
                />
                <span className="text-sm font-bold text-neutral-500">Mins</span>
              </div>
              <p className="mt-2 text-[12px] leading-5 text-neutral-500">
                When a customer proceeds to checkout, their items will be reserved for this many minutes. If they don't pay within this time, the items are returned to the main inventory. 
                <span className="font-bold text-neutral-700"> (Default: 30 mins)</span>
              </p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="rounded-lg bg-red-600 px-8 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
            {saving ? 'Saving Changes...' : 'Save Settings'}
          </button>
        </div>

      </form>
    </div>
  )
}