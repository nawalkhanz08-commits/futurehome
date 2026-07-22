import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import type { Database } from '@/types/database.types'

export type Order = Database['public']['Tables']['orders']['Row'] & {
  profiles: { full_name: string; email: string } | null
}

export type Quotation = Database['public']['Tables']['quotations']['Row']

export function useAdminOrders() {
  return useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id (full_name, email)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Order[]
    },
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      
      // Trigger edge function for email notification
      await supabase.functions.invoke('send-email-notification', {
        body: { type: 'order_status_update', orderId: id, status },
      })
      
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
    },
  })
}

export function useAdminQuotations() {
  return useQuery({
    queryKey: ['admin-quotations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quotations')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Quotation[]
    },
  })
}

export function useUpdateQuotationStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status, estimated_price }: { id: string; status: string, estimated_price?: number }) => {
      const { data, error } = await supabase
        .from('quotations')
        .update({ status, estimated_price })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      
      // Trigger edge function for email notification
      await supabase.functions.invoke('send-email-notification', {
        body: { type: 'quotation_status_update', quotationId: id, status },
      })
      
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-quotations'] })
    },
  })
}
