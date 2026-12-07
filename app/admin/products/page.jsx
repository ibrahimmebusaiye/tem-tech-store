'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    engineer_price: '',
    category: '',
    stock_quantity: '',
    image_url: ''
  })

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('No session found')

      // Assuming standard products endpoint
      const result = await apiRequest('/products', { token: session.accessToken })
      setProducts(Array.isArray(result) ? result : result?.items || [])
    } catch (err) {
      setError(err.message || 'Failed to load products.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleCreateProduct(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()
      if (!session?.accessToken) throw new Error('Session expired')

      await apiRequest('/products', {
        method: 'POST',
        token: session.accessToken,
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          engineer_price: formData.engineer_price ? parseFloat(formData.engineer_price) : null,
          stock_quantity: parseInt(formData.stock_quantity, 10)
        }),
      })

      setSuccess('Product created successfully!')
      setIsModalOpen(false)
      // Reset form
      setFormData({ name: '', description: '', price: '', engineer_price: '', category: '', stock_quantity: '', image_url: '' })
      await loadProducts() // refresh list
    } catch (err) {
      setError(err.message || 'Failed to create product.')
    } finally {
      setSaving(false)
    }
  }

  const formatPrice = (price) => `₦${Number(price || 0).toLocaleString('en-NG')}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
            Catalogue
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-[28px]">
            Products Management
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Add, edit, and manage your store's inventory.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
        >
          + Add New Product
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">{success}</div>}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm font-bold text-neutral-500">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="p-16 text-center">
            <h3 className="text-lg font-bold text-neutral-900">No products found</h3>
            <p className="mt-1 text-sm text-neutral-500">Add your first product to start selling.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[800px]">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Regular Price</th>
                  <th className="px-6 py-4">Engineer Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <p className="font-bold text-neutral-900">{product.name}</p>
                      <p className="text-xs text-neutral-500 line-clamp-1">{product.description}</p>
                    </td>
                    <td className="px-6 py-4 text-neutral-600">{product.category}</td>
                    <td className="px-6 py-4 font-bold text-neutral-900">{formatPrice(product.price)}</td>
                    <td className="px-6 py-4 font-semibold text-green-700">
                      {product.engineer_price ? formatPrice(product.engineer_price) : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded px-2 py-1 text-[10px] font-bold ${product.stock_quantity > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {product.stock_quantity} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-xs font-bold text-red-600 hover:underline">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 bg-neutral-50 shrink-0">
              <h2 className="text-lg font-extrabold text-neutral-900">Add New Product</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 hover:text-red-600">✕</button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form id="productForm" onSubmit={handleCreateProduct} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Product Name</label>
                  <input name="name" required value={formData.name} onChange={handleChange} placeholder="e.g. iPhone 13 Pro Max" className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-700">Category</label>
                    <input name="category" required value={formData.category} onChange={handleChange} placeholder="e.g. Phones" className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-700">Stock Quantity</label>
                    <input name="stock_quantity" type="number" min="0" required value={formData.stock_quantity} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-700">Regular Price (₦)</label>
                    <input name="price" type="number" min="0" step="0.01" required value={formData.price} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-700">Engineer Price (₦)</label>
                    <input name="engineer_price" type="number" min="0" step="0.01" value={formData.engineer_price} onChange={handleChange} className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Image URL (Optional)</label>
                  <input name="image_url" type="url" value={formData.image_url} onChange={handleChange} placeholder="https://..." className="h-11 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-red-500" />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Description</label>
                  <textarea name="description" rows={3} value={formData.description} onChange={handleChange} className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-red-500"></textarea>
                </div>
              </form>
            </div>

            <div className="border-t border-neutral-100 px-6 py-4 bg-neutral-50 flex justify-end gap-3 shrink-0">
              <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-50">Cancel</button>
              <button type="submit" form="productForm" disabled={saving} className="rounded-lg bg-red-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}