import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import { propertiesService } from '../services/propertiesService'
import { QUERY_KEYS } from '@/utils/constants'
import { toast } from '@/hooks/useToast'
import type { PropertyFilters } from '@/types/global.types'
import type { Property } from '@/types/global.types'

/** Paginated property listing with filters */
export function useProperties(filters: PropertyFilters = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.properties(filters),
    queryFn: () => propertiesService.getProperties(filters),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

/** Infinite scroll properties */
export function useInfiniteProperties(filters: PropertyFilters = {}) {
  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.properties(filters), 'infinite'],
    queryFn: ({ pageParam = 1 }) =>
      propertiesService.getProperties(filters, pageParam as number),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
  })
}

/** Single property detail */
export function useProperty(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.property(id),
    queryFn: () => propertiesService.getProperty(id),
    enabled: !!id,
  })
}

/** Agent's own listings */
export function useAgentProperties(agentId: string) {
  return useQuery({
    queryKey: ['agent-properties', agentId],
    queryFn: () => propertiesService.getAgentProperties(agentId),
    enabled: !!agentId,
  })
}

/** Create property mutation */
export function useCreateProperty() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: Omit<Property, 'id' | 'created_at' | 'updated_at' | 'views_count'>) =>
      propertiesService.createProperty(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.properties() })
      toast({ title: 'Property listed!', description: 'Your listing is now live.', variant: 'success' })
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to create listing', description: error.message, variant: 'destructive' })
    },
  })
}

/** Update property mutation */
export function useUpdateProperty() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Property> }) =>
      propertiesService.updateProperty(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.property(id) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.properties() })
      toast({ title: 'Listing updated!', variant: 'success' })
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to update listing', description: error.message, variant: 'destructive' })
    },
  })
}

/** Delete property mutation */
export function useDeleteProperty() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => propertiesService.deleteProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.properties() })
      toast({ title: 'Listing removed', variant: 'success' })
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to delete listing', description: error.message, variant: 'destructive' })
    },
  })
}

/** Upload property image mutation */
export function useUploadPropertyImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ propertyId, file }: { propertyId: string; file: File }) =>
      propertiesService.uploadPropertyImage(propertyId, file),
    onSuccess: (_, { propertyId }) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.property(propertyId) })
    },
    onError: (error: Error) => {
      toast({ title: 'Image upload failed', description: error.message, variant: 'destructive' })
    },
  })
}
