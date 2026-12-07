
'use client'

import React, { useState } from 'react'
import Link from 'next/link'

const faqCategories = [
  'All Questions',
  'Products',
  'Orders & Payments',
  'Delivery',
  'Returns & Refunds',
  'Repairs & Support',
]

const faqs = [
  {
    category: 'Products',
    question: 'What products does TEM-TECH Communication sell?',
    answer:
      'TEM-TECH Communication offers phones, accessories and gadgets, phone repair tools, and phone spare parts. Visit our Shop page to explore the available products.',
  },
  {
    category: 'Products',
    question: 'How can I find a particular product?',
    answer:
      'Visit the Shop page and use the search bar to search by product name, brand, category, or other available product information.',
  },
  {
    category: 'Products',
    question: 'How can I confirm that a spare part fits my phone?',
    answer:
      'Check the product details and confirm your exact phone model before purchasing. If you are unsure, contact TEM-TECH with your phone model for assistance before placing your order.',
  },
  {
    category: 'Products',
    question: 'Are all products always available?',
    answer:
      'Product availability may change. Please check the product listing or contact TEM-TECH to confirm availability before relying on a particular item being in stock.',
  },
  {
    category: 'Orders & Payments',
    question: 'How do I place an order?',
    answer:
      'Browse the Shop page, select a product, choose the quantity where applicable, and add it to your cart. Review your cart and continue to checkout to provide the required order details.',
  },
  {
    category: 'Orders & Payments',
    question: 'How can I confirm that my order has been received?',
    answer:
      'Follow the order confirmation shown by the website after you submit your order. If you do not receive a clear confirmation, contact TEM-TECH before submitting the same order again.',
  },
  {
    category: 'Orders & Payments',
    question: 'Which payment methods can I use?',
    answer:
      'Available payment methods will be displayed during checkout once TEM-TECH payment arrangements have been configured. Contact the business if you need to confirm an accepted payment method.',
  },
  {
    category: 'Orders & Payments',
    question: 'Can I cancel or change my order?',
    answer:
      'Please contact TEM-TECH as soon as possible if you need to change or cancel an order. Whether a change or cancellation can be made depends on the order status and the business policy.',
  },
  {
    category: 'Delivery',
    question: 'Does TEM-TECH offer delivery?',
    answer:
      'Please contact TEM-TECH to confirm delivery availability for your location before placing an order. Available delivery arrangements will be communicated to you.',
  },
  {
    category: 'Delivery',
    question: 'How much does delivery cost?',
    answer:
      'Delivery charges depend on the arrangements offered for your order and destination. Confirm the delivery fee with TEM-TECH before completing your purchase.',
  },
  {
    category: 'Delivery',
    question: 'How long will my order take to arrive?',
    answer:
      'Delivery time can depend on your location, product availability, and the agreed delivery arrangement. TEM-TECH should confirm the expected timeframe for your order.',
  },
  {
    category: 'Returns & Refunds',
    question: 'Can I return a product after purchasing it?',
    answer:
      'Return eligibility depends on the product and TEM-TECH return policy. Contact the business before returning an item to confirm whether your purchase qualifies and what steps to follow.',
  },
  {
    category: 'Returns & Refunds',
    question: 'What should I do if my product arrives damaged or faulty?',
    answer:
      'Contact TEM-TECH promptly and explain the issue. Keep the product, packaging, and proof of purchase where possible, and follow the instructions provided by the business.',
  },
  {
    category: 'Returns & Refunds',
    question: 'How long do refunds take?',
    answer:
      'Refund eligibility and processing times depend on the confirmed refund policy and payment method. Contact TEM-TECH for instructions and an expected timeframe.',
  },
  {
    category: 'Repairs & Support',
    question: 'How can I request a phone repair?',
    answer:
      'Visit the Service Request page and provide your contact details, phone brand and model, and a description of the problem. TEM-TECH will need to review your request and contact you about the next steps.',
  },
  {
    category: 'Repairs & Support',
    question: 'Can an engineer come to my location?',
    answer:
      'You can indicate that you would prefer an engineer visit when submitting a service request. TEM-TECH will review your request and discuss whether a visit is possible. Submitting the form does not automatically confirm an appointment.',
  },
]

const page = () => {
  const [activeCategory, setActiveCategory] = useState('All Questions')
  const [searchTerm, setSearchTerm] = useState('')
  const [openFaq, setOpenFaq] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    category: 'Products',
    question: '',
  })

  const [formMessage, setFormMessage] = useState('')

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === 'All Questions' ||
      faq.category === activeCategory

    const searchText = searchTerm.trim().toLowerCase()

    const matchesSearch =
      !searchText ||
      faq.question.toLowerCase().includes(searchText) ||
      faq.answer.toLowerCase().includes(searchText) ||
      faq.category.toLowerCase().includes(searchText)

    return matchesCategory && matchesSearch
  })

  const handleQuestionChange = (event) => {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    setFormMessage(
      'Your question has been prepared, but it has not been sent yet. The FAQ form needs a backend or messaging service before submissions can reach TEM-TECH.'
    )
  }

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-white text-neutral-900">
      {/* Hero */}
      <section className="bg-neutral-950 px-4 py-12 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-red-400 sm:text-sm sm:tracking-[0.2em]">
            Customer Support
          </p>

          <h1 className="text-3xl font-black leading-tight sm:text-5xl">
            Frequently Asked Questions
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-neutral-300 sm:text-base sm:leading-8">
            Have a question about our products, orders, delivery, returns, or
            repair services? Browse the answers below or send us your question.
          </p>

          {/* Search */}
          <div className="mx-auto mt-8 max-w-2xl">
            <label htmlFor="faq-search" className="sr-only">
              Search frequently asked questions
            </label>

            <div className="flex min-w-0 items-center gap-1 rounded-xl bg-white p-1.5 sm:gap-2 sm:p-2">
              <input
                id="faq-search"
                type="search"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value)
                  setOpenFaq(null)
                }}
                placeholder="Search questions..."
                className="min-w-0 flex-1 rounded-lg px-2 py-3 text-sm text-neutral-900 outline-none sm:px-3"
              />

              <button
                type="button"
                onClick={() => setOpenFaq(null)}
                className="shrink-0 rounded-lg bg-red-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-red-700 sm:px-5"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
          {/* Category Filters */}
          <aside className="min-w-0">
            <h2 className="mb-4 text-lg font-bold">
              Browse by Topic
            </h2>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-col">
              {faqCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category)
                    setOpenFaq(null)
                  }}
                  aria-pressed={activeCategory === category}
                  className={`min-w-0 break-words rounded-lg px-3 py-3 text-left text-xs font-semibold leading-5 transition sm:px-4 sm:text-sm ${
                    activeCategory === category
                      ? 'bg-red-600 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-red-50 hover:text-red-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </aside>

          {/* Questions */}
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <h2 className="min-w-0 break-words text-xl font-extrabold sm:text-2xl">
                {activeCategory}
              </h2>

              <span className="shrink-0 text-xs text-neutral-500 sm:text-sm">
                {filteredFaqs.length}{' '}
                {filteredFaqs.length === 1 ? 'question' : 'questions'}
              </span>
            </div>

            {filteredFaqs.length > 0 ? (
              <div className="space-y-3">
                {filteredFaqs.map((faq) => {
                  const faqId = `${faq.category}-${faq.question}`
                  const isOpen = openFaq === faqId
                  const answerId = `answer-${faqs.indexOf(faq)}`

                  return (
                    <article
                      key={faqId}
                      className="min-w-0 overflow-hidden rounded-xl border border-neutral-200"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={answerId}
                        onClick={() => {
                          setOpenFaq(isOpen ? null : faqId)
                        }}
                        className="flex w-full min-w-0 items-start justify-between gap-3 px-4 py-4 text-left transition hover:bg-neutral-50 sm:items-center sm:gap-4 sm:px-5 sm:py-5"
                      >
                        <span className="min-w-0 flex-1 break-words font-bold leading-6 text-neutral-900 sm:leading-7">
                          {faq.question}
                        </span>

                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xl sm:mt-0 ${
                            isOpen
                              ? 'bg-red-600 text-white'
                              : 'bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>

                      {isOpen && (
                        <div
                          id={answerId}
                          className="border-t border-neutral-100 px-4 py-4 sm:px-5 sm:py-5"
                        >
                          <p className="break-words text-sm leading-7 text-neutral-600 sm:text-base sm:leading-8">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-neutral-300 px-4 py-10 text-center sm:px-6 sm:py-12">
                <h3 className="text-lg font-bold">
                  No matching questions found
                </h3>

                <p className="mt-2 text-sm leading-6 text-neutral-600">
                  Try a different search term or select another category.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('')
                    setActiveCategory('All Questions')
                    setOpenFaq(null)
                  }}
                  className="mt-5 rounded-lg px-3 py-2 font-bold text-red-600 hover:text-red-700"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Ask a Question */}
      <section className="bg-neutral-50 px-4 py-12 sm:px-8 sm:py-16 lg:py-20">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0 lg:pt-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600 sm:text-sm sm:tracking-[0.2em]">
              Need more help?
            </p>

            <h2 className="mt-4 break-words text-3xl font-extrabold sm:text-4xl">
              Didn't Find the Answer You Need?
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-neutral-600 sm:text-base sm:leading-8">
              Send us your question about a product, order, delivery,
              return, refund, or repair. Our customer support process can
              be connected to the website backend so your enquiry reaches
              the appropriate team.
            </p>

            <Link
              href="/contact"
              className="mt-7 inline-flex max-w-full flex-wrap items-center gap-2 font-bold text-red-600 hover:text-red-700"
            >
              Visit our Contact Page
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <form
            onSubmit={handleSubmit}
            className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-8"
          >
            <h3 className="text-xl font-extrabold">
              Submit Your Question
            </h3>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Complete the fields below to prepare your enquiry.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="faq-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Full Name
                </label>

                <input
                  id="faq-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={handleQuestionChange}
                  placeholder="Enter your full name"
                  className="w-full min-w-0 rounded-lg border border-neutral-300 px-3 py-3 text-base outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 sm:px-4"
                />
              </div>

              <div>
                <label
                  htmlFor="faq-contact"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email Address or Phone Number
                </label>

                <input
                  id="faq-contact"
                  name="contact"
                  type="text"
                  autoComplete="email"
                  required
                  value={formData.contact}
                  onChange={handleQuestionChange}
                  placeholder="How can we reach you?"
                  className="w-full min-w-0 rounded-lg border border-neutral-300 px-3 py-3 text-base outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 sm:px-4"
                />
              </div>

              <div>
                <label
                  htmlFor="faq-category"
                  className="mb-2 block text-sm font-semibold"
                >
                  Question Category
                </label>

                <select
                  id="faq-category"
                  name="category"
                  value={formData.category}
                  onChange={handleQuestionChange}
                  className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-3 text-base outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 sm:px-4"
                >
                  {faqCategories
                    .filter((category) => category !== 'All Questions')
                    .map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}

                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="faq-question"
                  className="mb-2 block text-sm font-semibold"
                >
                  Your Question
                </label>

                <textarea
                  id="faq-question"
                  name="question"
                  required
                  rows={5}
                  value={formData.question}
                  onChange={handleQuestionChange}
                  placeholder="Type your question here..."
                  className="w-full min-w-0 resize-y rounded-lg border border-neutral-300 px-3 py-3 text-base outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 sm:px-4"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-red-600 px-5 py-4 font-bold text-white transition hover:bg-red-700"
              >
                Submit Question
              </button>

              {formMessage && (
                <p
                  role="status"
                  className="break-words rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-900"
                >
                  {formMessage}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-neutral-950 px-4 py-12 text-center text-white sm:px-8 sm:py-14">
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          Still Need Assistance?
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-neutral-300 sm:text-base">
          Contact TEM-TECH if you need further assistance with a product,
          order, or phone repair request.
        </p>

        <Link
          href="/contact"
          className="mt-7 inline-flex max-w-full items-center justify-center rounded-lg bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700"
        >
          Contact TEM-TECH
        </Link>
      </section>
    </main>
  )
}

export default page
