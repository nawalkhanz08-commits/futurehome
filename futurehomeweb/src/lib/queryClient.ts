import { QueryClient } from '@tanstack/react-query'
import { toast } from '@/hooks/useToast'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10,   // 10 minutes
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors (auth/validation issues)
        if (error instanceof Error && error.message.includes('4')) return false
        return failureCount < 2
      },
      refetchOnWindowFocus: import.meta.env.PROD,
    },
    mutations: {
      onError: (error) => {
        toast({
          title: 'Something went wrong',
          description: error instanceof Error ? error.message : 'Please try again.',
          variant: 'destructive',
        })
      },
    },
  },
})
