import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchCustomers,
  updateCustomerRole,
  fetchAdminOrders,
  updateOrderStatus,
  type AdminProfile,
  type AdminOrder,
} from '../services/adminService'
import { toast } from '@/hooks/useToast'

const CUSTOMERS_KEY = ['admin', 'customers'] as const
const ORDERS_KEY = ['admin', 'orders'] as const

export function useAdminCustomers() {
  return useQuery({
    queryKey: CUSTOMERS_KEY,
    queryFn: fetchCustomers,
  })
}

export function useUpdateCustomerRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: AdminProfile['role'] }) =>
      updateCustomerRole(userId, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CUSTOMERS_KEY })
      toast({ title: 'Role updated', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}

export function useAdminOrders() {
  return useQuery({
    queryKey: ORDERS_KEY,
    queryFn: fetchAdminOrders,
  })
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: AdminOrder['status'] }) =>
      updateOrderStatus(orderId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDERS_KEY })
      qc.invalidateQueries({ queryKey: ['admin', 'analytics'] })
      toast({ title: 'Order status updated', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}
