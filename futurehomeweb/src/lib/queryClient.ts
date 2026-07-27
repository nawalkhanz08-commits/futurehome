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
        let msg = error instanceof Error ? error.message : 'Please try again.'
        if (msg.includes('schema cache') || msg.includes('Could not find the function')) {
          msg = 'An unexpected server error occurred. Please try again or contact support.'
        }
        toast({
          title: 'Something went wrong',
          description: msg,
          variant: 'destructive',
        })
      },
    },
  },
})
