import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { PROPERTY_TYPES, PRICE_RANGES, BEDROOM_OPTIONS } from '@/utils/constants'
import { cn } from '@/utils/cn'
import type { PropertyFilters } from '@/types/global.types'

interface PropertyFiltersProps {
  filters: PropertyFilters
  onChange: (filters: PropertyFilters) => void
}

export function PropertyFiltersBar({ filters, onChange }: PropertyFiltersProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [search, setSearch] = useState(filters.search ?? '')

  const debouncedSearch = useDebounce(search, 400)

  // Apply debounced search
  const prevSearch = useState(debouncedSearch)[0]
  if (debouncedSearch !== prevSearch && debouncedSearch !== filters.search) {
    onChange({ ...filters, search: debouncedSearch || undefined })
  }

  const activeFilterCount = [
    filters.propertyType,
    filters.minPrice,
    filters.maxPrice,
    filters.minBedrooms,
    filters.city,
  ].filter(Boolean).length

  return (
    <div className="space-y-3">
      {/* Search Bar + Filter Toggle */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, city, or neighborhood..."
            className="input-base pl-10 pr-4 h-11"
          />
          {search && (
            <button
              onClick={() => { setSearch(''); onChange({ ...filters, search: undefined }) }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setFiltersOpen(!filtersOpen)}
          className={cn(
            'flex items-center gap-2 px-4 h-11 rounded-xl border font-medium text-sm transition-all',
            filtersOpen || activeFilterCount > 0
              ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
              : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-white/20 text-white text-xs flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown className={cn('w-4 h-4 transition-transform', filtersOpen && 'rotate-180')} />
        </motion.button>
      </div>

      {/* Expanded Filters */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="card p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Property Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  Type
                </label>
                <select
                  value={filters.propertyType ?? ''}
                  onChange={(e) => onChange({ ...filters, propertyType: e.target.value || undefined })}
                  className="input-base text-sm"
                >
                  <option value="">Any type</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  Price Range
                </label>
                <select
                  value={filters.minPrice !== undefined ? `${filters.minPrice}:${filters.maxPrice ?? ''}` : ''}
                  onChange={(e) => {
                    if (!e.target.value) {
                      onChange({ ...filters, minPrice: undefined, maxPrice: undefined })
                    } else {
                      const [min, max] = e.target.value.split(':')
                      onChange({
                        ...filters,
                        minPrice: min ? Number(min) : undefined,
                        maxPrice: max ? Number(max) : undefined,
                      })
                    }
                  }}
                  className="input-base text-sm"
                >
                  <option value="">Any price</option>
                  {PRICE_RANGES.map((r) => (
                    <option key={r.label} value={`${r.min}:${r.max ?? ''}`}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Bedrooms */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  Bedrooms
                </label>
                <select
                  value={filters.minBedrooms ?? ''}
                  onChange={(e) => onChange({ ...filters, minBedrooms: e.target.value ? Number(e.target.value) : undefined })}
                  className="input-base text-sm"
                >
                  <option value="">Any</option>
                  {BEDROOM_OPTIONS.map((b) => (
                    <option key={b} value={parseInt(b)}>{b} beds</option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  City
                </label>
                <input
                  type="text"
                  value={filters.city ?? ''}
                  onChange={(e) => onChange({ ...filters, city: e.target.value || undefined })}
                  placeholder="e.g. Austin"
                  className="input-base text-sm"
                />
              </div>

              {/* Clear filters */}
              {activeFilterCount > 0 && (
                <div className="col-span-full flex justify-end">
                  <button
                    onClick={() => onChange({ search: filters.search })}
                    className="text-sm text-[var(--text-muted)] hover:text-white flex items-center gap-1.5 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
