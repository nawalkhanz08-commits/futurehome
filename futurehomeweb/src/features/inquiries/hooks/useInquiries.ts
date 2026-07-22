import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { inquiriesService } from '../services/inquiriesService'
import { QUERY_KEYS } from '@/utils/constants'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from '@/hooks/useToast'
import type { Inquiry } from '@/types/global.types'

export function useBuyerInquiries() {
  const { user } = useAuth()
  return useQuery({
    queryKey: QUERY_KEYS.inquiries(user?.id ?? ''),
    queryFn: () => inquiriesService.getBuyerInquiries(user!.id),
    enabled: !!user?.id,
  })
}

export function useAgentInquiries() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['agent-inquiries', user?.id ?? ''],
    queryFn: () => inquiriesService.getAgentInquiries(user!.id),
    enabled: !!user?.id,
  })
}

export function useCreateInquiry() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (data: { propertyId: string; agentId: string; message: string }) =>
      inquiriesService.createInquiry({
        ...data,
        buyerId: user!.id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.inquiries(user?.id ?? '') })
      toast({
        title: 'Inquiry sent!',
        description: 'The agent will be in touch soon.',
        variant: 'success',
      })
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to send inquiry', description: error.message, variant: 'destructive' })
    },
  })
}

export function useUpdateInquiryStatus() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Inquiry['status'] }) =>
      inquiriesService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-inquiries', user?.id] })
    },
  })
}
