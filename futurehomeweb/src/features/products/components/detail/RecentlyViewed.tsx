import { useRecentlyViewed } from '../../hooks/useProductInteractions'
import { ProductCard } from '../ProductCard'
import { Product } from '@/types/product.types'

interface RecentlyViewedProps {
  currentProduct?: Product
}

export function RecentlyViewed({ currentProduct }: RecentlyViewedProps) {
  const recent = useRecentlyViewed(currentProduct)

  if (!recent || recent.length === 0) return null

  return (
    <section className="mt-16 border-t border-slate-100 pt-16 mb-24">
      <h2 className="text-2xl font-display font-bold text-primary mb-8">Recently Viewed</h2>
      
      <div className="flex gap-6 overflow-x-auto hide-scrollbar pb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
        {recent.map((product: Product) => (
          <div key={product.id} className="w-[280px] shrink-0">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  )
}
