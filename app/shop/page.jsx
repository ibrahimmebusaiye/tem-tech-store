'use client'

import React, { Suspense, useMemo, useState, useEffect } from 'react'
import { useCart } from '../component/CartProvider'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { apiRequest } from '../../lib/admin-api'

// The exact categories from your design
const categories = [
  'All Products',
  'Phone Spare Parts',
  'Phones',
  'Accessories',
  'Phone Repair Tools',
]

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(price)
}

function ShopContent() {
  const { addToCart } = useCart()
  
  // Backend Data State
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEngineer, setIsEngineer] = useState(false)

  // UI State
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All Products')
  const [cartMessage, setCartMessage] = useState('')

  const searchParams = useSearchParams()
  const categoryFromUrl = searchParams.get('category')

  // 1. Fetch Products from Backend
  useEffect(() => {
    async function loadProducts() {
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

        // Hit the correct endpoint based on role
        const endpoint = engineerStatus ? '/products' : '/products/public'
        const result = await apiRequest(endpoint, { token })
        
        const loadedProducts = (Array.isArray(result) ? result : result?.items || [])
          .filter(p => p.is_active !== false)

        setProducts(loadedProducts)
      } catch (err) {
        setError('Failed to load products. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }
    loadProducts()
  }, [])

  // 2. Handle URL Category Change
  useEffect(() => {
    const validCategory = categories.includes(categoryFromUrl)
      ? categoryFromUrl
      : 'All Products'
    setActiveCategory(validCategory)
  }, [categoryFromUrl])

  // 3. Smart Filter Logic (So Accessories works perfectly)
  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return products.filter((product) => {
      const pCat = (product.category || '').toLowerCase()
      const aCat = activeCategory.toLowerCase()
      
      let matchesCategory = false
      if (activeCategory === 'All Products') {
        matchesCategory = true
      } else if (aCat === 'accessories') {
        matchesCategory = pCat.includes('accessor') || pCat.includes('gadget')
      } else if (aCat === 'phone spare parts') {
        matchesCategory = pCat.includes('spare') || pCat.includes('part')
      } else if (aCat === 'phone repair tools') {
        matchesCategory = pCat.includes('repair') || pCat.includes('tool')
      } else {
        matchesCategory = pCat.includes(aCat)
      }

      const searchableText = [
        product.name,
        product.category,
        product.description,
      ].join(' ').toLowerCase()

      const matchesSearch = search === '' || searchableText.includes(search)

      return matchesCategory && matchesSearch
    })
  }, [products, searchTerm, activeCategory])

  const handleAddToCart = (product) => {
    if (product.stock_quantity <= 0) return;
    addToCart(product, 1)
    setCartMessage(`${product.name} added to your cart.`)
    setTimeout(() => setCartMessage(''), 3000)
  }

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      {/* Shop Hero */}
      <section className="bg-black px-5 py-16 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-600">
            TEM-TECH Communication
          </p>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">
            Shop Our Products
          </h1>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-neutral-300">
            Explore phones, phone spare parts, repair tools, accessories,
            and gadgets for your everyday technology needs.
          </p>
        </div>
      </section>

      {/* Search and Categories */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <label htmlFor="product-search" className="mb-3 block text-sm font-bold">
            Search products
          </label>
          <div className="flex rounded-xl border border-neutral-300 bg-white p-2 focus-within:border-red-600 focus-within:ring-2 focus-within:ring-red-100">
            <input
              id="product-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name, category, brand..."
              className="min-w-0 flex-1 px-3 py-2 outline-none text-neutral-900"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="rounded-lg px-3 text-sm font-semibold text-neutral-600 hover:text-red-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-neutral-500">
            Browse Categories
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-3">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full px-5 py-3 text-sm font-bold transition ${
                  activeCategory === category
                    ? 'bg-red-600 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700 hover:border-red-600 hover:text-red-600'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Results */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold">{activeCategory}</h2>
          <p className="text-sm text-neutral-500">
            {loading ? 'Loading...' : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'} found`}
          </p>
        </div>

        {error && (
          <div className="mb-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
           <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
             {[1,2,3,4].map(i => (
               <div key={i} className="animate-pulse rounded-2xl bg-neutral-100 h-96" />
             ))}
           </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <Link href={`/product/${product.id}`} className="block relative">
                  <div className="flex h-60 items-center justify-center bg-white p-5">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="text-5xl text-neutral-200">📱</div>
                    )}
                  </div>
                  
                  {/* Out of stock badge */}
                  {product.stock_quantity <= 0 && (
                    <span className="absolute left-3 top-3 rounded-md bg-red-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      Out of Stock
                    </span>
                  )}

                  <div className="px-5 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {product.category}
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-neutral-950 line-clamp-2">
                      {product.name}
                    </h3>
                    
                    {/* 🔥 NEW PRICE DISPLAY LOGIC */}
                    <div className="mt-3 flex flex-col gap-1">
                      <p className="text-xl font-extrabold text-red-600">
                        {formatPrice(product.price)}
                      </p>
                      
                      {isEngineer && product.engineer_price && (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="rounded bg-green-100 px-2 py-0.5 text-[10px] font-bold lowercase tracking-wide text-green-700">
                            Engineer Price
                          </span>
                          <p className="text-sm font-extrabold text-green-600">
                            {formatPrice(product.engineer_price)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>

                <div className="mt-auto space-y-3 p-5">
                  <Link
                    href={`/product/${product.id}`}
                    className="flex w-full items-center justify-center rounded-lg border border-neutral-300 px-4 py-3 text-sm font-bold transition hover:border-red-600 hover:text-red-600"
                  >
                    View Product
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock_quantity <= 0}
                    className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:bg-neutral-200 disabled:text-neutral-500"
                  >
                    {product.stock_quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-neutral-300 px-6 py-16 text-center">
            <h3 className="text-xl font-bold">No products found</h3>
            <p className="mt-3 text-neutral-600">
              Try another search term or select a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                setActiveCategory('All Products')
              }}
              className="mt-6 rounded-lg bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700"
            >
              View All Products
            </button>
          </div>
        )}

        {cartMessage && (
          <div role="status" className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 font-bold flex justify-between items-center">
            <span>{cartMessage}</span>
            <Link href="/cart" className="text-red-600 underline">Go to Cart</Link>
          </div>
        )}
      </section>
    </main>
  )
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white text-neutral-900">
          <section className="bg-black px-5 py-16 text-center text-white sm:px-8 sm:py-20">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-600">TEM-TECH Communication</p>
            <h1 className="mt-4 text-4xl font-black sm:text-5xl">Shop Our Products</h1>
            <p className="mt-5 text-neutral-300">Loading products...</p>
          </section>
        </main>
      }
    >
      <ShopContent />
    </Suspense>
  )
}