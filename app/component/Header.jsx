'use client'

import { useCart } from './CartProvider'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'

const Header = () => {
  const { cartCount, isLoaded } = useCart()
  const router = useRouter()
  const pathname = usePathname() // 👈 Get the current URL path
  
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  // 🔥 CLOSE MENUS ON ROUTE CHANGE
  useEffect(() => {
    setMenuOpen(false)
    setIsProfileOpen(false)
  }, [pathname])

  // Function to check login state
  const checkAuth = () => {
    const sessionRaw = sessionStorage.getItem('temtech_session')
    if (sessionRaw) {
      try {
        const session = JSON.parse(sessionRaw)
        setUser(session && session.accessToken ? session : null)
      } catch (e) {
        setUser(null)
      }
    } else {
      setUser(null)
    }
  }

  // Check auth on load and when auth changes
  useEffect(() => {
    checkAuth()
    window.addEventListener('authChanged', checkAuth)
    return () => window.removeEventListener('authChanged', checkAuth)
  }, [])

  const handleLogout = () => {
    sessionStorage.removeItem('temtech_session')
    window.dispatchEvent(new Event('authChanged'))
    setIsProfileOpen(false)
    setMenuOpen(false)
    router.push('/login')
  }

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Shop', href: '/shop' },
    { name: 'About', href: '/about' },
    { name: 'Service Request', href: '/service-request' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Contact', href: '/contact' },
  ]

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <div className='overflow-hidden'>
              <img
                src="/image/tem-tech-logo.jpg"
                alt="TEM-TECH Communication"
                className="h-12 w-12 object-cover border border-red-400 rounded-[6px]"
              />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-neutral-950">
                TEM-TECH
              </span>
              <span className="block text-xs font-medium tracking-wide text-red-600">
                COMMUNICATION
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="whitespace-nowrap text-sm font-semibold text-neutral-700 transition hover:text-red-600"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Cart and Profile (Profile hidden on mobile) */}
          <div className="flex items-center gap-3">
            
            {/* Cart */}
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 text-neutral-800 transition hover:border-red-600 hover:text-red-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {isLoaded ? cartCount : 0}
              </span>
            </Link>

            {/* Profile / Login (Desktop Only for Profile) */}
            {user ? (
              <button 
                onClick={() => setIsProfileOpen(true)}
                className="hidden lg:flex h-11 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 sm:px-4 text-sm font-bold text-red-600 transition hover:bg-red-100"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>My Profile</span>
              </button>
            ) : (
              <Link href="/login" className="flex h-11 items-center justify-center rounded-lg bg-red-600 px-4 text-xs font-bold text-white transition hover:bg-red-700 sm:px-6 sm:text-sm">
                Log in
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-neutral-200 text-neutral-900 transition hover:border-red-600 hover:text-red-600 lg:hidden"
            >
              {menuOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {menuOpen && (
          <nav aria-label="Mobile navigation" className="border-t border-neutral-200 bg-white px-5 py-3 lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-neutral-100 py-3.5 text-sm font-semibold text-neutral-700 transition last:border-b-0 hover:text-red-600"
                >
                  {link.name}
                </Link>
              ))}

              {/* Dashboard Links for Mobile (Only shows if logged in) */}
              {user && (
                <div className="mt-4 pt-4 border-t border-neutral-200">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">My Account</p>
                  
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="block border-b border-neutral-100 py-3.5 text-sm font-bold text-neutral-700 hover:text-red-600">📊 Overview</Link>
                  <Link href="/dashboard/orders" onClick={() => setMenuOpen(false)} className="block border-b border-neutral-100 py-3.5 text-sm font-bold text-neutral-700 hover:text-red-600">📦 My Orders</Link>
                  <Link href="/dashboard/transactions" onClick={() => setMenuOpen(false)} className="block border-b border-neutral-100 py-3.5 text-sm font-bold text-neutral-700 hover:text-red-600">💳 Transactions</Link>
                  <Link href="/dashboard/profile" onClick={() => setMenuOpen(false)} className="block border-b border-neutral-100 py-3.5 text-sm font-bold text-neutral-700 hover:text-red-600">⚙️ Settings</Link>
                  
                  <button 
                    onClick={handleLogout} 
                    className="mt-3 w-full rounded-lg bg-red-50 py-3 text-center text-sm font-bold text-red-600 hover:bg-red-100 transition"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* PROFILE SLIDING SIDEBAR (Desktop Only) */}
      {user && (
        <>
          {isProfileOpen && (
            <div onClick={() => setIsProfileOpen(false)} className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm transition-opacity" />
          )}

          <aside className={`fixed inset-y-0 right-0 z-[70] w-[300px] bg-white shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${isProfileOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 p-6 bg-neutral-50">
              <div>
                <h2 className="text-lg font-extrabold text-neutral-900">My Account</h2>
                <p className="text-xs font-bold text-red-600 truncate max-w-[180px]">{user?.email || 'Logged in'}</p>
              </div>
              <button onClick={() => setIsProfileOpen(false)} className="rounded-full p-2 text-neutral-500 hover:bg-neutral-200">✕</button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <Link href="/dashboard" onClick={() => setIsProfileOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-bold text-neutral-700 hover:bg-neutral-50 hover:text-red-600">📊 Overview</Link>
              <Link href="/dashboard/orders" onClick={() => setIsProfileOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-bold text-neutral-700 hover:bg-neutral-50 hover:text-red-600">📦 My Orders</Link>
              <Link href="/dashboard/transactions" onClick={() => setIsProfileOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-bold text-neutral-700 hover:bg-neutral-50 hover:text-red-600">💳 Transactions</Link>
              <Link href="/dashboard/profile" onClick={() => setIsProfileOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-bold text-neutral-700 hover:bg-neutral-50 hover:text-red-600">⚙️ Settings</Link>
            </div>

            <div className="border-t border-neutral-100 p-4">
              <button onClick={handleLogout} className="w-full rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-100 transition">Sign Out</button>
            </div>
          </aside>
        </>
      )}
    </>
  )
}

export default Header