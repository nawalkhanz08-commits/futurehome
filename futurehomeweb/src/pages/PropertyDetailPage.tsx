import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bed, Bath, Square, MapPin, Calendar, Car, ArrowLeft,
  Heart, Share2, Phone, Mail, ChevronLeft, ChevronRight
} from 'lucide-react'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { useProperty } from '@/features/properties/hooks/useProperties'
import { useToggleFavorite, useIsFavorited } from '@/features/favorites/hooks/useFavorites'
import { InquiryForm } from '@/features/inquiries/components/InquiryForm'
import { Skeleton } from '@/components/shared/LoadingSpinner'
import { formatPrice, formatArea, formatDate, getInitials } from '@/utils/formatters'
// import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/utils/cn'
import { pageVariants } from '@/lib/animations'

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  // const { user, profile } = useAuth()
  const [activeImage, setActiveImage] = useState(0)

  const { data: property, isLoading, isError } = useProperty(id!)
  const { data: isFavorited } = useIsFavorited(id!)
  const toggleFavorite = useToggleFavorite(id!)

  if (isLoading) {
    return (
      <MarketingLayout>
        <div className="container-page py-10 space-y-6">
          <Skeleton className="h-[400px] rounded-2xl w-full" />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-8 w-2/3 rounded" />
              <Skeleton className="h-4 w-1/2 rounded" />
              <Skeleton className="h-32 w-full rounded" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-48 rounded-2xl" />
            </div>
          </div>
        </div>
      </MarketingLayout>
    )
  }

  if (isError || !property) {
    return (
      <MarketingLayout>
        <div className="container-page py-20 text-center">
          <p className="text-[var(--text-muted)]">Property not found.</p>
          <button onClick={() => navigate('/properties')} className="btn-primary mt-4">
            Back to listings
          </button>
        </div>
      </MarketingLayout>
    )
  }

  const images = [
    ...(property.cover_image_url ? [property.cover_image_url] : []),
    ...(property.property_images?.map((i) => i.url) ?? []),
  ].filter(Boolean)

  return (
    <MarketingLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="container-page py-8"
      >
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </button>

        {/* Image Gallery */}
        <div className="relative rounded-2xl overflow-hidden aspect-[16/7] mb-8 bg-[var(--bg-elevated)] group">
          {images.length > 0 ? (
            <>
              <img
                src={images[activeImage]}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImage((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 hover:bg-black/60 transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActiveImage((i) => (i + 1) % images.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 hover:bg-black/60 transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImage(i)}
                        className={cn(
                          'rounded-full transition-all',
                          i === activeImage ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                        )}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
              No images available
            </div>
          )}

          {/* Actions overlay */}
          <div className="absolute top-4 right-4 flex gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleFavorite.mutate()}
              className={cn(
                'p-2.5 rounded-full backdrop-blur-md transition-all',
                isFavorited ? 'bg-red-500 text-white' : 'bg-black/40 text-white hover:bg-black/60'
              )}
            >
              <Heart className={cn('w-5 h-5', isFavorited && 'fill-current')} />
            </motion.button>
            <button
              onClick={() => navigator.clipboard.writeText(window.location.href)}
              className="p-2.5 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition-all"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Left — Details */}
          <div className="md:col-span-2 space-y-8">
            {/* Title & Price */}
            <div>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-3xl font-bold font-display text-[var(--text-primary)] mb-2">
                    {property.title}
                  </h1>
                  <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-sm">
                    <MapPin className="w-4 h-4" />
                    {property.address}, {property.city}, {property.state} {property.zip_code}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold font-display text-gradient">
                    {formatPrice(property.price)}
                  </div>
                  <div className="flex gap-2 mt-2 justify-end">
                    <span className={cn(
                      'badge',
                      property.status === 'active' && 'badge-success',
                      property.status === 'pending' && 'badge-warning',
                      property.status === 'sold' && 'badge-error',
                    )}>
                      {property.status}
                    </span>
                    <span className="badge badge-brand">{property.property_type}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: Bed, label: 'Bedrooms', value: property.bedrooms },
                { icon: Bath, label: 'Bathrooms', value: property.bathrooms },
                { icon: Square, label: 'Area', value: formatArea(property.area_sqft) },
                { icon: Car, label: 'Parking', value: `${property.parking_spaces} spaces` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="card p-4 text-center">
                  <Icon className="w-5 h-5 text-[var(--brand)] mx-auto mb-1" />
                  <div className="font-bold text-[var(--text-primary)]">{value}</div>
                  <div className="text-xs text-[var(--text-muted)]">{label}</div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">About this property</h2>
              <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Features */}
            {property.features?.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Features & Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {property.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--brand)] flex-shrink-0" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Info */}
            <div className="card p-5 grid grid-cols-2 gap-4">
              {[
                { label: 'Year Built', value: property.year_built ?? 'N/A', icon: Calendar },
                { label: 'Listed', value: formatDate(property.created_at), icon: Calendar },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-[var(--brand)] flex-shrink-0" />
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">{label}</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Sidebar */}
          <div className="space-y-4">
            {/* Agent Card */}
            {property.profiles && (
              <div className="card p-5 space-y-4">
                <h3 className="font-bold text-[var(--text-primary)]">Listed by</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {property.profiles.avatar_url ? (
                      <img src={property.profiles.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      getInitials(property.profiles.full_name || 'Agent')
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{property.profiles.full_name}</p>
                    <p className="text-xs text-[var(--text-muted)]">Licensed Agent</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {property.profiles.phone && (
                    <a
                      href={`tel:${property.profiles.phone}`}
                      className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)] hover:text-white transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[var(--brand)]" />
                      {property.profiles.phone}
                    </a>
                  )}
                  <a
                    href={`mailto:${property.profiles.email}`}
                    className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)] hover:text-white transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[var(--brand)]" />
                    {property.profiles.email}
                  </a>
                </div>
              </div>
            )}

            {/* Inquiry Form */}
            <InquiryForm
              propertyId={property.id}
              agentId={property.agent_id}
              propertyTitle={property.title}
            />
          </div>
        </div>
      </motion.div>
    </MarketingLayout>
  )
}

