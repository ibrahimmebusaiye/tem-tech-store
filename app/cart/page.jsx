'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCart } from '../component/CartProvider'

const CartPage = () => {
  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    updateQuantity,
    isLoaded,
    isEngineer, // Added
  } = useCart()
  // 🔥 NEW: State to track if the component has mounted on the client
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const formatPrice = (price) =>
    `₦${Number(price).toLocaleString('en-NG')}`

  // 🔥 NEW: Combined loading check to prevent hydration mismatch
  if (!isMounted || !isLoaded) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center px-5">
        <p className="text-gray-500">
          Loading your shopping cart...
        </p>
      </main>
    )
  }

  const getDisplayPrice = (item) => {
    return isEngineer && item.engineer_price
      ? Number(item.engineer_price)
      : Number(item.price)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <section className="bg-red-700 px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-red-100">
            TEM-TECH Communication
          </p>

          <h1 className="text-3xl font-extrabold sm:text-4xl">
            Your Shopping Cart
          </h1>

          <p className="mt-3 text-sm text-red-100 sm:text-base">
            Review your products before proceeding to checkout.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {cartItems.length === 0 ? (
          /* Empty Cart */
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-700">
              <svg
                viewBox="0 0 24 24"
                width="40"
                height="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M3 3h2l2.4 11.5a2 2 0 0 0 2 1.5h7.8a2 2 0 0 0 2-1.6L21 8H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
            </div>

            <h2 className="mt-6 text-2xl font-bold text-gray-900">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600">
              You haven't added any products yet. Explore our store and find
              the phones, gadgets, and repair accessories you need.
            </p>

            <Link
              href="/shop"
              className="mt-7 inline-flex items-center justify-center rounded-lg bg-red-700 px-7 py-3 font-bold text-white transition hover:bg-red-800"
            >
              Explore Our Store
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            {/* Cart Products */}
            <div className="space-y-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Cart Items
                </h2>

                <span className="text-sm text-gray-500">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              {cartItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {/* Product Image */}
                    <Link
                      href={`/product/${item.slug}`}
                      className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50 sm:h-32 sm:w-32"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain p-2"
                      />
                    </Link>

                    {/* Product Information */}
                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
                          {item.category}
                        </p>

                        <Link
                          href={`/product/${item.slug}`}
                          className="mt-1 inline-block text-lg font-bold text-gray-900 hover:text-red-700"
                        >
                          {item.name}
                        </Link>

                        <p className="mt-2 text-lg font-extrabold text-gray-900">
                          {formatPrice(getDisplayPrice(item))}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        {/* Quantity Controls */}
                        <div className="flex items-center rounded-lg border border-gray-300 bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                Math.max(1, item.quantity - 1)
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="h-10 w-10 text-lg font-bold text-neutral-900 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            −
                          </button>

                          <span className="min-w-10 text-center text-sm font-bold text-neutral-900">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity + 1
                              )
                            }
                            disabled={item.quantity >= 99}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="h-10 w-10 text-lg font-bold text-neutral-900 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-sm font-semibold text-red-700 hover:text-red-900"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between border-t border-gray-100 pt-4 text-sm">
                    <span className="text-gray-500">
                      Item subtotal
                    </span>

                    <span className="font-bold text-gray-900">
                      {formatPrice(getDisplayPrice(item) * item.quantity)}
                    </span>
                  </div>
                </article>
              ))}

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-bold text-red-700 hover:text-red-900"
              >
                <span aria-hidden="true">←</span>
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <aside className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-xl font-extrabold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-600">
                    Total items
                  </span>

                  <span className="font-semibold text-gray-900">
                    {cartCount}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-600">
                    Subtotal
                  </span>

                  <span className="font-semibold text-gray-900">
                    {formatPrice(cartTotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-600">
                    Delivery
                  </span>

                  <span className="text-right text-gray-500">
                    Calculated during checkout
                  </span>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between gap-4">
                    <span className="font-bold text-gray-900">
                      Subtotal
                    </span>

                    <span className="text-xl font-extrabold text-red-700">
                      {formatPrice(cartTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const sessionRaw = sessionStorage.getItem('temtech_session')

                  try {
                    const session = sessionRaw ? JSON.parse(sessionRaw) : null

                    if (session?.accessToken) {
                      window.location.href = '/checkout'
                    } else {
                      window.location.href = '/login?next=%2Fcart'
                    }
                  } catch {
                    window.location.href = '/login?next=%2Fcart'
                  }
                }}
                className="mt-7 flex w-full items-center justify-center rounded-lg bg-red-700 px-5 py-3.5 text-center font-bold text-white transition hover:bg-red-800"
              >
                Proceed to Checkout
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-gray-500">
                Delivery fees and final order details will be confirmed
                during checkout.
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  )
}

export default CartPage