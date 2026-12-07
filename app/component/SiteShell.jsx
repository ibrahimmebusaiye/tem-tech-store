
'use client'

import { Suspense } from 'react'
import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'
import CartProvider from './CartProvider'

function SiteShellContent({ children }) {
  const pathname = usePathname()
  const isAdminRoute =
    pathname === '/admin' || pathname.startsWith('/admin/')

  return (
    <div className="flex min-h-screen flex-col">
      {!isAdminRoute && <Header />}
      <main className="flex-1">{children}</main>
      {!isAdminRoute && <Footer />}
    </div>
  )
}

export default function SiteShell({ children }) {
  return (
    <CartProvider>
      <Suspense
        fallback={
          <main className="min-h-screen">
            {children}
          </main>
        }
      >
        <SiteShellContent>{children}</SiteShellContent>
      </Suspense>
    </CartProvider>
  )
}
