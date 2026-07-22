import { useState } from 'react'
import { useAdminPages, useSavePage, useDeletePage, type CMSPage } from '@/features/admin/hooks/useAdminCMS'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import { Plus, Edit2, Trash2, Globe, FileX } from 'lucide-react'
import { cn } from '@/utils/cn'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'

export default function AdminPagesPage() {
  const { data: pages = [], isLoading } = useAdminPages()
  const { mutate: savePage, isPending: isSaving } = useSavePage()
  const { mutate: deletePage } = useDeletePage()

  const [editingPage, setEditingPage] = useState<Partial<CMSPage> | null>(null)

  const columns: Column<CMSPage>[] = [
    { header: 'Title', accessor: 'title' },
    { header: 'Slug', accessor: 'slug' },
    {
      header: 'Status',
      accessor: (page) => (
        <span className={cn('px-2 py-1 text-xs font-semibold rounded-full', page.is_published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700')}>
          {page.is_published ? 'Published' : 'Draft'}
        </span>
      ),
    },
  ]

  if (editingPage) {
    return (
      <div className="space-y-6 max-w-5xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">{editingPage.id ? 'Edit Page' : 'Create Page'}</h2>
          <div className="flex gap-2">
            <button onClick={() => setEditingPage(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">
              Cancel
            </button>
            <button 
              onClick={() => savePage(editingPage, { onSuccess: () => setEditingPage(null) })}
              disabled={isSaving}
              className="px-4 py-2 text-sm font-bold text-white bg-[var(--brand)] rounded-lg hover:bg-[var(--brand-dark)]"
            >
              Save Page
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div>
              <label className="block text-sm font-semibold mb-1">Title</label>
              <input type="text" value={editingPage.title || ''} onChange={e => setEditingPage({ ...editingPage, title: e.target.value })} className="w-full border rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Content</label>
              <div className="h-[400px] pb-10">
                <ReactQuill theme="snow" value={editingPage.content || ''} onChange={(val) => setEditingPage({ ...editingPage, content: val })} className="h-full" />
              </div>
            </div>
          </div>
          
          <div className="space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div>
              <label className="block text-sm font-semibold mb-1">URL Slug</label>
              <input type="text" value={editingPage.slug || ''} onChange={e => setEditingPage({ ...editingPage, slug: e.target.value })} className="w-full border rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Meta Title</label>
              <input type="text" value={editingPage.meta_title || ''} onChange={e => setEditingPage({ ...editingPage, meta_title: e.target.value })} className="w-full border rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Meta Description</label>
              <textarea value={editingPage.meta_description || ''} onChange={e => setEditingPage({ ...editingPage, meta_description: e.target.value })} className="w-full border rounded-lg p-2 h-24" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer mt-4">
              <input type="checkbox" checked={editingPage.is_published || false} onChange={e => setEditingPage({ ...editingPage, is_published: e.target.checked })} className="rounded text-[var(--brand)] focus:ring-[var(--brand)]" />
              <span className="text-sm font-semibold">Published</span>
            </label>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pages</h2>
          <p className="text-gray-500">Manage dynamic pages (About, FAQ, etc.)</p>
        </div>
        <button
          onClick={() => setEditingPage({ is_published: false })}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--brand)] text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Create Page
        </button>
      </div>

      <DataTable
        columns={columns}
        data={pages}
        isLoading={isLoading}
        rowKey={(row) => row.id}
        actions={(row) => (
          <>
            <a href={`/${row.slug}`} target="_blank" rel="noreferrer" className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
              <Globe className="w-4 h-4" />
            </a>
            <button onClick={() => setEditingPage(row)} className="p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 rounded-lg">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={() => confirm('Delete page?') && deletePage(row.id)} className="p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-lg">
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
        emptyState={
          <div className="text-center py-12">
            <FileX className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No pages</h3>
            <p className="text-gray-500 mt-1">Get started by creating a new page.</p>
          </div>
        }
      />
    </div>
  )
}
