import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchAdminAnalytics,
  fetchMonthlyRevenue,
  fetchUserGrowth,
  fetchLowStockProducts,
} from '../services/adminService'

export const ADMIN_KEYS = {
  analytics: ['admin', 'analytics'] as const,
  monthlyRevenue: (months: number) => ['admin', 'monthly-revenue', months] as const,
  userGrowth: (months: number) => ['admin', 'user-growth', months] as const,
  lowStock: ['admin', 'low-stock'] as const,
}

export function useAdminAnalytics() {
  return useQuery({
    queryKey: ADMIN_KEYS.analytics,
    queryFn: fetchAdminAnalytics,
    staleTime: 1000 * 60 * 5, // 5 min
  })
}

export function useMonthlyRevenue(monthsBack = 12) {
  return useQuery({
    queryKey: ADMIN_KEYS.monthlyRevenue(monthsBack),
    queryFn: () => fetchMonthlyRevenue(monthsBack),
    staleTime: 1000 * 60 * 5,
  })
}

export function useUserGrowth(monthsBack = 12) {
  return useQuery({
    queryKey: ADMIN_KEYS.userGrowth(monthsBack),
    queryFn: () => fetchUserGrowth(monthsBack),
    staleTime: 1000 * 60 * 5,
  })
}

export function useLowStockProducts(threshold = 10) {
  return useQuery({
    queryKey: ADMIN_KEYS.lowStock,
    queryFn: () => fetchLowStockProducts(threshold),
    staleTime: 1000 * 60 * 2, // 2 min
  })
}
