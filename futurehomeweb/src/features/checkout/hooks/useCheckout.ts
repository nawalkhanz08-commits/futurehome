import { useMutation } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'

interface OrderPayload {
  userId: string
  subtotal: number
  tax: number
  discount: number
  total: number
  shippingAddress: any
  paymentMethod: 'jazzcash' | 'easypaisa' | 'cod'
  couponCode?: string | null
  items: Array<{
    product_id: string
    quantity: number
    price: number
  }>
}

export function useCheckout() {
  // Coupon Validation Hook
  const validateCoupon = useMutation({
    mutationFn: async (code: string) => {
      const response = await supabase
        .from('coupons')
        .select('*')
        .eq('code', code.toUpperCase())
        .eq('is_active', true)
        .single()

      if (response.error) {
        throw new Error('Invalid or expired coupon')
      }
      return response.data as any
    }
  })

  // Place Order Hook
  const placeOrder = useMutation({
    mutationFn: async (payload: OrderPayload) => {
      // Call the RPC function
      const args: Record<string, any> = {
        p_user_id: payload.userId,
        p_subtotal: payload.subtotal,
        p_tax: payload.tax,
        p_discount: payload.discount,
        p_total: payload.total,
        p_shipping_address: payload.shippingAddress,
        p_payment_method: payload.paymentMethod,
        p_items: payload.items
      }
      
      if (payload.couponCode) {
        args.p_coupon_code = payload.couponCode
      }

      const { data, error } = await (supabase.rpc as any)('place_order', args)

      if (error) {
        throw new Error(error.message || 'Failed to place order')
      }

      return data // Returns the order_id
    }
  })

  return {
    validateCoupon,
    placeOrder
  }
}
