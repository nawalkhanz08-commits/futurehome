import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Tag, Globe, Image } from 'lucide-react'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import {
  useAdminBrands,
  useCreateBrand,
  useUpdateBrand,
  useDeleteBrand,
} from '@/features/admin/hooks/useAdminBrands'
import type { Brand } from '@/features/admin/services/adminService'
import { slugify } from '@/features/admin/services/adminService'

const columns: Column<Brand>[] = [
  {
    key: 'name',
    header: 'Brand',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-3">
        {row.logo_url ? (
          <img
            src={row.logo_url}
            alt={row.name}
            className="w-7 h-7 rounded-lg object-cover"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          />
        ) : (
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ background: 'rgba(139,92,246,0.15)', color: '#a78bfa' }}
          >
            {row.name[0]?.toUpperCase()}
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-white">{row.name}</p>
          <p className="text-xs text-gray-500">/{row.slug}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'description',
    header: 'Description',
    render: (row) => (
      <span className="text-gray-400 text-sm line-clamp-1">{row.description || '—'}</span>
    ),
  },
  {
    key: 'is_active',
    header: 'Status',
    render: (row) => (
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
        style={
          row.is_active
            ? { background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }
            : { background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }
        }
      >
        {row.is_active ? 'Active' : 'Inactive'}
      </span>
    ),
  },
  {
    key: 'created_at',
    header: 'Created',
    sortable: true,
    render: (row) => (
      <span className="text-gray-500 text-xs">
        {new Date(row.created_at).toLocaleDateString()}
      </span>
    ),
  },
]

interface FormData {
  name: string
  description: string
  logo_url: string
  website_url: string
  is_active: boolean
}

const defaultForm: FormData = {
  name: '',
  description: '',
  logo_url: '',
  website_url: '',
  is_active: true,
}

export default function AdminBrandsPage() {
  const { data: brands = [], isLoading } = useAdminBrands()
  const createBrand = useCreateBrand()
  const updateBrand = useUpdateBrand()
  const deleteBrand = useDeleteBrand()

  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Brand | null>(null)
  const [form, setForm] = useState<FormData>(defaultForm)
  const [confirmDelete, setConfirmDelete] = useState<Brand | null>(null)

  const openCreate = () => {
    setEditTarget(null)
    setForm(defaultForm)
    setModalOpen(true)
  }

  const openEdit = (brand: Brand) => {
    setEditTarget(brand)
    setForm({
      name: brand.name,
      description: brand.description ?? '',
      logo_url: brand.logo_url ?? '',
      website_url: brand.website_url ?? '',
      is_active: brand.is_active,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      slug: slugify(form.name),
      description: form.description || null,
      logo_url: form.logo_url || null,
      website_url: form.website_url || null,
      is_active: form.is_active,
    }
    if (editTarget) {
      await updateBrand.mutateAsync({ id: editTarget.id, input: payload })
    } else {
      await createBrand.mutateAsync(payload)
    }
    setModalOpen(false)
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    await deleteBrand.mutateAsync(confirmDelete.id)
    setConfirmDelete(null)
  }

  const isPending = createBrand.isPending || updateBrand.isPending

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Brands</h1>
          <p className="text-sm text-gray-500 mt-0.5">{brands.length} brands registered</p>
        </div>
        <button
          id="create-brand-btn"
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02]"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
        >
          <Plus className="w-4 h-4" /> New Brand
        </button>
      </div>

      {/* Table */}
      <DataTable
        data={brands}
        columns={columns}
        rowKey={(r) => r.id}
        searchKey="name"
        searchPlaceholder="Search brands…"
        isLoading={isLoading}
        emptyMessage="No brands yet. Create your first brand."
        actions={(row) => (
          <div className="flex items-center gap-1 justify-end">
            <button
              onClick={() => openEdit(row)}
              className="p-1.5 rounded-lg transition-colors text-gray-400 hover:text-violet-400 hover:bg-violet-400/10"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setConfirmDelete(row)}
              className="p-1.5 rounded-lg transition-colors text-gray-400 hover:text-red-400 hover:bg-red-400/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      />

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
            onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 16 }}
              className="w-full max-w-md rounded-2xl p-6 space-y-5"
              style={{
                background: '#111124',
                border: '1px solid rgba(139,92,246,0.2)',
                boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
              }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">
                  {editTarget ? 'Edit Brand' : 'New Brand'}
                </h2>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-gray-500 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">
                    <Tag className="w-3 h-3 inline mr-1" />Brand Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Longi Solar"
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'white',
                    }}
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Brief description…"
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none transition-all resize-none"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'white',
                    }}
                  />
                </div>

                {/* Logo URL */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">
                    <Image className="w-3 h-3 inline mr-1" />Logo URL
                  </label>
                  <input
                    type="url"
                    value={form.logo_url}
                    onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                    placeholder="https://…"
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'white',
                    }}
                  />
                </div>

                {/* Website */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">
                    <Globe className="w-3 h-3 inline mr-1" />Website
                  </label>
                  <input
                    type="url"
                    value={form.website_url}
                    onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                    placeholder="https://…"
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'white',
                    }}
                  />
                </div>

                {/* Active Toggle */}
                <label className="flex items-center gap-3 cursor-pointer">
                  <div
                    onClick={() => setForm({ ...form, is_active: !form.is_active })}
                    className="relative w-9 h-5 rounded-full transition-colors"
                    style={{
                      background: form.is_active
                        ? 'linear-gradient(135deg, #8b5cf6, #6366f1)'
                        : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <div
                      className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                      style={{ left: form.is_active ? '18px' : '2px' }}
                    />
                  </div>
                  <span className="text-sm text-gray-300">Active</span>
                </label>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-gray-400 transition-colors hover:text-white"
                    style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
                  >
                    {isPending ? 'Saving…' : editTarget ? 'Save Changes' : 'Create Brand'}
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
              exit={{ scale: 0.95 }}
              className="w-full max-w-sm rounded-2xl p-6 space-y-4"
              style={{
                background: '#111124',
                border: '1px solid rgba(239,68,68,0.2)',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Delete Brand</p>
                  <p className="text-xs text-gray-500">This action cannot be undone.</p>
                </div>
              </div>
              <p className="text-sm text-gray-400">
                Are you sure you want to delete <strong className="text-white">{confirmDelete.name}</strong>?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold text-gray-400 transition-colors hover:text-white"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleteBrand.isPending}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
                >
                  {deleteBrand.isPending ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
