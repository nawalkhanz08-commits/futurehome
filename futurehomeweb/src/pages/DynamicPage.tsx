import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { Helmet } from 'react-helmet-async'
import { Loader2 } from 'lucide-react'

export default function DynamicPage() {
  const { slug } = useParams<{ slug: string }>()

  const { data: page, isLoading, error } = useQuery({
    queryKey: ['cms-page', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cms_pages')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .single()
      
      if (error) throw error
      return data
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

  if (error || !page) {
    return (
      <MarketingLayout>
        <div className="min-h-screen flex items-center justify-center pt-20 text-center px-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">404 - Page Not Found</h1>
            <p className="text-gray-500">The page you are looking for does not exist or has been removed.</p>
          </div>
        </div>
      </MarketingLayout>
    )
  }

  return (
    <MarketingLayout>
      <Helmet>
        <title>{page.meta_title || `${page.title} - FutureHome`}</title>
        <meta name="description" content={page.meta_description || ''} />
        <meta property="og:title" content={page.meta_title || page.title} />
        <meta property="og:description" content={page.meta_description || ''} />
      </Helmet>
      
      <div className="min-h-screen bg-gray-50 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 prose prose-lg prose-green max-w-none">
            {/* The title is sometimes in the HTML content, but we can render it here just in case */}
            <h1 className="text-4xl font-display font-bold text-gray-900 mb-8">{page.title}</h1>
            
            <div dangerouslySetInnerHTML={{ __html: page.content || '' }} />
          </div>
        </div>
      </div>
    </MarketingLayout>
  )
}
