import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { ProductWithDetails, ProductReview, Product } from '@/types/product.types'
import { demoProducts } from '../demoProducts'

export function useProductDetail(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      if (!import.meta.env.VITE_SUPABASE_URL) {
        const demo = demoProducts.find((p) => p.id === id)
        if (demo) return { ...demo, images: [] } as ProductWithDetails
      }
      const response = await supabase
        .from('products')
        .select(`
          *,
          images:product_images(*)
        `)
        .eq('id', id)
        .single()

      const error = response.error
      const data: any = response.data

      if (error || !data) {
        const demo = demoProducts.find((p) => p.id === id)
        if (demo) return { ...demo, images: [] } as ProductWithDetails
        if (error) throw error
      }

      // Sort images by order_index
      if (data && data.images) {
        data.images.sort((a: any, b: any) => a.order_index - b.order_index)
      }
      
      return data as ProductWithDetails
    },
    enabled: !!id,
  })
}

export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: ['product-reviews', productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false })

      if (error) return [] as ProductReview[]
      return data as ProductReview[]
    },
    enabled: !!productId,
  })
}

export function useRelatedProducts(category: string | undefined, currentProductId: string) {
  return useQuery({
    queryKey: ['related-products', category, currentProductId],
    queryFn: async () => {
      if (!category) return []
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('category', category)
        .neq('id', currentProductId)
        .limit(4)

      if (error || !data || data.length === 0) {
        return demoProducts.filter((p) => p.category === category && p.id !== currentProductId).slice(0, 4)
      }
      return data as Product[]
    },
    enabled: !!category && !!currentProductId,
  })
}
