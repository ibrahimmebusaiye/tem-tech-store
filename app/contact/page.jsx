
'use client'

import React, { useState } from 'react'
import Link from 'next/link'

const branches = [
  {
    name: 'Branch 1',
    location: 'Challenge Bookshop Complex',
    address:
      'Challenge Bookshop Complex, Ahmadu Bello Way, Ilorin, Kwara State, Nigeria',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Challenge+Bookshop+Complex%2C+Ahmadu+Bello+Way%2C+Ilorin%2C+Kwara+State%2C+Nigeria',
  },
  {
    name: 'Branch 2',
    location: 'Railway Shopping Complex',
    address:
      'Railway Shopping Complex, opposite UBA, Challenge, Ilorin, Kwara State, Nigeria',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Railway+Shopping+Complex+opposite+UBA+Challenge+Ilorin+Kwara+State+Nigeria',
  },
  {
    name: 'Branch 3',
    location: 'Tem-Tech Plaza',
    address:
      'Tem-Tech Plaza, Malete Road, Ilorin, Kwara State, Nigeria',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Tem-Tech+Plaza+Malete+Road+Ilorin+Kwara+State+Nigeria',
  },
]

const phoneNumbers = [
  '+234 806 217 8985',
  '+234 708 960 5202',
  '+234 701 087 8833',
  '+234 905 919 4767',
  '+234 907 674 7159',
]

const emailAddress = 'tem-tech-communication@gmail.com'

const getWhatsAppUrl = (phone) =>
  `https://wa.me/${phone.replace(/\D/g, '')}`

const page = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Product Enquiry',
    message: '',
  })

  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setFormError('')
    setFormSuccess('')

    const { name, email, phone, subject, message } = formData

    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError(
        'Please complete your name, email address and message.'
      )
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject,
          message: message.trim(),
        }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          result.message ||
            'Your message could not be submitted. Please try again.'
        )
      }

      setFormSuccess(
        result.message ||
          'Your message has been submitted successfully.'
      )

      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'Product Enquiry',
        message: '',
      })
    } catch (error) {
      setFormError(
        error.message ||
          'Unable to submit your message right now. Please try again later.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-white text-gray-900">
      {/* Hero */}
      <section className="bg-black text-white">
        <div className="bg-gradient-to-r from-red-950 via-black to-red-950">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 md:py-24">
            <p className="font-bold uppercase tracking-[0.2em] text-red-500">
              Contact TEM-TECH
            </p>

            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">
              We're Here to
              <span className="block text-red-500">
                Help You Connect.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl leading-8 text-gray-300 sm:text-lg">
              Have a question about a phone, accessory, spare part or
              repair tool? Contact TEM-TECH Communication and let us
              know how we can help.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={`mailto:${emailAddress}`}
                className="rounded-lg bg-red-600 px-6 py-3.5 font-bold text-white transition hover:bg-red-700"
              >
                Email Our Team
              </a>

              <a
                href={getWhatsAppUrl(phoneNumbers[0])}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/30 px-6 py-3.5 font-bold transition hover:bg-white hover:text-black"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact information */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Phone numbers: each opens WhatsApp */}
          <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl text-red-600">
              ☎
            </div>

            <h2 className="mt-5 text-xl font-bold">
              Contact Us on WhatsApp
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Select any number below to contact our team directly on WhatsApp.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {phoneNumbers.map((phone) => (
                <a
                  key={phone}
                  href={getWhatsAppUrl(phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Contact ${phone} on WhatsApp`}
                  className="flex min-h-[54px] min-w-0 items-center justify-center rounded-lg bg-red-600 px-2 py-3 text-center text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-red-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 sm:text-base"
                >
                  <span className="break-words">{phone}</span>
                </a>
              ))}
            </div>
          </article>

          {/* Email: opens the user's email application */}
          <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl text-red-600">
              ✉
            </div>

            <h2 className="mt-5 text-xl font-bold">Email Us</h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Send us your questions or product enquiries by email.
            </p>

            <a
              href={`mailto:${emailAddress}`}
              className="mt-5 inline-flex max-w-full items-center gap-2 break-all font-semibold text-red-600 underline decoration-red-300 underline-offset-4 transition hover:text-red-800 hover:decoration-red-700"
            >
              <span>{emailAddress}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </article>

          {/* Opening hours */}
          <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl text-red-600">
              ◷
            </div>

            <h2 className="mt-5 text-xl font-bold">Opening Hours</h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Visit any of our branches during our regular business hours.
            </p>

            <p className="mt-4 font-semibold text-gray-900">
              Monday – Sunday
            </p>

            <p className="mt-1 font-semibold text-red-600">
              8:00 AM – 6:00 PM
            </p>
          </article>
        </div>
      </section>

      {/* Branch locations */}
      <section className="bg-gray-50 py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">
              Find Us
            </p>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Our Branch Locations
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              Visit the TEM-TECH Communication branch most convenient
              for you. Use the directions link to open the location
              in Google Maps.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => (
              <article
                key={branch.name}
                className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="25"
                    height="25"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </div>

                <p className="mt-5 text-sm font-bold uppercase tracking-wider text-red-600">
                  {branch.name}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {branch.location}
                </h3>

                <p className="mt-3 flex-1 break-words text-sm leading-7 text-gray-600">
                  {branch.address}
                </p>

                <a
                  href={branch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700"
                >
                  View Directions
                  <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Contact form and support panel */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">
            Send an Enquiry
          </p>

          <h2 className="mt-3 text-3xl font-extrabold">
            How Can We Help?
          </h2>

          <p className="mt-3 leading-7 text-gray-600">
            Complete the form below and submit your message to our
            team. Fields marked with an asterisk are required.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Full Name *
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full min-w-0 rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email Address *
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full min-w-0 rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold"
                >
                  Phone Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className="w-full min-w-0 rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold"
                >
                  Enquiry Type
                </label>

                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                >
                  <option>Product Enquiry</option>
                  <option>Phone Spare Parts</option>
                  <option>Repair Tools</option>
                  <option>Phone Repair Service</option>
                  <option>Order Support</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-semibold"
              >
                Your Message *
              </label>

              <textarea
                id="message"
                name="message"
                required
                rows={6}
                maxLength={5000}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us what you need help with..."
                className="w-full min-w-0 resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm leading-6 text-red-700"
              >
                {formError}
              </p>
            )}

            {formSuccess && (
              <p
                role="status"
                className="rounded-lg bg-green-50 p-3 text-sm leading-6 text-green-800"
              >
                {formSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? 'Submitting Message...' : 'Send Message →'}
            </button>

            <p className="text-xs leading-5 text-gray-500">
              Your message will be submitted to our contact API.
              Do not include passwords or sensitive personal information.
            </p>
          </form>
        </div>

        {/* Support panel */}
        <aside className="flex min-w-0 flex-col justify-between rounded-2xl bg-[#111111] p-7 text-white sm:p-9">
          <div>
            <p className="font-bold uppercase tracking-[0.18em] text-red-500">
              Customer Support
            </p>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight">
              Need Help Finding the Right Product?
            </h2>

            <p className="mt-5 leading-8 text-gray-300">
              If you're unsure which accessory, replacement part or
              repair tool you need, contact our team with your device
              model and a description of what you're looking for.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-4">
                <span className="text-xl text-red-500">✓</span>
                <div>
                  <h3 className="font-bold">Product Enquiries</h3>
                  <p className="mt-1 text-sm leading-6 text-gray-400">
                    Ask about products and compatibility before ordering.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="text-xl text-red-500">✓</span>
                <div>
                  <h3 className="font-bold">Order Assistance</h3>
                  <p className="mt-1 text-sm leading-6 text-gray-400">
                    Get in touch if you have a question about an order.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="text-xl text-red-500">✓</span>
                <div>
                  <h3 className="font-bold">Repair Product Guidance</h3>
                  <p className="mt-1 text-sm leading-6 text-gray-400">
                    Tell us what device or repair task you are working on.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6">
            <p className="text-sm text-gray-400">
              Looking for something specific?
            </p>

            <Link
              href="/shop"
              className="mt-3 inline-flex items-center gap-2 font-bold text-red-400 hover:text-red-300"
            >
              Browse the Shop <span aria-hidden="true">→</span>
            </Link>
          </div>
        </aside>
      </section>

      {/* Embedded Google Map for Branch 1 */}
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">
            Find Branch 1
          </p>

          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Visit Us at Challenge Bookshop Complex
          </h2>

          <p className="mt-3 max-w-2xl leading-7 text-gray-600">
            Find our Challenge branch on Ahmadu Bello Way, Ilorin,
            Kwara State.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
          <iframe
            title="TEM-TECH Communication Branch 1 - Challenge Bookshop Complex Map"
            src="https://maps.google.com/maps?q=Challenge%20Bookshop%20Complex%2C%20Ahmadu%20Bello%20Way%2C%20Ilorin%2C%20Kwara%20State%2C%20Nigeria&output=embed"
            width="100%"
            height="420"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <a
          href={branches[0].mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3.5 font-bold text-white transition hover:bg-red-700"
        >
          Open Branch 1 in Google Maps
          <span aria-hidden="true">↗</span>
        </a>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-gray-200 bg-gray-50 px-5 py-14 text-center sm:px-8">
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          Ready to Explore TEM-TECH?
        </h2>

        <p className="mx-auto mt-3 max-w-xl leading-7 text-gray-600">
          Browse our available products and find the mobile technology
          essentials you need.
        </p>

        <Link
          href="/shop"
          className="mt-6 inline-block rounded-lg bg-red-600 px-7 py-3.5 font-bold text-white transition hover:bg-red-700"
        >
          Shop Products
        </Link>
      </section>
    </main>
  )
}

export default page
