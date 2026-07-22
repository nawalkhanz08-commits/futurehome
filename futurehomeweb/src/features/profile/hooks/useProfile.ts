import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { profileService } from '../services/profileService'
import { QUERY_KEYS } from '@/utils/constants'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from '@/hooks/useToast'
import type { Profile } from '@/types/global.types'

export function useProfile(userId?: string) {
  const { user } = useAuth()
  const targetId = userId ?? user?.id

  return useQuery({
    queryKey: QUERY_KEYS.profile(targetId ?? ''),
    queryFn: () => profileService.getProfile(targetId!),
    enabled: !!targetId,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const { user, refreshProfile } = useAuth()

  return useMutation({
    mutationFn: (updates: Partial<Profile>) => profileService.updateProfile(user!.id, updates),
    onSuccess: async () => {
      await refreshProfile()
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile(user?.id ?? '') })
      toast({ title: 'Profile updated!', variant: 'success' })
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to update profile', description: error.message, variant: 'destructive' })
    },
  })
}

export function useUploadAvatar() {
  const queryClient = useQueryClient()
  const { user, refreshProfile } = useAuth()

  return useMutation({
    mutationFn: (file: File) => profileService.uploadAvatar(user!.id, file),
    onSuccess: async () => {
      await refreshProfile()
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile(user?.id ?? '') })
      toast({ title: 'Avatar updated!', variant: 'success' })
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to upload avatar', description: error.message, variant: 'destructive' })
    },
  })
}
