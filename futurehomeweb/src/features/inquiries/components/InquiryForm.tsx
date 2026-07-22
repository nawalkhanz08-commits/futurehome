import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { z } from 'zod'
import { MessageSquare, Loader2, Send } from 'lucide-react'
import { useCreateInquiry } from '../hooks/useInquiries'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/utils/cn'

const inquirySchema = z.object({
  message: z
    .string()
    .min(20, 'Please write at least 20 characters')
    .max(2000, 'Message is too long'),
})

type InquiryFormData = z.infer<typeof inquirySchema>

interface InquiryFormProps {
  propertyId: string
  agentId: string
  propertyTitle: string
  onSuccess?: () => void
}

export function InquiryForm({ propertyId, agentId, propertyTitle, onSuccess }: InquiryFormProps) {
  const { user } = useAuth()
  const createInquiry = useCreateInquiry()

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<InquiryFormData>({ resolver: zodResolver(inquirySchema) })

  const messageLength = watch('message', '').length

  const onSubmit = async (data: InquiryFormData) => {
    await createInquiry.mutateAsync({ propertyId, agentId, message: data.message })
    reset()
    onSuccess?.()
  }

  if (!user) {
    return (
      <div className="card p-5 text-center">
        <p className="text-sm text-[var(--text-muted)]">
          Please{' '}
          <a href="/auth/sign-in" className="text-[var(--brand)] hover:underline">
            sign in
          </a>{' '}
          to contact the agent.
        </p>
      </div>
    )
  }

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-[var(--brand)]" />
        <h3 className="font-semibold text-[var(--text-primary)]">Contact Agent</h3>
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        Inquiring about: <span className="text-[var(--text-secondary)]">{propertyTitle}</span>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="space-y-1">
          <textarea
            {...register('message')}
            rows={4}
            placeholder="Hi, I'm interested in this property. Could you please provide more information about..."
            className={cn(
              'input-base resize-none',
              errors.message && 'border-red-500/50'
            )}
          />
          <div className="flex items-center justify-between">
            {errors.message ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-red-400"
              >
                {errors.message.message}
              </motion.p>
            ) : (
              <span />
            )}
            <span className={cn('text-xs', messageLength > 1900 ? 'text-red-400' : 'text-[var(--text-muted)]')}>
              {messageLength}/2000
            </span>
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={createInquiry.isPending}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 text-sm disabled:opacity-60"
        >
          {createInquiry.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Send className="w-4 h-4" />
              Send Inquiry
            </>
          )}
        </motion.button>
      </form>
    </div>
  )
}
