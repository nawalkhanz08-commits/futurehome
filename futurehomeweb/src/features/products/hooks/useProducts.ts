import { useInfiniteQuery } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { ProductFilters, ProductSortOption, Product } from '@/types/product.types'
import { demoProducts } from '../demoProducts'

const PRODUCTS_PER_PAGE = 12

export const useProducts = (filters: ProductFilters, sort: ProductSortOption) => {
  return useInfiniteQuery({
    queryKey: ['products', filters, sort],
    queryFn: async ({ pageParam = 0 }) => {
      // No database configured: return demo catalogue immediately (no waiting).
      if (!import.meta.env.VITE_SUPABASE_URL) {
        let list = demoProducts.filter((p) =>
          (!filters.search || p.title.toLowerCase().includes(filters.search.toLowerCase())) &&
          (!filters.category || filters.category === 'all' || p.category === filters.category) &&
          (filters.minPrice === undefined || p.price >= filters.minPrice) &&
          (filters.maxPrice === undefined || p.price <= filters.maxPrice))
        if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price)
        if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price)
        if (sort === 'name_asc') list = [...list].sort((a, b) => a.title.localeCompare(b.title))
        return { products: pageParam === 0 ? list : [], count: list.length, nextPage: undefined }
      }
      let query = supabase
        .from('products')
        .select('*', { count: 'exact' })

      // Apply search
      if (filters.search) {
        query = query.ilike('title', `%${filters.search}%`)
      }

      // Apply category filter
      if (filters.category && filters.category !== 'all') {
        query = query.eq('category', filters.category)
      }

      // Apply brand filters
      if (filters.brands && filters.brands.length > 0) {
        query = query.in('brand', filters.brands)
      }

      // Apply price range
      if (filters.minPrice !== undefined) {
        query = query.gte('price', filters.minPrice)
      }
      if (filters.maxPrice !== undefined) {
        query = query.lte('price', filters.maxPrice)
      }

      // Apply availability
      if (filters.inStockOnly) {
        query = query.eq('is_available', true)
      }

      // Apply sorting
      switch (sort) {
        case 'newest':
          query = query.order('created_at', { ascending: false })
          break
        case 'price_asc':
          query = query.order('price', { ascending: true })
          break
        case 'price_desc':
          query = query.order('price', { ascending: false })
          break
        case 'name_asc':
          query = query.order('title', { ascending: true })
          break
      }

      // Apply pagination
      const from = pageParam * PRODUCTS_PER_PAGE
      const to = from + PRODUCTS_PER_PAGE - 1
      query = query.range(from, to)

      const { data, error, count } = await query

      if (error || !data || data.length === 0) {
        // Supabase not configured yet: show the demo catalogue instead of an empty store.
        let list = demoProducts.filter((p) =>
          (!filters.search || p.title.toLowerCase().includes(filters.search.toLowerCase())) &&
          (!filters.category || filters.category === 'all' || p.category === filters.category) &&
          (filters.minPrice === undefined || p.price >= filters.minPrice) &&
          (filters.maxPrice === undefined || p.price <= filters.maxPrice))
        if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price)
        if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price)
        if (sort === 'name_asc') list = [...list].sort((a, b) => a.title.localeCompare(b.title))
        return { products: pageParam === 0 ? list : [], count: list.length, nextPage: undefined }
      }

      return {
        products: data as Product[],
        count: count ?? 0,
        nextPage: data.length === PRODUCTS_PER_PAGE ? pageParam + 1 : undefined,
      }
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  })
}
