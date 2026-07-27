import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { Loader2, Calendar, ArrowRight } from 'lucide-react'

export default function BlogListPage() {
  const { data: posts, isLoading } = useQuery<any[]>({
    queryKey: ['blog-posts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cms_posts')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    },
  })

  return (
    <MarketingLayout>
      <Helmet>
        <title>Blog - FutureHome Insights</title>
        <meta name="description" content="Read the latest news, guides, and insights on smart home technology and solar energy in Pakistan." />
      </Helmet>
      
      <div className="min-h-screen bg-gray-50 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
              FutureHome <span className="text-[var(--brand)]">Blog</span>
            </h1>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              Insights, guides, and news about the future of living in Pakistan.
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-[var(--brand)] animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts?.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all group border border-gray-100"
                >
                  <div className="aspect-[16/9] bg-gray-100 relative overflow-hidden">
                    {post.thumbnail_url ? (
                      <img 
                        src={post.thumbnail_url} 
                        alt={post.title} 
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-green-100 to-emerald-50" />
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <Calendar className="w-4 h-4" />
                      {new Date(post.created_at).toLocaleDateString('en-PK', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-[var(--brand)] transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-gray-500 line-clamp-3 mb-6">
                      {post.excerpt || post.content?.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...'}
                    </p>
                    <div className="flex items-center text-[var(--brand)] font-semibold text-sm">
                      Read Article <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </MarketingLayout>
  )
}
