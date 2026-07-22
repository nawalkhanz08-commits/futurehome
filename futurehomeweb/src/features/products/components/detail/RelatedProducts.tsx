import { useRelatedProducts } from '../../hooks/useProductDetail'
import { ProductCard } from '../ProductCard'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface RelatedProductsProps {
  category?: string
  currentProductId: string
}

export function RelatedProducts({ category, currentProductId }: RelatedProductsProps) {
  const { data: related, isLoading } = useRelatedProducts(category, currentProductId)

  if (isLoading || !related || related.length === 0) return null

  return (
    <section className="mt-24 border-t border-slate-100 pt-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-display font-bold text-primary">Related Products</h2>
        <Link 
          to={`/products?category=${encodeURIComponent(category || '')}`} 
          className="text-brand text-sm font-medium hover:underline flex items-center gap-1"
        >
          View more <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {related.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
