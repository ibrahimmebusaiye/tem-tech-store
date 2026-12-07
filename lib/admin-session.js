export const ADMIN_SESSION_KEY = 'temtech_admin_session'

export function saveAdminSession(session) {
  if (typeof window === 'undefined') return
  window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session))
}

export function readAdminSession() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
    return null
  }
}

export function clearAdminSession() {
  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
  }
}