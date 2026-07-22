import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { favoritesService } from '../services/favoritesService'
import { QUERY_KEYS } from '@/utils/constants'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from '@/hooks/useToast'

/** Get all user favorites */
export function useFavorites() {
  const { user } = useAuth()

  return useQuery({
    queryKey: QUERY_KEYS.favorites(user?.id ?? ''),
    queryFn: () => favoritesService.getUserFavorites(user!.id),
    enabled: !!user?.id,
  })
}

/** Check if a specific property is favorited */
export function useIsFavorited(propertyId: string) {
  const { user } = useAuth()

  return useQuery({
    queryKey: QUERY_KEYS.isFavorited(user?.id ?? '', propertyId),
    queryFn: () => favoritesService.isFavorited(user!.id, propertyId),
    enabled: !!user?.id && !!propertyId,
  })
}

/** Toggle favorite with optimistic update */
export function useToggleFavorite(propertyId: string) {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const favKey = QUERY_KEYS.isFavorited(user?.id ?? '', propertyId)
  const allKey = QUERY_KEYS.favorites(user?.id ?? '')

  return useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Must be signed in to save favorites')
      const isFav = await favoritesService.isFavorited(user.id, propertyId)
      if (isFav) {
        await favoritesService.removeFavorite(user.id, propertyId)
        return false
      } else {
        await favoritesService.addFavorite(user.id, propertyId)
        return true
      }
    },

    // Optimistic update
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: favKey })
      const previous = queryClient.getQueryData<boolean>(favKey)
      queryClient.setQueryData(favKey, !previous)
      return { previous }
    },

    onSuccess: (isFavorited) => {
      toast({
        title: isFavorited ? '❤️ Saved to favorites' : 'Removed from favorites',
        variant: isFavorited ? 'success' : 'default',
      })
    },

    onError: (_err, _vars, context) => {
      // Rollback optimistic update
      if (context?.previous !== undefined) {
        queryClient.setQueryData(favKey, context.previous)
      }
      toast({ title: 'Something went wrong', description: 'Please try again.', variant: 'destructive' })
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: allKey })
      queryClient.invalidateQueries({ queryKey: favKey })
    },
  })
}
