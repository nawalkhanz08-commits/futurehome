import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, ShoppingBag, DollarSign, Package } from 'lucide-react'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import {
  useAdminProducts,
  useCreateAdminProduct,
  useUpdateAdminProduct,
  useDeleteAdminProduct,
} from '@/features/admin/hooks/useAdminProducts'
import { useAdminBrands } from '@/features/admin/hooks/useAdminBrands'
import { useAdminCategories } from '@/features/admin/hooks/useAdminCategories'
import type { AdminProduct } from '@/features/admin/services/adminService'

const statusBadge = (isAvailable: boolean) => (
  <span
    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
    style={
      isAvailable
        ? { background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }
        : { background: 'rgba(107,114,128,0.1)', color: '#9ca3af', border: '1px solid rgba(107,114,128,0.2)' }
    }
  >
    {isAvailable ? 'Available' : 'Unavailable'}
  </span>
)

const stockBadge = (qty: number | null, threshold: number | null) => {
  if (qty === null) return <span className="text-gray-500 text-xs">—</span>
  const isLow = threshold !== null && qty <= threshold
  return (
    <span
      className="text-sm font-semibold"
      style={{ color: isLow ? '#f59e0b' : '#34d399' }}
    >
      {qty}
    </span>
  )
}

const productColumns: Column<AdminProduct>[] = [
  {
    key: 'title',
    header: 'Product',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-3 max-w-xs">
        {row.image_url ? (
          <img
            src={row.image_url}
            alt={row.title}
            className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
          />
        ) : (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(139,92,246,0.1)', color: '#a78bfa' }}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{row.title}</p>
          <p className="text-xs text-gray-500 truncate">{row.brand}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'price',
    header: 'Price',
    sortable: true,
    render: (row) => (
      <span className="text-sm text-white font-medium">Rs {row.price.toLocaleString()}</span>
    ),
  },
  {
    key: 'stock_quantity',
    header: 'Stock',
    sortable: true,
    render: (row) => stockBadge(row.stock_quantity, row.low_stock_threshold),
  },
  {
    key: 'category',
    header: 'Category',
    render: (row) => (
      <span className="text-gray-400 text-xs">{row.category || '—'}</span>
    ),
  },
  {
    key: 'is_available',
    header: 'Status',
    render: (row) => statusBadge(row.is_available),
  },
]

interface FormState {
  title: string
  description: string
  price: number
  cost_price: number
  brand: string
  brand_id: string
  category: string
  category_id: string
  sku: string
  stock_quantity: number
  low_stock_threshold: number
  image_url: string
  is_available: boolean
}

const defaultForm: FormState = {
  title: '',
  description: '',
  price: 0,
  cost_price: 0,
  brand: '',
  brand_id: '',
  category: '',
  category_id: '',
  sku: '',
  stock_quantity: 0,
  low_stock_threshold: 10,
  image_url: '',
  is_available: true,
}

export default function AdminProductsPage() {
  const { data: products = [], isLoading } = useAdminProducts()
  const { data: brands = [] } = useAdminBrands()
  const { data: categories = [] } = useAdminCategories()
  const createProduct = useCreateAdminProduct()
  const updateProduct = useUpdateAdminProduct()
  const deleteProduct = useDeleteAdminProduct()

  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<AdminProduct | null>(null)
  const [form, setForm] = useState<FormState>(defaultForm)
  const [confirmDelete, setConfirmDelete] = useState<AdminProduct | null>(null)

  const openCreate = () => {
    setEditTarget(null)
    setForm(defaultForm)
    setModalOpen(true)
  }

  const openEdit = (p: AdminProduct) => {
    setEditTarget(p)
    setForm({
      title: p.title,
      description: p.description,
      price: p.price,
      cost_price: p.cost_price ?? 0,
      brand: p.brand,
      brand_id: p.brand_id ?? '',
      category: p.category,
      category_id: p.category_id ?? '',
      sku: p.sku ?? '',
      stock_quantity: p.stock_quantity ?? 0,
      low_stock_threshold: p.low_stock_threshold ?? 10,
      image_url: p.image_url ?? '',
      is_available: p.is_available,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const selectedBrand = brands.find((b) => b.id === form.brand_id)
    const selectedCat = categories.find((c) => c.id === form.category_id)

    const payload = {
      title: form.title,
      description: form.description,
      price: form.price,
      cost_price: form.cost_price || null,
      brand: selectedBrand?.name || form.brand,
      brand_id: form.brand_id || null,
      category: selectedCat?.name || form.category,
      category_id: form.category_id || null,
      sku: form.sku || null,
      stock_quantity: form.stock_quantity,
      low_stock_threshold: form.low_stock_threshold,
      image_url: form.image_url || null,
      is_available: form.is_available,
    }

    if (editTarget) {
      await updateProduct.mutateAsync({ id: editTarget.id, input: payload })
    } else {
      await createProduct.mutateAsync(payload)
    }
    setModalOpen(false)
  }

  const isPending = createProduct.isPending || updateProduct.isPending

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">{products.length} products in catalogue</p>
        </div>
        <button
          id="create-product-btn"
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:scale-[1.02] transition-all"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
        >
          <Plus className="w-4 h-4" /> New Product
        </button>
      </div>

      <DataTable
        data={products}
        columns={productColumns}
        rowKey={(r) => r.id}
        searchKey="title"
        searchPlaceholder="Search products…"
        isLoading={isLoading}
        emptyMessage="No products yet."
        actions={(row) => (
          <div className="flex items-center gap-1 justify-end">
            <button
              onClick={() => openEdit(row)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-violet-400 hover:bg-violet-400/10 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setConfirmDelete(row)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      />

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
            onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 16 }}
              className="w-full max-w-xl rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
              style={{
                background: '#111124',
                border: '1px solid rgba(139,92,246,0.2)',
                boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
              }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">
                  {editTarget ? 'Edit Product' : 'New Product'}
                </h2>
                <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title */}
                <FormRow label="Title *">
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Product name"
                    className={inputCls}
                    style={inputStyle}
                  />
                </FormRow>

                {/* Description */}
                <FormRow label="Description">
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className={`${inputCls} resize-none`}
                    style={inputStyle}
                  />
                </FormRow>

                {/* Price & Cost */}
                <div className="grid grid-cols-2 gap-3">
                  <FormRow label={<><DollarSign className="w-3 h-3 inline mr-1 text-violet-400" />Price (Rs) *</>}>
                    <input
                      required
                      type="number"
                      min={0}
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                      className={inputCls}
                      style={inputStyle}
                    />
                  </FormRow>
                  <FormRow label="Cost Price (Rs)">
                    <input
                      type="number"
                      min={0}
                      value={form.cost_price}
                      onChange={(e) => setForm({ ...form, cost_price: parseFloat(e.target.value) || 0 })}
                      className={inputCls}
                      style={inputStyle}
                    />
                  </FormRow>
                </div>

                {/* Brand & Category */}
                <div className="grid grid-cols-2 gap-3">
                  <FormRow label="Brand">
                    <select
                      value={form.brand_id}
                      onChange={(e) => setForm({ ...form, brand_id: e.target.value, brand: e.target.options[e.target.selectedIndex].text })}
                      className={inputCls}
                      style={inputStyle}
                    >
                      <option value="">Select brand…</option>
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </FormRow>
                  <FormRow label="Category">
                    <select
                      value={form.category_id}
                      onChange={(e) => setForm({ ...form, category_id: e.target.value, category: e.target.options[e.target.selectedIndex].text })}
                      className={inputCls}
                      style={inputStyle}
                    >
                      <option value="">Select category…</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </FormRow>
                </div>

                {/* SKU & Stock */}
                <div className="grid grid-cols-2 gap-3">
                  <FormRow label="SKU">
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(e) => setForm({ ...form, sku: e.target.value })}
                      placeholder="e.g. SOL-001"
                      className={inputCls}
                      style={inputStyle}
                    />
                  </FormRow>
                  <FormRow label={<><Package className="w-3 h-3 inline mr-1 text-amber-400" />Stock Qty</>}>
                    <input
                      type="number"
                      min={0}
                      value={form.stock_quantity}
                      onChange={(e) => setForm({ ...form, stock_quantity: parseInt(e.target.value) || 0 })}
                      className={inputCls}
                      style={inputStyle}
                    />
                  </FormRow>
                </div>

                {/* Low Stock Threshold */}
                <FormRow label="Low Stock Alert Threshold">
                  <input
                    type="number"
                    min={0}
                    value={form.low_stock_threshold}
                    onChange={(e) => setForm({ ...form, low_stock_threshold: parseInt(e.target.value) || 0 })}
                    className={inputCls}
                    style={inputStyle}
                  />
                </FormRow>

                {/* Image URL */}
                <FormRow label="Image URL">
                  <input
                    type="url"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="https://…"
                    className={inputCls}
                    style={inputStyle}
                  />
                </FormRow>

                {/* Available toggle */}
                <label className="flex items-center gap-3 cursor-pointer">
                  <div
                    onClick={() => setForm({ ...form, is_available: !form.is_available })}
                    className="relative w-9 h-5 rounded-full transition-colors"
                    style={{ background: form.is_available ? 'linear-gradient(135deg, #8b5cf6, #6366f1)' : 'rgba(255,255,255,0.1)' }}
                  >
                    <div
                      className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                      style={{ left: form.is_available ? '18px' : '2px' }}
                    />
                  </div>
                  <span className="text-sm text-gray-300">Available for Sale</span>
                </label>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-gray-400"
                    style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
                  >
                    {isPending ? 'Saving…' : editTarget ? 'Save Changes' : 'Create'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="w-full max-w-sm rounded-2xl p-6 space-y-4"
              style={{ background: '#111124', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <p className="text-sm font-bold text-white">Delete Product</p>
              <p className="text-sm text-gray-400">
                Delete <strong className="text-white">{confirmDelete.title}</strong>? This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold text-gray-400"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => { await deleteProduct.mutateAsync(confirmDelete.id); setConfirmDelete(null) }}
                  disabled={deleteProduct.isPending}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Mini helpers
const inputCls = 'w-full px-3 py-2 rounded-xl text-sm outline-none transition-all'
const inputStyle = {
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.08)',
  color: 'white',
}

function FormRow({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
