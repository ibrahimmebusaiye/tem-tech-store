'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { apiRequest } from '../../lib/admin-api'
import { clearAdminSession, readAdminSession } from '../../lib/admin-session'

const navigation = [
  { label: 'Overview', href: '/admin', icon: 'grid', roles: ['staff', 'manager', 'admin', 'super_admin'] },
  { label: 'Products', href: '/admin/products', icon: 'box', roles: ['staff', 'manager', 'admin', 'super_admin'] },
  { label: 'Inventory', href: '/admin/inventory', icon: 'layers', roles: ['manager', 'admin', 'super_admin'] },
  { label: 'Orders', href: '/admin/orders', icon: 'cart', roles: ['staff', 'manager', 'admin', 'super_admin'] },
  { label: 'Customers', href: '/admin/customers', icon: 'users', roles: ['staff', 'manager', 'admin', 'super_admin'] },
  { label: 'Engineers', href: '/admin/engineers', icon: 'wrench', roles: ['staff', 'manager', 'admin', 'super_admin'] },
  { label: 'Staff', href: '/admin/staff', icon: 'user', roles: ['super_admin'] }, 
  { label: 'Delivery', href: '/admin/delivery', icon: 'truck', roles: ['staff', 'manager', 'admin', 'super_admin'] },
  { label: 'Enquiries', href: '/admin/enquiries', icon: 'message', roles: ['staff', 'manager', 'admin', 'super_admin'] },
  { label: 'Reports', href: '/admin/reports', icon: 'report', roles: ['manager', 'admin', 'super_admin'] },
  { label: 'Analytics', href: '/admin/analytics', icon: 'chart', roles: ['manager', 'admin', 'super_admin'] },
  { label: 'Settings', href: '/admin/settings', icon: 'settings', roles: ['manager', 'admin', 'super_admin'] },
]

function NavIcon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    cart: <><circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M2 3h2l2.5 12h12l3-9H5"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    wrench: <><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 12l-2-2 2.7-3.7Z"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    truck: <><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/></>,
    report: <><path d="M4 3h12l4 4v14H4z"/><path d="M16 3v5h4M8 13h8M8 17h8"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z"/></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">{paths[name]}</svg>
}

function AdminLoginLayout({ children }) {
  return <div className="min-h-screen bg-[#f7f7f8]">{children}</div>
}

function AdminLayoutContent({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const isLogin = pathname === '/admin/login'
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(!isLogin)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (isLogin) {
      setChecking(false)
      return
    }

    let active = true

    async function verifySession() {
      const saved = readAdminSession()
      console.log("LAYOUT READ SESSION:", saved) // 👈 ADD THIS

      if (!saved?.accessToken) {
        router.replace('/admin/login')
        return
      }

      try {
        console.log("ATTEMPTING /auth/me with token:", saved.accessToken) // 👈 ADD THIS
        const user = await apiRequest('/auth/me', { token: saved.accessToken })
        console.log("AUTH/ME SUCCESS:", user) // 👈 ADD THIS
        
        if (!active) return

        const roles = Array.isArray(user?.roles) ? user.roles : saved.roles || []
        const validRoles = ['staff', 'manager', 'admin', 'super_admin']
        
        const hasInternalAccess = roles.some(role => validRoles.includes(role))
        
        if (!hasInternalAccess) {
          clearAdminSession()
          router.replace('/admin/login?reason=access')
          return
        }

        const nextSession = { ...saved, roles, user }
        setSession(nextSession)
      } catch (err) {
        console.error("CRITICAL AUTH ERROR:", err);
        clearAdminSession() 
        router.replace('/admin/login?reason=expired')
      } finally {
        if (active) setChecking(false)
      }
    }

    verifySession()
    return () => { active = false }
  }, [isLogin, router])

  async function handleLogout() {
    const saved = readAdminSession()
    try {
      if (saved?.accessToken) {
        await apiRequest('/auth/logout', { method: 'POST', token: saved.accessToken })
      }
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      clearAdminSession()
      router.replace('/admin/login')
    }
  }

  if (isLogin) return <AdminLoginLayout>{children}</AdminLoginLayout>

  if (checking || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f8]">
        <div className="flex items-center gap-3 text-sm font-medium text-neutral-600">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
          Securing your admin session...
        </div>
      </div>
    )
  }

  const displayName = [session.user?.first_name, session.user?.last_name].filter(Boolean).join(' ') || 'Staff'
  
  const userRole = session.roles.includes('super_admin') ? 'Super Administrator' 
                 : session.roles.includes('admin') ? 'Administrator'
                 : session.roles.includes('manager') ? 'Manager'
                 : 'Staff';

  const allowedNavigation = navigation.filter(item => 
    item.roles.some(role => session.roles.includes(role))
  )

  return (
    <div className="min-h-screen bg-[#f7f7f8] text-neutral-900">
      {mobileOpen && <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-[#171717] text-white transition-transform duration-200 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex h-[82px] items-center gap-3 border-b border-white/10 px-6">
          <img src="/image/tem-tech-logo.jpg" alt="TEM-TECH logo" className="h-11 w-11 rounded-lg bg-white object-contain p-1" />
          <div>
            <p className="text-[15px] font-extrabold tracking-wide">TEM-TECH</p>
            <p className="mt-0.5 text-[10px] font-bold tracking-[0.2em] text-red-400">ADMINISTRATION</p>
          </div>
          <button onClick={() => setMobileOpen(false)} className="ml-auto rounded-md p-2 text-neutral-400 hover:bg-white/10 lg:hidden" aria-label="Close menu">✕</button>
        </div>

        <div className="px-5 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">Workspace</div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {allowedNavigation.map((item) => {
            const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(`${item.href}/`))
            // 🔥 FIX: Set available to true so all links are clickable
            const available = true 
            
            const content = (
              <>
                <NavIcon name={item.icon} />
                <span className="flex-1">{item.label}</span>
              </>
            )
            return available ? (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] font-semibold transition ${active ? 'bg-red-600 text-white shadow-lg shadow-red-950/20' : 'text-neutral-300 hover:bg-white/8 hover:text-white'}`}>{content}</Link>
            ) : (
              <div key={item.href} aria-disabled="true" className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] font-medium text-neutral-500">{content}</div>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-xs font-bold">{displayName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">{displayName}</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-red-300">{userRole}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-neutral-400 transition hover:bg-red-600/15 hover:text-red-300">
            <span aria-hidden="true">↪</span> Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-neutral-200 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg border border-neutral-200 p-2 text-neutral-700 lg:hidden" aria-label="Open navigation">☰</button>
            <div>
              <p className="text-sm font-bold text-neutral-900">Administration</p>
              <p className="mt-0.5 text-[11px] text-neutral-500">TEM-TECH Communication</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-[10px] font-bold text-green-700 sm:inline-flex">● SYSTEM ONLINE</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-red-100 bg-red-50 text-xs font-bold text-red-700">{displayName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7 lg:p-9">{children}</main>
      </div>
    </div>
  )
}

export default function AdminLayout({ children }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#f7f7f8]"><span className="text-sm text-neutral-500">Loading administration...</span></div>}>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  )
}