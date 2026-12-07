'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

const emptyForm = {
  sku: '',
  name: '',
  category: '',
  description: '',
  cost_price: '', // 🔥 Added Cost Price
  price: '',
  engineer_price: '',
  stock_quantity: '', // 🔥 Added Stock
}

const DEFAULT_CATEGORIES = [
  'Repair Tools',
  'Spare Parts',
  'Phones',
  'Gadgets & Accessories',
]

const money = (value) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))

export default function ProductsClient() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [showInactive, setShowInactive] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null) // 🔥 State for File Upload
  const [saving, setSaving] = useState(false)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const session = readAdminSession()

      if (!session?.accessToken) {
        throw new Error('Your admin session is missing. Please sign in again.')
      }

      const result = await apiRequest(
        `/products${showInactive ? '?include_inactive=true' : ''}`,
        { token: session.accessToken }
      )

      setProducts(Array.isArray(result) ? result : result?.items || [])
    } catch (requestError) {
      setError(requestError.message || 'Unable to load products.')
    } finally {
      setLoading(false)
    }
  }, [showInactive])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const categories = useMemo(() => {
    const allCategories = [
      ...DEFAULT_CATEGORIES,
      ...products.map((product) => product.category),
    ]

    const uniqueCategories = new Map()

    allCategories.forEach((item) => {
      const name = String(item || '').trim()
      if (name) {
        uniqueCategories.set(name.toLowerCase(), name)
      }
    })

    return [...uniqueCategories.values()]
  }, [products])

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesSearch =
        !term ||
        [product.name, product.sku, product.category]
          .some((value) => String(value || '').toLowerCase().includes(term))

      const matchesCategory =
        category === 'all' || product.category === category

      return matchesSearch && matchesCategory
    })
  }, [products, search, category])

  function openCreateForm() {
    setEditingProduct(null)
    setForm(emptyForm)
    setImageFile(null) // Reset file
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  function openEditForm(product) {
    setEditingProduct(product)
    setForm({
      sku: product.sku || '',
      name: product.name || '',
      category: product.category || '',
      description: product.description || '',
      cost_price: product.cost_price ?? '',
      price: product.price ?? '',
      engineer_price: product.engineer_price ?? '',
      stock_quantity: product.stock_quantity ?? '',
    })
    setImageFile(null) // Reset file
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()

      if (!session?.accessToken) {
        throw new Error('Your admin session has expired. Please sign in again.')
      }

      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim() || null,
        cost_price: form.cost_price === '' ? 0 : parseFloat(form.cost_price),
        price: parseFloat(form.price),
        engineer_price: form.engineer_price === '' ? null : parseFloat(form.engineer_price),
        stock_quantity: form.stock_quantity === '' ? 0 : parseInt(form.stock_quantity, 10),
      }

      let productId = editingProduct?.id

      // 1. Create or Update the Product Data
      if (editingProduct) {
        await apiRequest(`/products/${editingProduct.id}`, {
          method: 'PATCH',
          token: session.accessToken,
          body: JSON.stringify(payload),
        })
      } else {
        const newProduct = await apiRequest('/products', {
          method: 'POST',
          token: session.accessToken,
          body: JSON.stringify(payload),
        })
        productId = newProduct.id // Get the ID of the newly created product
      }

      // 2. Upload the Image if a file was selected
      if (imageFile && productId) {
        const formData = new FormData()
        formData.append('file', imageFile) // Usually the field is 'file' or 'image'
        
        await apiRequest(`/products/${productId}/image`, {
          method: 'POST',
          token: session.accessToken,
          body: formData, // apiRequest handles FormData automatically
        })
      }

      setModalOpen(false)
      setForm(emptyForm)
      setSuccess(editingProduct ? 'Product updated successfully.' : 'Product created successfully.')
      await loadProducts()
    } catch (requestError) {
      setError(requestError.message || 'Unable to save this product.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleProductStatus(product) {
    const action = product.is_active ? 'deactivate' : 'reactivate'

    if (!window.confirm(`Are you sure you want to ${action} "${product.name}"?`)) {
      return
    }

    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()

      await apiRequest(`/products/${product.id}`, {
        method: product.is_active ? 'DELETE' : 'PATCH',
        token: session?.accessToken,
        ...(product.is_active
          ? {}
          : { body: JSON.stringify({ is_active: true }) }),
      })

      setSuccess(`Product ${action}d successfully.`)
      await loadProducts()
    } catch (requestError) {
      setError(requestError.message || `Unable to ${action} product.`)
    }
  }

  const activeCount = products.filter((product) => product.is_active).length
  const inactiveCount = products.length - activeCount

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Catalogue management
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            Products
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Manage product information, categories and customer pricing.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
        >
          + Add product
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ['Total products', products.length],
          ['Active products', activeCount],
          ['Inactive products', inactiveCount],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-neutral-200 bg-white p-5">
            <p className="text-xs font-semibold text-neutral-500">{label}</p>
            <p className="mt-2 text-3xl font-extrabold text-neutral-950">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product name, SKU or category..."
            className="h-11 flex-1 rounded-lg border border-neutral-200 px-4 text-sm outline-none focus:border-red-500"
          />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-11 rounded-lg border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-red-500"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <label className="flex h-11 items-center gap-2 rounded-lg border border-neutral-200 px-3 text-xs font-semibold text-neutral-600">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(event) => setShowInactive(event.target.checked)}
              className="accent-red-600"
            />
            Include inactive
          </label>

          <button
            type="button"
            onClick={loadProducts}
            className="h-11 rounded-lg border border-neutral-200 px-4 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-extrabold text-neutral-900">Product catalogue</h2>
            <p className="mt-1 text-xs text-neutral-500">
              {filteredProducts.length} product(s) displayed
            </p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-lg bg-neutral-100" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-bold text-neutral-700">No products found</p>
            <p className="mt-2 text-xs text-neutral-500">
              Add a product or adjust your search and filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-neutral-50">
                <tr className="text-[10px] font-bold uppercase tracking-wide text-neutral-500">
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">SKU</th>
                  <th className="px-5 py-4">Cost Price</th> {/* 🔥 Added */}
                  <th className="px-5 py-4">Customer Price</th>
                  <th className="px-5 py-4">Engineer Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="text-xs">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} className="h-10 w-10 rounded object-cover border" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded border bg-neutral-100 text-[10px] text-neutral-400">No Img</div>
                        )}
                        <div>
                          <p className="font-bold text-neutral-900">{product.name}</p>
                          <p className="max-w-[150px] truncate text-neutral-400">{product.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-medium text-neutral-600">{product.sku}</td>
                    <td className="px-5 py-4 text-neutral-600">{money(product.cost_price)}</td> {/* 🔥 Added */}
                    <td className="px-5 py-4 font-bold text-neutral-900">{money(product.price)}</td>
                    <td className="px-5 py-4 text-neutral-600">
                      {product.engineer_price == null ? '—' : money(product.engineer_price)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${product.stock_quantity > 0 ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>
                        {product.stock_quantity || 0}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${product.is_active ? 'bg-green-50 text-green-700' : 'bg-neutral-100 text-neutral-500'}`}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          className="rounded-md border border-neutral-200 px-3 py-2 font-bold text-neutral-700 hover:border-red-200 hover:text-red-600"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleProductStatus(product)}
                          className="rounded-md border border-neutral-200 px-3 py-2 font-bold text-neutral-600 hover:border-red-200 hover:text-red-600"
                        >
                          {product.is_active ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-extrabold text-neutral-950">
                  {editingProduct ? 'Edit product' : 'Add new product'}
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Enter the product details below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-3 py-2 text-neutral-500 hover:bg-neutral-100"
                aria-label="Close form"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">Product name *</label>
                  <input name="name" required value={form.name} onChange={updateField} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">SKU *</label>
                  <input name="sku" required value={form.sku} onChange={updateField} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">Category *</label>
                  <input name="category" list="product-category-options" required value={form.category} onChange={updateField} placeholder="Select or type a new category" className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                  <datalist id="product-category-options">
                    {categories.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">Stock Quantity *</label>
                  <input name="stock_quantity" type="number" min="0" required value={form.stock_quantity} onChange={updateField} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">Cost Price (₦) *</label> {/* 🔥 Added */}
                  <input name="cost_price" type="number" min="0" step="0.01" required value={form.cost_price} onChange={updateField} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                  <p className="mt-1 text-[11px] text-neutral-500">How much you bought it for (for reports).</p>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">Customer price (₦) *</label>
                  <input name="price" type="number" min="0.01" step="0.01" required value={form.price} onChange={updateField} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">Engineer price (₦)</label>
                  <input name="engineer_price" type="number" min="0.01" step="0.01" value={form.engineer_price} onChange={updateField} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold text-neutral-700">Product Image</label> {/* 🔥 Changed to file upload */}
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => setImageFile(e.target.files[0])}
                    className="block w-full text-sm text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-red-700 hover:file:bg-red-100" 
                  />
                  <p className="mt-1 text-[11px] text-neutral-500">
                    {editingProduct ? 'Upload a new image to replace the current one.' : 'Select an image file for this product.'}
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-neutral-700">Description</label>
                <textarea name="description" rows="3" value={form.description} onChange={updateField} className="w-full rounded-lg border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-red-500" />
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-neutral-100 pt-5 sm:flex-row">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-neutral-200 px-5 py-3 text-xs font-bold text-neutral-600 hover:bg-neutral-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-red-600 px-6 py-3 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60">
                  {saving ? 'Saving...' : editingProduct ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}