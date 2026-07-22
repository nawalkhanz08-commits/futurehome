import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchBrands,
  createBrand,
  updateBrand,
  deleteBrand,
  type BrandInsert,
  type BrandUpdate,
} from '../services/adminService'
import { toast } from '@/hooks/useToast'

const BRANDS_KEY = ['admin', 'brands'] as const

export function useAdminBrands() {
  return useQuery({
    queryKey: BRANDS_KEY,
    queryFn: fetchBrands,
  })
}

export function useCreateBrand() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: BrandInsert) => createBrand(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BRANDS_KEY })
      toast({ title: 'Brand created', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}

export function useUpdateBrand() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BrandUpdate }) => updateBrand(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BRANDS_KEY })
      toast({ title: 'Brand updated', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}

export function useDeleteBrand() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteBrand(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BRANDS_KEY })
      toast({ title: 'Brand deleted', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}
