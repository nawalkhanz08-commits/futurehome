import { useParams, Link } from 'react-router-dom'
import { useProductDetail } from '@/features/products/hooks/useProductDetail'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { ProductGallery } from '@/features/products/components/detail/ProductGallery'
import { ProductInfo } from '@/features/products/components/detail/ProductInfo'
import { ProductTabs } from '@/features/products/components/detail/ProductTabs'
import { RelatedProducts } from '@/features/products/components/detail/RelatedProducts'
import { RecentlyViewed } from '@/features/products/components/detail/RecentlyViewed'
import { ChevronRight, Home, Loader2 } from 'lucide-react'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: product, isLoading, error } = useProductDetail(id || '')

  if (isLoading) {
    return (
      <MarketingLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-brand animate-spin" />
        </div>
      </MarketingLayout>
    )
  }

  if (error || !product) {
    return (
      <MarketingLayout>
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-4xl font-display font-bold text-primary mb-4">Product Not Found</h1>
          <p className="text-secondary mb-8 max-w-md">
            We couldn't find the product you were looking for. It may have been removed or the URL is incorrect.
          </p>
          <Link to="/products" className="btn-primary">
            Back to Products
          </Link>
        </div>
      </MarketingLayout>
    )
  }

  return (
    <MarketingLayout>
      <div className="bg-slate-50 min-h-screen pt-24 pb-12">
        <div className="container-custom">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-secondary mb-8">
            <Link to="/" className="hover:text-brand transition-colors"><Home className="w-4 h-4" /></Link>
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <Link to="/products" className="hover:text-brand transition-colors">Products</Link>
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-brand transition-colors">
              {product.category}
            </Link>
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <span className="text-primary font-medium truncate max-w-[200px] sm:max-w-xs">{product.title}</span>
          </nav>

          <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-12 shadow-sm border border-slate-100">
            {/* Top Section: Gallery + Info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
              <ProductGallery 
                images={product.images || []} 
                mainImage={product.image_url} 
                title={product.title} 
              />
              <div>
                <ProductInfo product={product} />
              </div>
            </div>

            {/* Middle Section: Tabs (Description, Specs, Reviews) */}
            <ProductTabs product={product} />
          </div>

          {/* Bottom Section: Related & Recent */}
          <RelatedProducts category={product.category} currentProductId={product.id} />
          <RecentlyViewed currentProduct={product} />
        </div>
      </div>
    </MarketingLayout>
  )
}
