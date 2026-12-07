
'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

const Footer = () => {
  const [currentYear, setCurrentYear] = useState('2026')

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()))
  }, [])

  const quickLinks = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'Shop', href: '/shop' },
    { name: 'Contact', href: '/contact' },
    { name: 'Service Request', href: '/service-request' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Shopping Cart', href: '/cart' },
  ]

  
const productCategories = [
  {
    name: 'Phones',
    href: '/shop?category=Phones',
  },
  {
    name: 'Accessories & Gadgets',
    href: '/shop?category=Accessories%20%26%20Gadgets',
  },
  {
    name: 'Phone Repair Tools',
    href: '/shop?category=Phone%20Repair%20Tools',
  },
  {
    name: 'Phone Spare Parts',
    href: '/shop?category=Phone%20Spare%20Parts',
  },
]


  return (
    <footer className="bg-red-600 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:gap-8 lg:py-16">

        {/* Column 1: About */}
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <img
              src="/image/tem-tech-logo.jpg"
              alt="TEM-TECH Communication logo"
              className="h-12 w-12 rounded-lg bg-white object-contain p-1"
            />

            <div>
              <span className="block text-lg font-extrabold tracking-wide">
                TEM-TECH
              </span>
              <span className="block text-xs font-semibold tracking-widest text-red-100">
                COMMUNICATION
              </span>
            </div>
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-red-50">
            Your destination for phones, accessories and gadgets, phone spare
            parts, repair tools, and phone repair support.
          </p>

          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider">
            Connect With Us
          </h3>

          <div className="mt-3 flex items-center gap-3">
            {/* WhatsApp */}
            <a
              href="https://wa.me/2348062178985"
              target="_blank"
              rel="noreferrer"
              aria-label="Contact TEM-TECH on WhatsApp"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 transition hover:bg-white hover:text-red-700"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d="M20.52 3.48A11.8 11.8 0 0 0 12.1 0C5.55 0 .2 5.35.2 11.9c0 2.1.55 4.16 1.6 5.98L0 24l6.27-1.64a11.9 11.9 0 0 0 5.82 1.52h.01c6.55 0 11.9-5.35 11.9-11.9 0-3.18-1.24-6.17-3.48-8.5ZM12.1 21.85h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.24-.37a9.87 9.87 0 0 1-1.52-5.34C2.2 6.45 6.65 2 12.1 2a9.85 9.85 0 0 1 7.02 2.91 9.85 9.85 0 0 1 2.9 7c0 5.49-4.45 9.94-9.92 9.94Zm5.45-7.45c-.3-.15-1.77-.87-2.05-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.28.3-1.05 1.03-1.05 2.5s1.08 2.9 1.23 3.1c.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.73 2.02-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z" />
              </svg>
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 transition hover:bg-white hover:text-red-700"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.92c0-.9.25-1.52 1.55-1.52h1.65V3.62A22 22 0 0 0 14.3 3c-2.4 0-4.05 1.47-4.05 4.18v2.72H7.5V13h2.75v8h3.25Z" />
              </svg>
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 transition hover:bg-white hover:text-red-700"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h2 className="text-lg font-extrabold">Quick Links</h2>
          <div className="mt-5 h-1 w-12 rounded-full bg-white/80" />

          <ul className="mt-5 space-y-3">
            {quickLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-red-50 transition hover:pl-1 hover:text-white"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Product Categories */}
        <div>
          <h2 className="text-lg font-extrabold">Product Categories</h2>
          <div className="mt-5 h-1 w-12 rounded-full bg-white/80" />

          <ul className="mt-5 space-y-3">
            {productCategories.map((category) => (
              <li key={category.name}>
                <Link
                  href={category.href}
                  className="text-sm text-red-50 transition hover:pl-1 hover:text-white"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Branch 1 */}
        <div>
          <h2 className="text-lg font-extrabold">Visit Our Branch</h2>
          <div className="mt-5 h-1 w-12 rounded-full bg-white/80" />

          <p className="mt-5 text-sm font-bold text-white">
            TEM-TECH Communication
          </p>

          <div className="mt-4 flex items-start gap-3">
            <span aria-hidden="true" className="mt-1 text-lg">⌖</span>
            <p className="text-sm leading-7 text-red-50">
              Challenge Bookshop Complex,
              <br />
              Ahmadu Bello Way,
              <br />
              Ilorin, Kwara State, Nigeria.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            <a
              href="tel:+2348062178985"
              className="flex items-center gap-3 text-sm text-red-50 transition hover:text-white"
            >
              <span aria-hidden="true">☎</span>
              +234 806 217 8985
            </a>

            <a
              href="tel:+2348065920347"
              className="flex items-center gap-3 text-sm text-red-50 transition hover:text-white"
            >
              <span aria-hidden="true">☎</span>
              +234 806 592 0347
            </a>
          </div>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Challenge+Bookshop+Complex+Ahmadu+Bello+Way+Ilorin+Kwara+State+Nigeria"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-white underline underline-offset-4 transition hover:text-red-100"
          >
            Get Directions
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-center text-xs text-red-100 sm:px-8 md:flex-row md:items-center md:justify-between md:text-left">
          <p>
            © {currentYear} TEM-TECH Communication. All rights reserved.
          </p>

          <Link
            href="/privacy-policy"
            className="transition hover:text-white"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
