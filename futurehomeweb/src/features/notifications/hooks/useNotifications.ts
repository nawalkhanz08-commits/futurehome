// @ts-nocheck
import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { QUERY_KEYS } from '@/utils/constants'
import { useAuth } from '@/contexts/AuthContext'
import type { Notification } from '@/types/global.types'

const notificationsService = {
  async getNotifications(userId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) throw new Error(error.message)
    return data ?? []
  },

  async markAllRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true } as any)
      .eq('user_id', userId)
      .eq('is_read', false)

    if (error) throw new Error(error.message)
  },

  async markRead(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true } as any)
      .eq('id', notificationId)

    if (error) throw new Error(error.message)
  },
}

export function useNotifications() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: QUERY_KEYS.notifications(user?.id ?? ''),
    queryFn: () => notificationsService.getNotifications(user!.id),
    enabled: !!user?.id,
  })

  // Real-time subscription
  useEffect(() => {
    if (!user?.id) return

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications(user.id) })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [user?.id, queryClient])

  const unreadCount = (query.data ?? []).filter((n) => !n.is_read).length

  return { ...query, unreadCount }
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: () => notificationsService.markAllRead(user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications(user?.id ?? '') })
    },
  })
}

