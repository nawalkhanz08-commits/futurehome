import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Product } from '@/types/product.types'

export interface CartItem {
  product: Product
  quantity: number
}

interface CartStore {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getTotal: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product, quantity = 1) => {
        set((state) => {
          const existingItem = state.items.find(item => item.product.id === product.id)
          
          if (existingItem) {
            // Check stock limits if applicable
            const newQuantity = existingItem.quantity + quantity
            if (product.stock_quantity !== null && newQuantity > product.stock_quantity) {
              return state // Don't add more than stock
            }
            return {
              items: state.items.map(item => 
                item.product.id === product.id 
                  ? { ...item, quantity: newQuantity }
                  : item
              )
            }
          }
          
          return { items: [...state.items, { product, quantity }] }
        })
      },
      
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter(item => item.product.id !== productId)
        }))
      },
      
      updateQuantity: (productId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter(item => item.product.id !== productId) }
          }
          return {
            items: state.items.map(item => 
              item.product.id === productId 
                ? { ...item, quantity }
                : item
            )
          }
        })
      },
      
      clearCart: () => set({ items: [] }),
      
      getTotal: () => {
        return get().items.reduce((total, item) => total + (item.product.price * item.quantity), 0)
      },
      
      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0)
      }
    }),
    {
      name: 'futurehomes-cart-storage'
    }
  )
)
