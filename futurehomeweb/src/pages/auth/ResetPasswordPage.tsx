import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, Loader2 } from 'lucide-react'
import { AuthLayout } from '@/layouts/AuthLayout'
import { resetPasswordSchema, type ResetPasswordFormData } from '@/features/auth/validation/authSchemas'
import { useResetPassword } from '@/features/auth/hooks/useAuthMutations'
import { rateLimit } from '@/lib/rateLimit'
import { cn } from '@/utils/cn'

export default function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false)
  const resetPassword = useResetPassword()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  })

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!rateLimit('resetPassword', 2000)) {
      console.warn('Too many reset attempts, please wait.')
      return
    }
    await resetPassword.mutateAsync(data)
  }

  return (
    <AuthLayout title="Set new password" subtitle="Choose a strong password for your account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-sm font-medium text-[var(--text-secondary)]">New Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              {...register('password')}
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a new strong password"
              className={cn('input-base pl-10 pr-10', errors.password && 'border-red-500/50')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-[var(--text-secondary)]">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              {...register('confirmPassword')}
              id="confirmPassword"
              type="password"
              placeholder="Repeat your new password"
              className={cn('input-base pl-10', errors.confirmPassword && 'border-red-500/50')}
            />
          </div>
          {errors.confirmPassword && <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>}
        </div>

        <motion.button
          type="submit"
          disabled={isSubmitting || resetPassword.isPending}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-60"
        >
          {isSubmitting || resetPassword.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            'Update Password'
          )}
        </motion.button>
      </form>
    </AuthLayout>
  )
}
