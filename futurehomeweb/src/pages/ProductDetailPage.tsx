import { useParams, Link } from 'react-router-dom'
import { useProductDetail } from '@/features/products/hooks/useProductDetail'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { ProductGallery } from '@/features/products/components/detail/ProductGallery'
import { ProductInfo } from '@/features/products/components/detail/ProductInfo'
import { ProductTabs } from '@/features/products/components/detail/ProductTabs'
import { RelatedProducts } from '@/features/products/components/detail/RelatedProducts'
import { RecentlyViewed } from '@/features/products/components/detail/RecentlyViewed'
import { ChevronRight, Home } from 'lucide-react'
import { Skeleton } from '@/components/shared/Skeleton'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: product, isLoading, error } = useProductDetail(id || '')

  if (isLoading) {
    return (
      <MarketingLayout>
        <div className="bg-[var(--bg-overlay)] min-h-screen pt-24 pb-12">
          <div className="container-custom">
            <Skeleton className="h-4 w-64 mb-8" />
            <div className="bg-[var(--bg-elevated)] rounded-3xl p-6 sm:p-8 lg:p-12 shadow-sm border border-[var(--border-subtle)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
                <div className="flex flex-col gap-4">
                  <Skeleton className="w-full aspect-square rounded-2xl" />
                  <div className="flex gap-3">
                    <Skeleton className="w-20 h-20 rounded-lg" />
                    <Skeleton className="w-20 h-20 rounded-lg" />
                    <Skeleton className="w-20 h-20 rounded-lg" />
                  </div>
                </div>
                <div className="space-y-6 pt-4">
                  <Skeleton className="h-10 w-3/4" />
                  <Skeleton className="h-6 w-1/4" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/6" />
                  </div>
                  <Skeleton className="h-12 w-32 mt-6" />
                  <Skeleton className="h-12 w-full mt-4" />
                </div>
              </div>
            </div>
          </div>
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
      <div className="bg-[var(--bg-overlay)] min-h-screen pt-24 pb-12">
        <div className="container-custom">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-8">
            <Link to="/" className="hover:text-[var(--brand)] transition-colors"><Home className="w-4 h-4" /></Link>
            <ChevronRight className="w-4 h-4 text-[var(--border-strong)]" />
            <Link to="/products" className="hover:text-[var(--brand)] transition-colors">Products</Link>
            <ChevronRight className="w-4 h-4 text-[var(--border-strong)]" />
            <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-[var(--brand)] transition-colors">
              {product.category}
            </Link>
            <ChevronRight className="w-4 h-4 text-[var(--border-strong)]" />
            <span className="text-[var(--text-primary)] font-medium truncate max-w-[200px] sm:max-w-xs">{product.title}</span>
          </nav>

          <div className="bg-[var(--bg-elevated)] rounded-3xl p-6 sm:p-8 lg:p-12 shadow-sm border border-[var(--border-subtle)]">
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
