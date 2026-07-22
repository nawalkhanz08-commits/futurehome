import { Database } from './database.types'

export type Product = Database['public']['Tables']['products']['Row']
export type ProductImage = Database['public']['Tables']['product_images']['Row']
export type ProductReview = Database['public']['Tables']['product_reviews']['Row']
export type ProductFavorite = Database['public']['Tables']['product_favorites']['Row']

export interface ProductWithDetails extends Product {
  images: ProductImage[]
  reviews?: ProductReview[]
}
export interface ProductFilters {
  search?: string
  category?: string
  brands?: string[]
  minPrice?: number
  maxPrice?: number
  inStockOnly?: boolean
}

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc' | 'name_asc'
