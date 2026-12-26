import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { signInSchema, type SignInFormData } from '../validation/authSchemas'
import { useSignIn } from '../hooks/useAuthMutations'
import { rateLimit } from '@/lib/rateLimit'
import { cn } from '@/utils/cn'

export function SignInForm() {
  const [showPassword, setShowPassword] = useState(false)
  const signIn = useSignIn()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
  })

  const onSubmit = async (data: SignInFormData) => {
    if (!rateLimit('signIn', 2000)) {
      // Could show a toast here in a real app
      console.warn('Too many sign in attempts, please wait.')
      return
    }
    await signIn.mutateAsync(data)
  }

  const isLoading = isSubmitting || signIn.isPending

  return (
    <div className="w-full space-y-6">
      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-[var(--text-secondary)]">
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              {...register('email')}
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={cn(
                'input-base pl-10',
                errors.email && 'border-red-500/50 focus:border-red-500 focus:shadow-none'
              )}
            />
          </div>
          {errors.email && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-red-400"
            >
              {errors.email.message}
            </motion.p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-[var(--text-secondary)]">
              Password
            </label>
            <Link
              to="/auth/forgot-password"
              className="text-xs text-[var(--brand)] hover:underline transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              {...register('password')}
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              className={cn(
                'input-base pl-10 pr-10',
                errors.password && 'border-red-500/50 focus:border-red-500'
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-red-400"
            >
              {errors.password.message}
            </motion.p>
          )}
        </div>

        {/* Submit */}
        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={!isLoading ? { y: -1 } : undefined}
          whileTap={!isLoading ? { scale: 0.98 } : undefined}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              Sign In
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </motion.button>
      </form>

      <p className="text-center text-xs text-[var(--text-muted)] bg-green-50 border border-green-200 rounded-lg px-3 py-2">
        Demo store: browse products without signing in. Accounts activate once the database is connected.
      </p>

      {/* Sign up link */}
      <p className="text-center text-sm text-[var(--text-muted)]">
        Don't have an account?{' '}
        <Link
          to="/auth/sign-up"
          className="text-[var(--text-accent)] hover:text-[var(--text-primary)] font-medium transition-colors"
        >
          Create one free
        </Link>
      </p>
    </div>
  )
}
