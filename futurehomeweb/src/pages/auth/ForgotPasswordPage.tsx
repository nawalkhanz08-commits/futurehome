import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '@/layouts/AuthLayout'
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/features/auth/validation/authSchemas'
import { useForgotPassword } from '@/features/auth/hooks/useAuthMutations'
import { rateLimit } from '@/lib/rateLimit'
import { cn } from '@/utils/cn'

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const forgotPassword = useForgotPassword()

  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async (data: ForgotPasswordFormData) => {
    if (!rateLimit('forgotPassword', 2000)) {
      console.warn('Too many reset attempts, please wait.')
      return
    }
    await forgotPassword.mutateAsync(data)
    setSent(true)
  }

  return (
    <AuthLayout title="Reset your password" subtitle="We'll send you a secure link to reset your password">
      {sent ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-5"
        >
          <div className="w-16 h-16 rounded-2xl bg-green-500/15 border border-green-500/20 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-green-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Check your email</h3>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              We sent a password reset link to{' '}
              <span className="text-[var(--text-accent)]">{getValues('email')}</span>
            </p>
          </div>
          <Link to="/auth/sign-in" className="btn-primary block text-center py-3">
            Back to Sign In
          </Link>
          <button
            onClick={() => setSent(false)}
            className="text-sm text-[var(--text-muted)] hover:text-white transition-colors"
          >
            Didn't receive it? Try again
          </button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-[var(--text-secondary)]">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={cn('input-base pl-10', errors.email && 'border-red-500/50')}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <motion.button
              type="submit"
              disabled={isSubmitting || forgotPassword.isPending}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-60"
            >
              {isSubmitting || forgotPassword.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Send Reset Link'
              )}
            </motion.button>
          </form>

          <Link
            to="/auth/sign-in"
            className="flex items-center justify-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>
        </div>
      )}
    </AuthLayout>
  )
}
