import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  type AdminProductInsert,
  type AdminProductUpdate,
} from '../services/adminService'
import { toast } from '@/hooks/useToast'

const PRODUCTS_KEY = ['admin', 'products'] as const

export function useAdminProducts() {
  return useQuery({
    queryKey: PRODUCTS_KEY,
    queryFn: fetchAdminProducts,
  })
}

export function useCreateAdminProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: AdminProductInsert) => createAdminProduct(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY })
      qc.invalidateQueries({ queryKey: ['admin', 'analytics'] })
      qc.invalidateQueries({ queryKey: ['admin', 'low-stock'] })
      toast({ title: 'Product created', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}

export function useUpdateAdminProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: AdminProductUpdate }) =>
      updateAdminProduct(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY })
      qc.invalidateQueries({ queryKey: ['admin', 'low-stock'] })
      toast({ title: 'Product updated', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}

export function useDeleteAdminProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteAdminProduct(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY })
      qc.invalidateQueries({ queryKey: ['admin', 'analytics'] })
      toast({ title: 'Product deleted', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}
