'use client'

import React, { Suspense, useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCart } from '../../component/CartProvider'
import { apiRequest } from '../../../lib/admin-api'

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(price)
}

function ProductDetailsContent() {
  const params = useParams()
  const productId = params.slug // The folder is [slug], but it will contain the product ID
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isEngineer, setIsEngineer] = useState(false)
  
  const [quantity, setQuantity] = useState(1)
  const [cartMessage, setCartMessage] = useState('')

  useEffect(() => {
    async function loadProduct() {
      try {
        const sessionRaw = sessionStorage.getItem('temtech_session')
        let engineerStatus = false
        let token = null

        if (sessionRaw) {
          const session = JSON.parse(sessionRaw)
          token = session.accessToken
          if (session.roles && session.roles.includes('engineer')) {
            engineerStatus = true
          }
        }
        setIsEngineer(engineerStatus)

        // Fetch the specific product from the backend using the ID
        const result = await apiRequest(`/products/${productId}`, { token })
        setProduct(result)
      } catch (err) {
        console.error("Failed to load product:", err)
        setProduct(null)
      } finally {
        setLoading(false)
      }
    }
    
    if (productId) {
      loadProduct()
    }
  }, [productId])

  const handleAddToCart = () => {
    if (!product || product.stock_quantity <= 0) return
    addToCart(product, quantity)
    setCartMessage(`${quantity} ${quantity === 1 ? 'item' : 'items'} of ${product.name} added to your cart.`)
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-white text-neutral-900 flex items-center justify-center">
        <p className="text-sm font-bold text-neutral-500 animate-pulse">Loading product details...</p>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-5">
        <div className="max-w-lg text-center">
          <h1 className="text-3xl font-extrabold text-neutral-950">Product Not Found</h1>
          <p className="mt-4 leading-7 text-neutral-600">
            We couldn't find that product. It may have been removed or is no longer available.
          </p>
          <Link href="/shop" className="mt-7 inline-flex rounded-lg bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700">
            Back to Shop
          </Link>
        </div>
      </main>
    )
  }

  const inStock = product.stock_quantity > 0
  const displayPrice = (isEngineer && product.engineer_price) ? product.engineer_price : product.price

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      {/* Breadcrumb */}
      <div className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/" className="text-neutral-500 hover:text-red-600">Home</Link>
            <span className="text-neutral-400">/</span>
            <Link href="/shop" className="text-neutral-500 hover:text-red-600">Shop</Link>
            <span className="text-neutral-400">/</span>
            <span className="font-semibold text-neutral-900">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Details */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          
          {/* Product Image */}
          <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-neutral-200 bg-white p-6 sm:min-h-[480px] sm:p-10 relative">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="max-h-[420px] w-full object-contain" />
            ) : (
              <div className="text-8xl text-neutral-200">📱</div>
            )}
            
            {!inStock && (
              <div className="absolute top-4 left-4 rounded-md bg-red-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                Out of Stock
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <Link href={`/shop`} className="w-fit rounded-full bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-700">
              {product.category}
            </Link>

            <p className="mt-5 text-sm font-semibold text-neutral-500">
              SKU: {product.sku}
            </p>

            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-neutral-950 sm:text-4xl">
              {product.name}
            </h1>

            {/* Price Block */}
            <div className="mt-5 flex items-end gap-3">
              <p className="text-3xl font-black text-red-600">
                {formatPrice(displayPrice)}
              </p>
              {isEngineer && product.engineer_price && (
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-neutral-400 line-through">{formatPrice(product.price)}</span>
                  <span className="rounded bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-green-700">Engineer Price</span>
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-neutral-200 pt-6">
              <h2 className="text-lg font-bold">Product Description</h2>
              <p className="mt-3 leading-8 text-neutral-600">
                {product.description || 'No description available for this product.'}
              </p>
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-bold">Product Information</h2>
              <ul className="mt-3 space-y-3">
                {[
                  'Genuine TEM-TECH quality guarantee',
                  'Fast and secure delivery available',
                  `Currently ${product.stock_quantity} units in stock`,
                  'Contact support for compatibility questions'
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-6 text-neutral-600">
                    <span aria-hidden="true" className="mt-1 font-bold text-red-600">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Quantity & Actions */}
            {inStock ? (
              <div className="mt-8">
                <label htmlFor="quantity" className="mb-3 block text-sm font-bold">Quantity</label>
                <div className="flex w-fit items-center overflow-hidden rounded-lg border border-neutral-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    disabled={quantity <= 1}
                    className="h-12 w-12 text-xl transition hover:bg-neutral-100 disabled:opacity-40"
                  >−</button>
                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    max={product.stock_quantity}
                    value={quantity}
                    onChange={(event) => {
                      const value = Number(event.target.value)
                      if (value >= 1 && value <= product.stock_quantity) {
                        setQuantity(value)
                      }
                    }}
                    className="h-12 w-16 border-x border-neutral-300 text-center font-bold outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.min(product.stock_quantity, current + 1))}
                    disabled={quantity >= product.stock_quantity}
                    className="h-12 w-12 text-xl transition hover:bg-neutral-100 disabled:opacity-40"
                  >+</button>
                </div>
              </div>
            ) : (
              <div className="mt-8 rounded-lg bg-red-50 border border-red-200 p-4 text-sm font-bold text-red-700">
                This product is currently out of stock. Please check back later or contact support.
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 rounded-lg bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700 disabled:bg-neutral-200 disabled:text-neutral-500"
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <Link
                href="/contact"
                className="flex flex-1 items-center justify-center rounded-lg border border-neutral-300 px-6 py-4 text-center font-bold transition hover:border-red-600 hover:text-red-600"
              >
                Ask About This Product
              </Link>
            </div>

            {cartMessage && (
              <div role="status" className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800">
                <p>{cartMessage}</p>
                <Link href="/cart" className="mt-2 inline-block font-bold underline underline-offset-4">View Cart</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Back to Shop */}
      <section className="border-t border-neutral-200 bg-neutral-50 px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold">Looking for something else?</h2>
            <p className="mt-2 text-sm text-neutral-600">Explore more products in the TEM-TECH catalogue.</p>
          </div>
          <Link href="/shop" className="inline-flex w-fit rounded-lg bg-neutral-950 px-6 py-3 font-bold text-white transition hover:bg-red-700">
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  )
}

export default function ProductPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold text-neutral-500">Loading...</div>}>
      <ProductDetailsContent />
    </Suspense>
  )
}