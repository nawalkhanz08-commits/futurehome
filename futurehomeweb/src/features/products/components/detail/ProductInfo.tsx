import { ProductWithDetails } from '@/types/product.types'
import { Heart, Share2, Scale, Star, Check, AlertCircle } from 'lucide-react'
import { useProductWishlist, useProductCompare } from '../../hooks/useProductInteractions'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { cn } from '@/utils/cn'

interface ProductInfoProps {
  product: ProductWithDetails
}

export function ProductInfo({ product }: ProductInfoProps) {
  const { isFavorite, toggleFavorite, isPending } = useProductWishlist()
  const { isInCompare, toggleCompare, isFull } = useProductCompare()
  const addItem = useCartStore(state => state.addItem)
  
  const favorited = isFavorite(product.id)
  const compared = isInCompare(product.id)

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: product.description,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        alert('Link copied to clipboard!')
      }
    } catch (e) {
      console.error('Error sharing', e)
    }
  }

  // Stock status logic
  const stock = product.stock_quantity ?? 0
  const isOutOfStock = stock === 0
  const isLowStock = stock > 0 && stock <= 5

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Brand */}
      <div>
        <div className="text-sm font-semibold text-brand tracking-wider uppercase mb-2">
          {product.brand}
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-primary mb-4 leading-tight">
          {product.title}
        </h1>
        
        {/* Ratings & Reviews summary */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-primary">{product.average_rating || '0.0'}</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-slate-300" />
          <a href="#reviews" className="text-secondary hover:text-brand transition-colors">
            {product.review_count || 0} Reviews
          </a>
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Price & Stock */}
      <div>
        <div className="flex items-end gap-3 mb-3">
          <span className="text-4xl font-bold text-primary">
            Rs {product.price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {isOutOfStock ? (
            <span className="badge badge-error"><AlertCircle className="w-3 h-3 mr-1"/> Out of Stock</span>
          ) : isLowStock ? (
            <span className="badge badge-warning"><AlertCircle className="w-3 h-3 mr-1"/> Low Stock ({stock} left)</span>
          ) : (
            <span className="badge badge-success"><Check className="w-3 h-3 mr-1"/> In Stock</span>
          )}
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Short Description */}
      <p className="text-secondary leading-relaxed">
        {product.description}
      </p>

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 mt-4">
        <button 
          onClick={() => {
            addItem(product)
            // Could add toast here
          }}
          className="btn-primary py-4 text-base shadow-lg shadow-brand/20 disabled:opacity-50"
          disabled={isOutOfStock}
        >
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
        
        <div className="grid grid-cols-3 gap-3">
          <button 
            onClick={() => toggleFavorite(product.id, favorited)}
            disabled={isPending}
            className={cn(
              "flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 text-sm font-medium transition-all hover:bg-slate-50",
              favorited ? "text-rose-500 border-rose-200 bg-rose-50" : "text-secondary"
            )}
          >
            <Heart className={cn("w-4 h-4", favorited && "fill-current")} />
            {favorited ? 'Saved' : 'Save'}
          </button>
          
          <button 
            onClick={() => toggleCompare(product)}
            disabled={!compared && isFull}
            className={cn(
              "flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 text-sm font-medium transition-all hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed",
              compared ? "text-brand border-brand/30 bg-brand/5" : "text-secondary"
            )}
            title={!compared && isFull ? 'Compare list is full (max 4)' : ''}
          >
            <Scale className="w-4 h-4" />
            {compared ? 'Compared' : 'Compare'}
          </button>

          <button 
            onClick={handleShare}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 text-sm font-medium text-secondary transition-all hover:bg-slate-50 hover:text-primary"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  )
}
