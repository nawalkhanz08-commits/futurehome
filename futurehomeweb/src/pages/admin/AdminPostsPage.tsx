import { useState } from 'react'
import { useAdminPosts, useSavePost, useDeletePost, type CMSPost } from '@/features/admin/hooks/useAdminCMS'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import { Plus, Edit2, Trash2, Globe, FileText } from 'lucide-react'
import { cn } from '@/utils/cn'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'

export default function AdminPostsPage() {
  const { data: posts = [], isLoading } = useAdminPosts()
  const { mutate: savePost, isPending: isSaving } = useSavePost()
  const { mutate: deletePost } = useDeletePost()

  const [editingPost, setEditingPost] = useState<Partial<CMSPost> | null>(null)

  const columns: Column<CMSPost>[] = [
    { header: 'Title', accessor: 'title' },
    { header: 'Slug', accessor: 'slug' },
    {
      header: 'Status',
      accessor: (post) => (
        <span className={cn('px-2 py-1 text-xs font-semibold rounded-full', post.is_published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700')}>
          {post.is_published ? 'Published' : 'Draft'}
        </span>
      ),
    },
  ]

  if (editingPost) {
    return (
      <div className="space-y-6 max-w-5xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">{editingPost.id ? 'Edit Post' : 'Create Post'}</h2>
          <div className="flex gap-2">
            <button onClick={() => setEditingPost(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">
              Cancel
            </button>
            <button 
              onClick={() => savePost(editingPost, { onSuccess: () => setEditingPost(null) })}
              disabled={isSaving}
              className="px-4 py-2 text-sm font-bold text-white bg-[var(--brand)] rounded-lg hover:bg-[var(--brand-dark)]"
            >
              Save Post
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div>
              <label className="block text-sm font-semibold mb-1">Title</label>
              <input type="text" value={editingPost.title || ''} onChange={e => setEditingPost({ ...editingPost, title: e.target.value })} className="w-full border rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Excerpt</label>
              <textarea value={editingPost.excerpt || ''} onChange={e => setEditingPost({ ...editingPost, excerpt: e.target.value })} className="w-full border rounded-lg p-2 h-20" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Content</label>
              <div className="h-[400px] pb-10">
                <ReactQuill theme="snow" value={editingPost.content || ''} onChange={(val) => setEditingPost({ ...editingPost, content: val })} className="h-full" />
              </div>
            </div>
          </div>
          
          <div className="space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div>
              <label className="block text-sm font-semibold mb-1">URL Slug</label>
              <input type="text" value={editingPost.slug || ''} onChange={e => setEditingPost({ ...editingPost, slug: e.target.value })} className="w-full border rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Thumbnail URL</label>
              <input type="text" value={editingPost.thumbnail_url || ''} onChange={e => setEditingPost({ ...editingPost, thumbnail_url: e.target.value })} className="w-full border rounded-lg p-2" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer mt-4">
              <input type="checkbox" checked={editingPost.is_published || false} onChange={e => setEditingPost({ ...editingPost, is_published: e.target.checked })} className="rounded text-[var(--brand)] focus:ring-[var(--brand)]" />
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
          <h2 className="text-2xl font-bold text-gray-900">Blog Posts</h2>
          <p className="text-gray-500">Manage blog articles and news.</p>
        </div>
        <button
          onClick={() => setEditingPost({ is_published: false })}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--brand)] text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Create Post
        </button>
      </div>

      <DataTable
        columns={columns}
        data={posts}
        isLoading={isLoading}
        rowKey={(row) => row.id}
        actions={(row) => (
          <>
            <a href={`/blog/${row.slug}`} target="_blank" rel="noreferrer" className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
              <Globe className="w-4 h-4" />
            </a>
            <button onClick={() => setEditingPost(row)} className="p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 rounded-lg">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={() => confirm('Delete post?') && deletePost(row.id)} className="p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-lg">
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
        emptyState={
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No posts</h3>
            <p className="text-gray-500 mt-1">Get started by creating a new blog post.</p>
          </div>
        }
      />
    </div>
  )
}
