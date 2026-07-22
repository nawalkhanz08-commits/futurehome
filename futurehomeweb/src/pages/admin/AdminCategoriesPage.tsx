import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Grid3X3, Image } from 'lucide-react'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import {
  useAdminCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '@/features/admin/hooks/useAdminCategories'
import type { Category } from '@/features/admin/services/adminService'
import { slugify } from '@/features/admin/services/adminService'

const columns: Column<Category>[] = [
  {
    key: 'name',
    header: 'Category',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-3">
        {row.image_url ? (
          <img
            src={row.image_url}
            alt={row.name}
            className="w-7 h-7 rounded-lg object-cover"
          />
        ) : (
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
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
      <span className="text-gray-400 text-sm">{row.description || '—'}</span>
    ),
  },
  {
    key: 'sort_order',
    header: 'Order',
    sortable: true,
    render: (row) => (
      <span className="text-gray-400 text-sm">{row.sort_order}</span>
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
]

interface FormData {
  name: string
  description: string
  image_url: string
  sort_order: number
  is_active: boolean
}

const defaultForm: FormData = {
  name: '',
  description: '',
  image_url: '',
  sort_order: 0,
  is_active: true,
}

function InputField({
  label,
  icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: React.ReactNode }) {
  const inputStyle = {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: 'white',
  }
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1.5">
        {icon && <span className="inline mr-1">{icon}</span>}
        {label}
      </label>
      <input
        {...props}
        className="w-full px-3 py-2 rounded-xl text-sm outline-none transition-all"
        style={inputStyle}
      />
    </div>
  )
}

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useAdminCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Category | null>(null)
  const [form, setForm] = useState<FormData>(defaultForm)
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null)

  const openCreate = () => {
    setEditTarget(null)
    setForm(defaultForm)
    setModalOpen(true)
  }

  const openEdit = (cat: Category) => {
    setEditTarget(cat)
    setForm({
      name: cat.name,
      description: cat.description ?? '',
      image_url: cat.image_url ?? '',
      sort_order: cat.sort_order ?? 0,
      is_active: cat.is_active,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      slug: slugify(form.name),
      description: form.description || null,
      image_url: form.image_url || null,
      sort_order: form.sort_order,
      is_active: form.is_active,
    }
    if (editTarget) {
      await updateCategory.mutateAsync({ id: editTarget.id, input: payload })
    } else {
      await createCategory.mutateAsync(payload)
    }
    setModalOpen(false)
  }

  const isPending = createCategory.isPending || updateCategory.isPending

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Categories</h1>
          <p className="text-sm text-gray-500 mt-0.5">{categories.length} categories</p>
        </div>
        <button
          id="create-category-btn"
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02]"
          style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
        >
          <Plus className="w-4 h-4" /> New Category
        </button>
      </div>

      <DataTable
        data={categories}
        columns={columns}
        rowKey={(r) => r.id}
        searchKey="name"
        searchPlaceholder="Search categories…"
        isLoading={isLoading}
        emptyMessage="No categories yet."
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

      {/* Modal */}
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
              className="w-full max-w-md rounded-2xl p-6 space-y-4"
              style={{
                background: '#111124',
                border: '1px solid rgba(99,102,241,0.2)',
                boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
              }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">
                  {editTarget ? 'Edit Category' : 'New Category'}
                </h2>
                <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <InputField
                  required
                  label="Category Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: (e.target as HTMLInputElement).value })}
                  placeholder="e.g. Solar Panels"
                />

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none resize-none"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }}
                  />
                </div>

                <InputField
                  label="Image URL"
                  type="url"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: (e.target as HTMLInputElement).value })}
                  placeholder="https://…"
                  icon={<Image className="w-3 h-3 inline text-gray-500" />}
                />

                <InputField
                  label="Sort Order"
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: parseInt((e.target as HTMLInputElement).value) || 0 })}
                  min={0}
                />

                <label className="flex items-center gap-3 cursor-pointer">
                  <div
                    onClick={() => setForm({ ...form, is_active: !form.is_active })}
                    className="relative w-9 h-5 rounded-full transition-colors"
                    style={{ background: form.is_active ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'rgba(255,255,255,0.1)' }}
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
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-gray-400 hover:text-white"
                    style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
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
              exit={{ scale: 0.95 }}
              className="w-full max-w-sm rounded-2xl p-6 space-y-4"
              style={{ background: '#111124', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <p className="text-sm font-bold text-white">Delete Category</p>
              <p className="text-sm text-gray-400">
                Delete <strong className="text-white">{confirmDelete.name}</strong>? This cannot be undone.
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
                  onClick={async () => { await deleteCategory.mutateAsync(confirmDelete.id); setConfirmDelete(null) }}
                  disabled={deleteCategory.isPending}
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
