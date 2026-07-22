import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bed, Bath, Square, Heart, MapPin, Eye } from 'lucide-react'
import { formatPrice, formatArea } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { cardHoverVariants } from '@/lib/animations'
import type { PropertyWithAgent } from '@/types/global.types'

interface PropertyCardProps {
  property: PropertyWithAgent
  isFavorited?: boolean
  onToggleFavorite?: (id: string) => void
  className?: string
}

export function PropertyCard({
  property,
  isFavorited = false,
  onToggleFavorite,
  className,
}: PropertyCardProps) {
  const images = property.property_images ?? []
  const coverImage = property.cover_image_url ?? images[0]?.url

  return (
    <motion.article
      variants={cardHoverVariants}
      initial="rest"
      whileHover="hover"
      className={cn(
        'card rounded-2xl overflow-hidden group cursor-pointer',
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-elevated)]">
        {coverImage ? (
          <motion.img
            src={coverImage}
            alt={property.title}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900/30 to-violet-900/20">
            <svg className="w-16 h-16 text-white/10" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3L2 12h3v8h5v-5h4v5h5v-8h3L12 3z" />
            </svg>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="property-image-overlay absolute inset-0" />

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <span className={cn(
            'badge text-[11px]',
            property.status === 'active' && 'badge-success',
            property.status === 'pending' && 'badge-warning',
            property.status === 'sold' && 'badge-error',
          )}>
            {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
          </span>
        </div>

        {/* Favorite Button */}
        {onToggleFavorite && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.preventDefault()
              onToggleFavorite(property.id)
            }}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors',
              isFavorited
                ? 'bg-red-500 text-white'
                : 'bg-black/30 text-white/70 hover:bg-black/50 hover:text-red-400'
            )}
          >
            <Heart className={cn('w-4 h-4', isFavorited && 'fill-current')} />
          </motion.button>
        )}

        {/* Price */}
        <div className="absolute bottom-3 left-3">
          <span className="text-xl font-bold text-white font-display">
            {formatPrice(property.price)}
          </span>
        </div>

        {/* Views */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 text-white/60 text-xs">
          <Eye className="w-3.5 h-3.5" />
          {property.views_count}
        </div>
      </div>

      {/* Content */}
      <Link to={`/properties/${property.id}`} className="block p-4 space-y-3">
        {/* Title + Location */}
        <div>
          <h3 className="font-semibold text-[var(--text-primary)] text-[15px] leading-snug line-clamp-1 group-hover:text-[var(--text-accent)] transition-colors">
            {property.title}
          </h3>
          <div className="flex items-center gap-1 mt-1 text-[var(--text-muted)] text-xs">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{property.address}, {property.city}, {property.state}</span>
          </div>
        </div>

        {/* Property Type */}
        <span className="badge badge-brand text-[11px]">{property.property_type}</span>

        {/* Stats */}
        <div className="flex items-center gap-4 text-[var(--text-secondary)] text-sm">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-[var(--text-muted)]" />
            <span>{property.bedrooms} bed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-[var(--text-muted)]" />
            <span>{property.bathrooms} bath</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Square className="w-4 h-4 text-[var(--text-muted)]" />
            <span>{formatArea(property.area_sqft)}</span>
          </div>
        </div>

        {/* Agent */}
        {property.profiles && (
          <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
              {property.profiles.full_name?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <span className="text-xs text-[var(--text-muted)] truncate">
              {property.profiles.full_name ?? 'Agent'}
            </span>
          </div>
        )}
      </Link>
    </motion.article>
  )
}

/** Skeleton version of PropertyCard */
export function PropertyCardSkeleton() {
  return (
    <div className="card rounded-2xl overflow-hidden">
      <div className="skeleton aspect-[4/3]" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="flex gap-4">
          <div className="skeleton h-4 w-16 rounded" />
          <div className="skeleton h-4 w-16 rounded" />
          <div className="skeleton h-4 w-20 rounded" />
        </div>
      </div>
    </div>
  )
}
