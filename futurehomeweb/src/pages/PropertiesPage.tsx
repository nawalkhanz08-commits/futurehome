import { useState } from 'react'
import { motion } from 'framer-motion'
import { LayoutGrid, List, Home } from 'lucide-react'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { PropertyCard, PropertyCardSkeleton } from '@/features/properties/components/PropertyCard'
import { PropertyFiltersBar } from '@/features/properties/components/PropertyFiltersBar'
import { useProperties } from '@/features/properties/hooks/useProperties'
import { useFavorites, useToggleFavorite } from '@/features/favorites/hooks/useFavorites'
// import { useAuth } from '@/contexts/AuthContext'
import { EmptyState } from '@/components/shared/EmptyState'
import { SORT_OPTIONS } from '@/utils/constants'
import { containerVariants, itemVariants } from '@/lib/animations'
import { cn } from '@/utils/cn'
import type { PropertyFilters, PropertyWithAgent } from '@/types/global.types'

function PropertyGridItem({ property, favIds }: { property: PropertyWithAgent; favIds: Set<string> }) {
  const toggle = useToggleFavorite(property.id)
  return (
    <PropertyCard
      property={property}
      isFavorited={favIds.has(property.id)}
      onToggleFavorite={() => toggle.mutate()}
    />
  )
}

export default function PropertiesPage() {
  // Component state
  const [filters, setFilters] = useState<PropertyFilters>({ status: 'active' })
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState('created_at:desc')

  const { data, isLoading, isError } = useProperties({ ...filters, sortBy })
  const { data: favorites } = useFavorites()
  const favIds = new Set(favorites?.map((f) => f.property_id) ?? [])

  return (
    <MarketingLayout>
      <div className="container-page py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold font-display text-[var(--text-primary)] mb-1">
            Browse Properties
          </h1>
          <p className="text-[var(--text-muted)] text-sm">
            {data?.count ? `${data.count.toLocaleString()} properties found` : 'Search thousands of verified listings'}
          </p>
        </motion.div>

        {/* Filters */}
        <div className="mb-6">
          <PropertyFiltersBar filters={filters} onChange={setFilters} />
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-base text-sm w-auto"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                viewMode === 'grid'
                  ? 'bg-[var(--brand)] text-white'
                  : 'text-[var(--text-muted)] hover:text-white'
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                viewMode === 'list'
                  ? 'bg-[var(--brand)] text-white'
                  : 'text-[var(--text-muted)] hover:text-white'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results */}
        {isLoading && (
          <div className={cn(
            'grid gap-6',
            viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'
          )}>
            {Array.from({ length: 8 }).map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        )}

        {isError && (
          <EmptyState
            icon={Home}
            title="Failed to load properties"
            description="Something went wrong. Please try refreshing the page."
            action={{ label: 'Refresh', onClick: () => window.location.reload() }}
          />
        )}

        {!isLoading && !isError && data?.data.length === 0 && (
          <EmptyState
            icon={Home}
            title="No properties found"
            description="Try adjusting your search filters to find more results."
            action={{ label: 'Clear filters', onClick: () => setFilters({ status: 'active' }) }}
          />
        )}

        {!isLoading && !isError && (data?.data.length ?? 0) > 0 && (
          <motion.div
            variants={containerVariants}
            initial="initial"
            animate="animate"
            className={cn(
              'grid gap-6',
              viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'
            )}
          >
            {data!.data.map((property) => (
              <motion.div key={property.id} variants={itemVariants}>
                <PropertyGridItem property={property} favIds={favIds} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </MarketingLayout>
  )
}
