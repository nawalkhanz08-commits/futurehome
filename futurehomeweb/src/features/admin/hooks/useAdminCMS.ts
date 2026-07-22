import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { toast } from '@/hooks/useToast'

export interface CMSPage {
  id: string
  slug: string
  title: string
  content: string
  meta_title: string
  meta_description: string
  is_published: boolean
  created_at: string
}

export interface CMSPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  thumbnail_url: string
  is_published: boolean
  published_at: string
  created_at: string
}

export function useAdminPages() {
  return useQuery({
    queryKey: ['admin-pages'],
    queryFn: async () => {
      const { data, error } = await supabase.from('cms_pages').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return data as CMSPage[]
    }
  })
}

export function useAdminPosts() {
  return useQuery({
    queryKey: ['admin-posts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('cms_posts').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return data as CMSPost[]
    }
  })
}

export function useSavePage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (page: Partial<CMSPage>) => {
      if (page.id) {
        const { error } = await supabase.from('cms_pages').update(page).eq('id', page.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('cms_pages').insert(page)
        if (error) throw error
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-pages'] })
      toast({ title: 'Page saved successfully!', variant: 'success' })
    },
    onError: (err: any) => toast({ title: err.message, variant: 'destructive' })
  })
}

export function useDeletePage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('cms_pages').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-pages'] })
      toast({ title: 'Page deleted.', variant: 'success' })
    },
    onError: (err: any) => toast({ title: err.message, variant: 'destructive' })
  })
}

export function useSavePost() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (post: Partial<CMSPost>) => {
      if (post.id) {
        const { error } = await supabase.from('cms_posts').update(post).eq('id', post.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('cms_posts').insert(post)
        if (error) throw error
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-posts'] })
      toast({ title: 'Post saved successfully!', variant: 'success' })
    },
    onError: (err: any) => toast({ title: err.message, variant: 'destructive' })
  })
}

export function useDeletePost() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('cms_posts').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-posts'] })
      toast({ title: 'Post deleted.', variant: 'success' })
    },
    onError: (err: any) => toast({ title: err.message, variant: 'destructive' })
  })
}
