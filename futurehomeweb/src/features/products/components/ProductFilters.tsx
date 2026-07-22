import { useState, useEffect } from 'react'
import { ProductFilters as FilterType } from '@/types/product.types'
import { Search } from 'lucide-react'
import * as Slider from '@radix-ui/react-slider'
import * as Checkbox from '@radix-ui/react-checkbox'
import { Check } from 'lucide-react'

interface ProductFiltersProps {
  filters: FilterType
  onChange: (filters: FilterType) => void
}

const CATEGORIES = ['all', 'Solar Energy', 'EV Mobility', 'Electrical Solutions', 'Sanitary Solutions', 'Home Essentials']
const BRANDS = ['SunPower', 'Tesla', 'Enphase', 'Enel X', 'ChargePoint', 'Kohler', 'Lutron']

export function ProductFilters({ filters, onChange }: ProductFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || '')
  
  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange({ ...filters, search: searchValue })
    }, 500)
    return () => clearTimeout(timer)
  }, [searchValue])

  const handleBrandToggle = (brand: string) => {
    const currentBrands = filters.brands || []
    const newBrands = currentBrands.includes(brand)
      ? currentBrands.filter(b => b !== brand)
      : [...currentBrands, brand]
    onChange({ ...filters, brands: newBrands })
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Search */}
      <div>
        <h3 className="font-semibold text-primary mb-3">Search</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            className="input-base !pl-10 w-full bg-white"
            placeholder="Search products..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-semibold text-primary mb-3">Category</h3>
        <div className="flex flex-col gap-2">
          {CATEGORIES.map(category => (
            <label key={category} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="category"
                className="accent-brand w-4 h-4"
                checked={(filters.category || 'all') === category}
                onChange={() => onChange({ ...filters, category })}
              />
              <span className="text-sm text-secondary hover:text-primary transition-colors">
                {category === 'all' ? 'All Categories' : category}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-semibold text-primary mb-3">Price Range</h3>
        <div className="px-2 mb-6">
          <Slider.Root
            className="relative flex items-center select-none touch-none w-full h-5"
            defaultValue={[0, 1000000]}
            max={1000000}
            step={10000}
            value={[filters.minPrice ?? 0, filters.maxPrice ?? 1000000]}
            onValueChange={([min, max]) => onChange({ ...filters, minPrice: min, maxPrice: max })}
          >
            <Slider.Track className="bg-slate-200 relative grow rounded-full h-[3px]">
              <Slider.Range className="absolute bg-brand rounded-full h-full" />
            </Slider.Track>
            <Slider.Thumb className="block w-4 h-4 bg-white shadow-[0_2px_10px] shadow-black/20 rounded-full hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-brand" />
            <Slider.Thumb className="block w-4 h-4 bg-white shadow-[0_2px_10px] shadow-black/20 rounded-full hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-brand" />
          </Slider.Root>
        </div>
        <div className="flex items-center justify-between text-sm text-secondary">
          <span>Rs {filters.minPrice?.toLocaleString() ?? 0}</span>
          <span>Rs {filters.maxPrice?.toLocaleString() ?? "1,000,000"}</span>
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="font-semibold text-primary mb-3">Brands</h3>
        <div className="flex flex-col gap-2">
          {BRANDS.map(brand => (
            <label key={brand} className="flex items-center gap-3 cursor-pointer group">
              <Checkbox.Root
                className="flex items-center justify-center w-5 h-5 bg-white border border-slate-300 rounded hover:border-brand focus:outline-none focus:ring-2 focus:ring-brand data-[state=checked]:bg-brand data-[state=checked]:border-brand transition-colors"
                checked={(filters.brands || []).includes(brand)}
                onCheckedChange={() => handleBrandToggle(brand)}
              >
                <Checkbox.Indicator className="text-white">
                  <Check className="w-3 h-3" />
                </Checkbox.Indicator>
              </Checkbox.Root>
              <span className="text-sm text-secondary group-hover:text-primary transition-colors">
                {brand}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center justify-between cursor-pointer group p-3 bg-white rounded-lg border border-slate-200 shadow-sm hover:border-brand/50 transition-colors">
          <span className="font-semibold text-primary text-sm">In Stock Only</span>
          <Checkbox.Root
            className="flex items-center justify-center w-5 h-5 bg-white border border-slate-300 rounded hover:border-brand focus:outline-none focus:ring-2 focus:ring-brand data-[state=checked]:bg-brand data-[state=checked]:border-brand transition-colors"
            checked={filters.inStockOnly || false}
            onCheckedChange={(checked) => onChange({ ...filters, inStockOnly: checked as boolean })}
          >
            <Checkbox.Indicator className="text-white">
              <Check className="w-3 h-3" />
            </Checkbox.Indicator>
          </Checkbox.Root>
        </label>
      </div>
    </div>
  )
}
