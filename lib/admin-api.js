const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'
).replace(/\/$/, '')

export function getApiBaseUrl() {
  return API_BASE_URL
}

export async function apiRequest(path, options = {}) {
  const token = options.token
  const isFormData = options.body instanceof FormData
  
  const headers = {
    Accept: 'application/json',
    // ONLY set Content-Type to JSON if it's not FormData (the browser sets FormData automatically)
    ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    // CRITICAL: This allows the HTTP-Only refresh cookie to be sent/received
    credentials: 'include', 
    cache: 'no-store',
  })

  const raw = await response.text()
  let data = null

  if (raw) {
    try {
      data = JSON.parse(raw)
    } catch {
      data = { detail: raw }
    }
  }

  if (!response.ok) {
    const error = new Error(
      data?.detail || `Request failed with status ${response.status}`
    )
    error.status = response.status
    error.data = data // Keep the full error data (useful for validation errors)
    throw error
  }

  return data
}