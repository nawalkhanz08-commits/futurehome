// @ts-nocheck
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { useAuth } from '@/contexts/AuthContext'

export interface EcommerceDashboardStats {
  totalOrders: number
  totalSpent: number
  pendingOrders: number
  deliveredOrders: number
  wishlistItems: number
}

export interface RecentOrder {
  id: string
  status: string
  total: number
  payment_method: string
  payment_status: string
  created_at: string
  item_count: number
}

async function fetchEcommerceStats(userId: string): Promise<EcommerceDashboardStats> {
  const { data: orders } = await supabase
    .from('orders')
    .select('id, status, total, payment_status')
    .eq('user_id', userId)

  const orderList = orders ?? []
  const totalSpent = orderList.reduce((sum, o) => sum + (o.total ?? 0), 0)
  const pendingOrders = orderList.filter(o => ['pending', 'processing'].includes(o.status)).length
  const deliveredOrders = orderList.filter(o => o.status === 'delivered').length

  const { count: wishlistItems } = await supabase
    .from('product_favorites')
    .select('id', { count: 'exact' })
    .eq('user_id', userId)

  return {
    totalOrders: orderList.length,
    totalSpent,
    pendingOrders,
    deliveredOrders,
    wishlistItems: wishlistItems ?? 0,
  }
}

async function fetchRecentOrders(userId: string): Promise<RecentOrder[]> {
  const { data: orders } = await supabase
    .from('orders')
    .select('id, status, total, payment_method, payment_status, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(5)

  if (!orders || orders.length === 0) return []

  // Fetch item counts per order
  const orderIds = orders.map(o => o.id)
  const { data: items } = await supabase
    .from('order_items')
    .select('order_id')
    .in('order_id', orderIds)

  const itemCounts: Record<string, number> = {}
  for (const item of items ?? []) {
    itemCounts[item.order_id] = (itemCounts[item.order_id] ?? 0) + 1
  }

  return orders.map(o => ({
    ...o,
    item_count: itemCounts[o.id] ?? 0,
  }))
}

export function useDashboardStats() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['ecommerce-dashboard-stats', user?.id],
    queryFn: () => fetchEcommerceStats(user!.id),
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 2,
  })
}

export function useRecentOrders() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['recent-orders', user?.id],
    queryFn: () => fetchRecentOrders(user!.id),
    enabled: !!user?.id,
    staleTime: 1000 * 60 * 2,
  })
}
