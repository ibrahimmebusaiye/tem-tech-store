
'use client'

import React, { useState } from 'react'
import Link from 'next/link'

const page = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    deviceType: 'Smartphone',
    brand: '',
    model: '',
    issue: 'Screen Damage',
    powersOn: 'Yes',
    urgency: 'Normal',
    description: '',
    preferredContact: 'WhatsApp',
  })

  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    const {
      fullName,
      phone,
      brand,
      model,
      description,
    } = formData

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !brand.trim() ||
      !model.trim() ||
      !description.trim()
    ) {
      setError('Please complete all required fields.')
      return
    }

    // Replace this with TEM-TECH's confirmed business WhatsApp number.
    const whatsappNumber = '2347018494359'

    const message = [
      'TEM-TECH COMMUNICATION - REPAIR REQUEST',
      '',
      `Customer: ${fullName}`,
      `Phone: ${phone}`,
      `Email: ${formData.email || 'Not provided'}`,
      '',
      'DEVICE DETAILS',
      `Device type: ${formData.deviceType}`,
      `Brand: ${brand}`,
      `Model: ${model}`,
      `Does it power on? ${formData.powersOn}`,
      '',
      'REPAIR DETAILS',
      `Issue: ${formData.issue}`,
      `Urgency: ${formData.urgency}`,
      `Preferred contact: ${formData.preferredContact}`,
      `Description: ${description}`,
    ].join('\n')

    const whatsappUrl =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100'

  const labelClass = 'mb-2 block text-sm font-semibold text-gray-800'

  return (
    <main className="min-h-screen bg-white text-gray-900">
      {/* Hero */}
      <div className='bg-black'>
      <section className=" bg-gradient-to-r from-red-950/100 via-black/10 to-red-950/100 text-white">
        <div className="" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
          <p className="font-bold uppercase tracking-[0.2em] text-red-500">
            TEM-TECH Support
          </p>

          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Request a
            <span className="block text-red-500">Phone Repair.</span>
          </h1>

          <p className="mt-5 max-w-2xl leading-8 text-gray-300 sm:text-lg">
            Tell us about your device and the problem you're experiencing.
            Submit a repair enquiry so our team can review the details and
            discuss the next steps with you.
          </p>

          <div className="mt-7 flex flex-wrap gap-4">
            <a
              href="#repair-form"
              className="rounded-lg bg-red-600 px-6 py-3.5 font-bold text-white transition hover:bg-red-700"
            >
              Start Repair Request
            </a>

            <Link
              href="/contact"
              className="rounded-lg border border-white/30 px-6 py-3.5 font-bold transition hover:bg-white hover:text-black"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
      </div>

      {/* Steps */}
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-8 md:grid-cols-3">
          {[
            {
              number: '01',
              title: 'Describe Your Device',
              text: 'Enter your phone brand, model and device details.',
            },
            {
              number: '02',
              title: 'Explain the Problem',
              text: 'Tell us what is wrong and when the problem occurs.',
            },
            {
              number: '03',
              title: 'Send Your Request',
              text: 'Review the details in WhatsApp and send your enquiry.',
            },
          ].map((step) => (
            <div key={step.number} className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 font-extrabold text-white">
                {step.number}
              </span>

              <div>
                <h2 className="font-bold">{step.title}</h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  {step.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Form */}
      <section
        id="repair-form"
        className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_320px] lg:py-20 bg-white"
      >
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-600">
            Repair Enquiry Form
          </p>

          <h2 className="mt-3 text-3xl font-extrabold">
            Tell Us About Your Device
          </h2>

          <p className="mt-3 leading-7 text-gray-600">
            Fields marked with * are required. Please provide as much detail
            as possible to help us understand the issue.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-8">
            {/* Customer details */}
            <div>
              <h3 className="border-b border-gray-200 pb-3 text-xl font-bold">
                Customer Information
              </h3>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="email" className={labelClass}>
                    Email Address (Optional)
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Device details */}
            <div>
              <h3 className="border-b border-gray-200 pb-3 text-xl font-bold">
                Device Information
              </h3>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="deviceType" className={labelClass}>
                    Device Type *
                  </label>
                  <select
                    id="deviceType"
                    name="deviceType"
                    value={formData.deviceType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Smartphone</option>
                    <option>Tablet</option>
                    <option>Feature Phone</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="brand" className={labelClass}>
                    Device Brand *
                  </label>
                  <input
                    id="brand"
                    name="brand"
                    type="text"
                    required
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="e.g. Apple, Samsung, Tecno"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="model" className={labelClass}>
                    Device Model *
                  </label>
                  <input
                    id="model"
                    name="model"
                    type="text"
                    required
                    value={formData.model}
                    onChange={handleChange}
                    placeholder="e.g. iPhone 11, Spark 10"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="powersOn" className={labelClass}>
                    Does the Device Power On? *
                  </label>
                  <select
                    id="powersOn"
                    name="powersOn"
                    value={formData.powersOn}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Yes</option>
                    <option>No</option>
                    <option>Sometimes</option>
                    <option>Not Sure</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Repair details */}
            <div>
              <h3 className="border-b border-gray-200 pb-3 text-xl font-bold">
                Repair Details
              </h3>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="issue" className={labelClass}>
                    Main Problem *
                  </label>
                  <select
                    id="issue"
                    name="issue"
                    value={formData.issue}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Screen Damage</option>
                    <option>Battery Problem</option>
                    <option>Charging Problem</option>
                    <option>Power Issue</option>
                    <option>Water Damage</option>
                    <option>Network Problem</option>
                    <option>Software Problem</option>
                    <option>Camera Problem</option>
                    <option>Speaker or Microphone</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="urgency" className={labelClass}>
                    Preferred Priority *
                  </label>
                  <select
                    id="urgency"
                    name="urgency"
                    value={formData.urgency}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Normal</option>
                    <option>Urgent - Please Contact Me</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="description" className={labelClass}>
                    Describe the Problem *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={6}
                    required
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe what happened, when it started, and any symptoms you have noticed..."
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="preferredContact" className={labelClass}>
                    Preferred Contact Method
                  </label>
                  <select
                    id="preferredContact"
                    name="preferredContact"
                    value={formData.preferredContact}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>WhatsApp</option>
                    <option>Phone Call</option>
                    <option>Email</option>
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div className="rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
              <strong className="text-gray-900">Please note:</strong> This
              form submits an enquiry, not a confirmed repair booking.
              Repair availability, cost and turnaround time must be confirmed
              by TEM-TECH.
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700 sm:w-auto"
            >
              Prepare Repair Request on WhatsApp →
            </button>
          </form>
        </div>

        {/* Information panel */}
        <aside className="h-fit rounded-2xl bg-[#111111] p-7 text-white sm:p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-600 text-2xl">
            🛠️
          </div>

          <h2 className="mt-5 text-2xl font-extrabold">
            Before You Submit
          </h2>

          <div className="mt-6 space-y-5 text-sm leading-7 text-gray-300">
            <div>
              <h3 className="font-bold text-white">
                1. Identify your device
              </h3>
              <p>
                Include the correct brand and model so the team understands
                which device needs attention.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white">
                2. Explain the symptoms
              </h3>
              <p>
                Describe the fault clearly. Mention any recent drops, liquid
                exposure or other relevant events.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white">
                3. Protect your information
              </h3>
              <p>
                Do not include your phone password, banking PIN or other
                sensitive account credentials in this form.
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <p className="text-sm leading-6 text-gray-400">
              Need help with something else?
            </p>

            <Link
              href="/contact"
              className="mt-3 inline-flex font-bold text-red-400 hover:text-red-300"
            >
              Contact TEM-TECH →
            </Link>
          </div>
        </aside>
      </section>
    </main>
  )
}

export default page
