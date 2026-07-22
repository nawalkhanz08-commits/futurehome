import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useFavorites, useToggleFavorite } from '@/features/favorites/hooks/useFavorites'
import { PropertyCard, PropertyCardSkeleton } from '@/features/properties/components/PropertyCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { containerVariants, itemVariants, pageVariants } from '@/lib/animations'
import type { PropertyWithAgent } from '@/types/global.types'

function FavoriteItem({ property }: { property: PropertyWithAgent }) {
  const toggleFavorite = useToggleFavorite(property.id)

  return (
    <PropertyCard
      property={property}
      isFavorited={true}
      onToggleFavorite={() => toggleFavorite.mutate()}
    />
  )
}

export default function FavoritesPage() {
  const { data: favorites, isLoading } = useFavorites()

  return (
    <DashboardLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="p-6 lg:p-8 space-y-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <Heart className="w-5 h-5 text-red-500 fill-current" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">My Favorites</h1>
            <p className="text-[var(--text-muted)] text-sm">Properties you've saved for later.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : (favorites?.length ?? 0) === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="When you find a property you love, click the heart icon to save it here."
            action={{ label: 'Browse Properties', onClick: () => window.location.href = '/properties' }}
          />
        ) : (
          <motion.div
            variants={containerVariants}
            className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {favorites!.map((fav) => {
              // Note: Make sure Supabase query is joining properties correctly so fav has a properties key.
              // For typed access:
              const property = (fav as unknown as { properties: PropertyWithAgent }).properties
              if (!property) return null

              return (
                <motion.div key={fav.id} variants={itemVariants}>
                  <FavoriteItem property={property} />
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </motion.div>
    </DashboardLayout>
  )
}
