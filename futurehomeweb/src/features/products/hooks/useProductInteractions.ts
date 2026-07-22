import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Product } from '@/types/product.types'

// Recently Viewed Hook (LocalStorage)
const RECENT_PRODUCTS_KEY = 'futurehomes_recent_products'

export function useRecentlyViewed(currentProduct?: Product) {
  const [recent, setRecent] = useState<Product[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_PRODUCTS_KEY)
      let parsed: Product[] = stored ? JSON.parse(stored) : []

      if (currentProduct) {
        // Remove if already exists
        parsed = parsed.filter(p => p.id !== currentProduct.id)
        // Add to front
        parsed.unshift(currentProduct)
        // Keep only last 10
        if (parsed.length > 10) parsed = parsed.slice(0, 10)
        
        localStorage.setItem(RECENT_PRODUCTS_KEY, JSON.stringify(parsed))
      }
      
      // If we are viewing a product, don't show it in the recent list for that page
      if (currentProduct) {
        setRecent(parsed.filter(p => p.id !== currentProduct.id))
      } else {
        setRecent(parsed)
      }
    } catch (e) {
      console.error('Failed to parse recent products', e)
    }
  }, [currentProduct?.id])

  return recent
}

// Compare Products Hook (LocalStorage)
const COMPARE_PRODUCTS_KEY = 'futurehomes_compare_products'

export function useProductCompare() {
  const [compareList, setCompareList] = useState<Product[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COMPARE_PRODUCTS_KEY)
      if (stored) setCompareList(JSON.parse(stored))
    } catch (e) {
      console.error('Failed to parse compare products', e)
    }
  }, [])

  const toggleCompare = (product: Product) => {
    setCompareList(prev => {
      const exists = prev.find(p => p.id === product.id)
      const newList = exists 
        ? prev.filter(p => p.id !== product.id)
        : [...prev, product].slice(0, 4) // max 4 items to compare
        
      localStorage.setItem(COMPARE_PRODUCTS_KEY, JSON.stringify(newList))
      return newList
    })
  }

  const isInCompare = (id: string) => compareList.some(p => p.id === id)

  return {
    compareList,
    toggleCompare,
    isInCompare,
    isFull: compareList.length >= 4
  }
}

// Wishlist Hook (Supabase)
export function useProductWishlist() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: favorites = [] } = useQuery({
    queryKey: ['product-favorites', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_favorites')
        .select('product_id')
        .eq('user_id', user?.id as string)

      if (error) throw error
      return data.map((f: { product_id: string }) => f.product_id)
    },
    enabled: !!user?.id
  })

  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ productId, isFavorite }: { productId: string, isFavorite: boolean }) => {
      if (!user) throw new Error('Must be logged in')

      if (isFavorite) {
        // Remove
        const { error } = await supabase
          .from('product_favorites')
          .delete()
          .match({ user_id: user.id, product_id: productId })
        if (error) throw error
      } else {
        // Add
        const { error } = await supabase
          .from('product_favorites')
          .insert({ user_id: user.id, product_id: productId } as any)
        if (error) throw error
      }
    },
    onMutate: async ({ productId, isFavorite }) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['product-favorites', user?.id] })
      const previous = queryClient.getQueryData(['product-favorites', user?.id])
      
      queryClient.setQueryData(['product-favorites', user?.id], (old: string[] = []) => {
        return isFavorite 
          ? old.filter(id => id !== productId)
          : [...old, productId]
      })
      return { previous }
    },
    onError: (_err, _newTodo, context) => {
      queryClient.setQueryData(['product-favorites', user?.id], context?.previous)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['product-favorites', user?.id] })
    }
  })

  return {
    favorites,
    isFavorite: (productId: string) => favorites.includes(productId),
    toggleFavorite: (productId: string, isFavorite: boolean) => 
      toggleFavoriteMutation.mutate({ productId, isFavorite }),
    isPending: toggleFavoriteMutation.isPending
  }
}
