import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { signUpSchema, type SignUpFormData } from '../validation/authSchemas'
import { useSignUp } from '../hooks/useAuthMutations'
import { rateLimit } from '@/lib/rateLimit'
import { cn } from '@/utils/cn'

interface PasswordStrengthProps {
  password: string
}

function PasswordStrength({ password }: PasswordStrengthProps) {
  const checks = [
    { label: '8+ characters', pass: password.length >= 8 },
    { label: 'Uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'Number', pass: /[0-9]/.test(password) },
  ]

  const passed = checks.filter((c) => c.pass).length
  const strength = passed === 0 ? 0 : passed === 1 ? 33 : passed === 2 ? 66 : 100
  const strengthColor = strength <= 33 ? '#ef4444' : strength <= 66 ? '#f59e0b' : '#10b981'

  if (!password) return null

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="space-y-2 pt-1"
    >
      <div className="h-1 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: strengthColor }}
          initial={{ width: 0 }}
          animate={{ width: `${strength}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="grid grid-cols-3 gap-1">
        {checks.map((check) => (
          <div key={check.label} className="flex items-center gap-1">
            {check.pass ? (
              <CheckCircle2 className="w-3 h-3 text-green-400 shrink-0" />
            ) : (
              <XCircle className="w-3 h-3 text-white/20 shrink-0" />
            )}
            <span className={cn('text-[10px]', check.pass ? 'text-green-400' : 'text-[var(--text-muted)]')}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const signUp = useSignUp()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  })

  const password = watch('password', '')
  const onSubmit = async (data: SignUpFormData) => {
    if (!rateLimit('signUp', 2000)) {
      console.warn('Too many sign up attempts, please wait.')
      return
    }
    await signUp.mutateAsync(data) 
  }
  const isLoading = isSubmitting || signUp.isPending

  return (
    <div className="w-full space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label htmlFor="fullName" className="block text-sm font-medium text-[var(--text-secondary)]">Full name</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              {...register('fullName')}
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              className={cn('input-base pl-10', errors.fullName && 'border-red-500/50')}
            />
          </div>
          {errors.fullName && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-red-400">
              {errors.fullName.message}
            </motion.p>
          )}
        </div>

        {/* Email */}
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
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-red-400">
              {errors.email.message}
            </motion.p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-sm font-medium text-[var(--text-secondary)]">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              {...register('password')}
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Create a strong password"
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
          <PasswordStrength password={password} />
          {errors.password && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-red-400">
              {errors.password.message}
            </motion.p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-[var(--text-secondary)]">Confirm password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              {...register('confirmPassword')}
              id="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat your password"
              className={cn('input-base pl-10 pr-10', errors.confirmPassword && 'border-red-500/50')}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-red-400">
              {errors.confirmPassword.message}
            </motion.p>
          )}
        </div>

        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={!isLoading ? { y: -1 } : undefined}
          whileTap={!isLoading ? { scale: 0.98 } : undefined}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (<>Create Account <ArrowRight className="w-4 h-4" /></>)}
        </motion.button>
      </form>

      <p className="text-center text-xs text-[var(--text-muted)] bg-green-50 border border-green-200 rounded-lg px-3 py-2">
        Demo store: you can shop and checkout without an account. Accounts activate once the database is connected.
      </p>
      <p className="text-center">
        <Link to="/products" className="text-[var(--text-accent)] font-semibold hover:underline">Continue shopping without account</Link>
      </p>

      <p className="text-center text-sm text-[var(--text-muted)]">
        Already have an account?{' '}
        <Link to="/auth/sign-in" className="text-[var(--text-accent)] hover:text-[var(--text-primary)] font-medium transition-colors">
          Sign in
        </Link>
      </p>

      <p className="text-center text-xs text-[var(--text-muted)]">
        By creating an account, you agree to our{' '}
        <a href="#" className="underline hover:text-[var(--text-primary)] transition-colors">Terms of Service</a>{' '}
        and{' '}
        <a href="#" className="underline hover:text-[var(--text-primary)] transition-colors">Privacy Policy</a>.
      </p>
    </div>
  )
}
