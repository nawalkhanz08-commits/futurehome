import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { Helmet } from 'react-helmet-async'
import { Loader2, ArrowLeft, Calendar } from 'lucide-react'
import DOMPurify from 'dompurify'

export interface CMSPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  thumbnail_url: string
  author_id: string
  is_published: boolean
  published_at: string
  created_at: string
  updated_at: string
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()

  const { data: post, isLoading, error } = useQuery<CMSPost>({
    queryKey: ['blog-post', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cms_posts')
        .select('*')
        .eq('slug', slug as string)
        .eq('is_published', true)
        .single()
      
      if (error) throw error
      return data as CMSPost
    },
  })

  if (isLoading) {
    return (
      <MarketingLayout>
        <div className="min-h-screen flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 text-[var(--brand)] animate-spin" />
        </div>
      </MarketingLayout>
    )
  }

  if (error || !post) {
    return (
      <MarketingLayout>
        <div className="min-h-screen flex items-center justify-center pt-20 text-center px-4">
          <div>
            <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-4">404 - Post Not Found</h1>
            <p className="text-[var(--text-muted)] mb-8">The article you are looking for does not exist.</p>
            <Link to="/blog" className="text-[var(--brand)] font-semibold hover:underline">
              &larr; Back to Blog
            </Link>
          </div>
        </div>
      </MarketingLayout>
    )
  }

  return (
    <MarketingLayout>
      <Helmet>
        <title>{post.title} - FutureHome Blog</title>
        <meta name="description" content={post.excerpt || post.content?.replace(/<[^>]*>?/gm, '').substring(0, 160)} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        {post.thumbnail_url && <meta property="og:image" content={post.thumbnail_url} />}
      </Helmet>
      
      <div className="min-h-screen bg-[var(--bg-default)] pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Link to="/blog" className="inline-flex items-center text-[var(--text-muted)] hover:text-[var(--brand)] transition-colors mb-8 font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
          </Link>

          <article className="bg-[var(--bg-surface)] rounded-3xl overflow-hidden shadow-sm border border-[var(--border-default)]">
            {post.thumbnail_url && (
              <div className="w-full h-[400px] bg-[var(--bg-muted)]">
                <img src={post.thumbnail_url} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
            
            <div className="p-8 md:p-12">
              <div className="flex items-center gap-2 text-sm text-[var(--text-muted)] mb-6 font-medium">
                <Calendar className="w-4 h-4" />
                {new Date(post.created_at).toLocaleDateString('en-PK', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
              
              <h1 className="text-3xl md:text-5xl font-display font-bold text-[var(--text-primary)] mb-8 leading-tight">
                {post.title}
              </h1>
              
              <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content || '') }} />
            </div>
          </article>
          
        </div>
      </div>
    </MarketingLayout>
  )
}
