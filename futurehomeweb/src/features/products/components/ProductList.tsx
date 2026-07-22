import { useEffect, useRef } from 'react'
import { Product } from '@/types/product.types'
import { ProductCard } from './ProductCard'
import { ProductSkeleton } from './ProductSkeleton'
import { AlertCircle, PackageX } from 'lucide-react'

interface ProductListProps {
  products: Product[]
  isLoading: boolean
  isFetchingNextPage: boolean
  hasNextPage: boolean
  error: Error | null
  fetchNextPage: () => void
}

export function ProductList({
  products,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  error,
  fetchNextPage
}: ProductListProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current)
    }

    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-xl border border-slate-200">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-primary mb-2">Failed to load products</h3>
        <p className="text-secondary max-w-md">
          {error.message || 'An unexpected error occurred while fetching the product catalog.'}
        </p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center bg-white rounded-xl border border-slate-200">
        <div className="w-20 h-20 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mb-4">
          <PackageX className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-primary mb-2">No products found</h3>
        <p className="text-secondary max-w-md">
          We couldn't find any products matching your current filters. Try adjusting your search criteria or clearing filters.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
        {isFetchingNextPage && Array.from({ length: 4 }).map((_, i) => (
          <ProductSkeleton key={`loading-more-${i}`} />
        ))}
      </div>
      
      {/* Invisible element to trigger intersection observer */}
      <div ref={loadMoreRef} className="h-4 w-full" />
    </div>
  )
}
