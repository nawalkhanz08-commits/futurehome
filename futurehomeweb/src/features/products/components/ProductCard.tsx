import { Product } from '@/types/product.types'
import { Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="h-full"
    >
      <Link to={`/products/${product.id}`} className="card overflow-hidden flex flex-col h-full group hover:shadow-lg transition-shadow">
      <div className="relative aspect-square overflow-hidden bg-white/5">
        {product.image_url ? (
          <img
            loading="lazy"
            src={product.image_url}
            alt={product.title}
            className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-secondary">
            No image
          </div>
        )}
        <div className="absolute top-2 right-2">
          {product.is_available ? (
            <span className="badge badge-success shadow-sm backdrop-blur-md bg-white/90">
              <Check className="w-3 h-3 mr-1" /> In Stock
            </span>
          ) : (
            <span className="badge badge-error shadow-sm backdrop-blur-md bg-white/90">
              <X className="w-3 h-3 mr-1" /> Out of Stock
            </span>
          )}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <div className="text-xs text-brand font-semibold mb-1 uppercase tracking-wider">
          {product.brand}
        </div>
        <h3 className="font-display font-semibold text-primary mb-2 line-clamp-2">
          {product.title}
        </h3>
        <p className="text-sm text-secondary mb-4 line-clamp-2 flex-grow">
          {product.description}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-bold text-primary">
            Rs {product.price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </span>
          <span className="btn-primary py-1.5 px-4 text-sm rounded-full pointer-events-none">
            {product.is_available ? 'View' : 'Unavailable'}
          </span>
        </div>
      </div>
      </Link>
    </motion.div>
  )
}
