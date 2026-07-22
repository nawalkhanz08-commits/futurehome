import { useState } from 'react'
import { ProductFilters as FilterType, ProductSortOption } from '@/types/product.types'
import { useProducts } from '../hooks/useProducts'
import { ProductFilters } from './ProductFilters'
import { ProductList } from './ProductList'
import * as Select from '@radix-ui/react-select'
import { ChevronDown, Filter, X } from 'lucide-react'

export function ProductCatalog() {
  const [filters, setFilters] = useState<FilterType>({})
  const [sort, setSort] = useState<ProductSortOption>('newest')
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error
  } = useProducts(filters, sort)

  // Flatten infinite query pages into a single array of products
  const products = data?.pages.flatMap(page => page.products) || []
  const totalCount = data?.pages[0]?.count || 0

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start relative">
      {/* Mobile Filters Toggle */}
      <div className="lg:hidden w-full flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <button
          onClick={() => setIsMobileFiltersOpen(true)}
          className="flex items-center gap-2 font-semibold text-primary"
        >
          <Filter className="w-5 h-5" />
          Filters
        </button>
        <span className="text-sm text-secondary">{totalCount} Results</span>
      </div>

      {/* Mobile Filters Drawer Overlay */}
      {isMobileFiltersOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileFiltersOpen(false)}
        />
      )}

      {/* Sidebar Filters */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-[280px] bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:relative lg:transform-none lg:shadow-none lg:w-1/4 lg:z-auto lg:bg-transparent flex flex-col max-h-screen lg:max-h-none
        ${isMobileFiltersOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between p-4 lg:hidden border-b border-slate-200">
          <h2 className="font-display font-bold text-lg text-primary">Filters</h2>
          <button onClick={() => setIsMobileFiltersOpen(false)} className="p-2 text-secondary hover:text-primary rounded-full hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-grow">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-primary hidden lg:block">Filters</h2>
            {Object.keys(filters).length > 0 && (
              <button 
                onClick={() => setFilters({})}
                className="text-sm text-brand font-medium hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
          <ProductFilters filters={filters} onChange={setFilters} />
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full lg:w-3/4 flex flex-col gap-6">
        {/* Top Bar (Sorting & Results Count) */}
        <div className="hidden lg:flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-secondary font-medium">
            Showing <span className="text-primary font-bold">{products.length}</span> of <span className="text-primary font-bold">{totalCount}</span> products
          </p>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-secondary font-medium">Sort by:</span>
            <Select.Root value={sort} onValueChange={(v) => setSort(v as ProductSortOption)}>
              <Select.Trigger className="inline-flex items-center justify-between rounded-lg px-4 py-2 text-sm gap-2 bg-white border border-slate-200 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand shadow-sm font-medium text-primary w-[160px]">
                <Select.Value />
                <Select.Icon>
                  <ChevronDown className="w-4 h-4 text-secondary" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="overflow-hidden bg-white rounded-lg shadow-lg border border-slate-200 z-50">
                  <Select.Viewport className="p-2">
                    <Select.Item value="newest" className="relative flex items-center px-8 py-2 text-sm text-primary font-medium rounded-md cursor-pointer select-none hover:bg-slate-100 focus:bg-slate-100 outline-none data-[state=checked]:text-brand data-[state=checked]:bg-brand-50">
                      <Select.ItemText>Newest Arrivals</Select.ItemText>
                    </Select.Item>
                    <Select.Item value="price_asc" className="relative flex items-center px-8 py-2 text-sm text-primary font-medium rounded-md cursor-pointer select-none hover:bg-slate-100 focus:bg-slate-100 outline-none data-[state=checked]:text-brand data-[state=checked]:bg-brand-50">
                      <Select.ItemText>Price: Low to High</Select.ItemText>
                    </Select.Item>
                    <Select.Item value="price_desc" className="relative flex items-center px-8 py-2 text-sm text-primary font-medium rounded-md cursor-pointer select-none hover:bg-slate-100 focus:bg-slate-100 outline-none data-[state=checked]:text-brand data-[state=checked]:bg-brand-50">
                      <Select.ItemText>Price: High to Low</Select.ItemText>
                    </Select.Item>
                    <Select.Item value="name_asc" className="relative flex items-center px-8 py-2 text-sm text-primary font-medium rounded-md cursor-pointer select-none hover:bg-slate-100 focus:bg-slate-100 outline-none data-[state=checked]:text-brand data-[state=checked]:bg-brand-50">
                      <Select.ItemText>Name: A to Z</Select.ItemText>
                    </Select.Item>
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
        </div>

        {/* Product Grid */}
        <ProductList
          products={products}
          isLoading={isLoading}
          isFetchingNextPage={isFetchingNextPage}
          hasNextPage={!!hasNextPage}
          error={error}
          fetchNextPage={fetchNextPage}
        />
      </div>
    </div>
  )
}
