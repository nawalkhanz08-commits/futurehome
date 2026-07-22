import { motion } from 'framer-motion'
import { useLocation, Link } from 'react-router-dom'
import { Mail, CheckCircle2 } from 'lucide-react'
import { AuthLayout } from '@/layouts/AuthLayout'
import { authService } from '@/features/auth/services/authService'
import { toast } from '@/hooks/useToast'

export default function VerifyEmailPage() {
  const location = useLocation()
  const email = (location.state as { email?: string })?.email

  const handleResend = async () => {
    if (!email) return
    const { error } = await authService.resendVerification(email)
    if (error) {
      toast({ title: 'Failed to resend', description: error.message, variant: 'destructive' })
    } else {
      toast({ title: 'Verification email sent!', variant: 'success' })
    }
  }

  return (
    <AuthLayout title="Check your inbox" subtitle="We've sent you a verification email">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div className="w-20 h-20 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto">
          <Mail className="w-10 h-10 text-indigo-400" />
        </div>

        <div className="space-y-2">
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
            We sent a verification link to{' '}
            <span className="text-[var(--text-accent)] font-medium">{email ?? 'your email address'}</span>.
            Click the link in the email to verify your account.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-[var(--text-muted)] bg-[var(--bg-elevated)] rounded-xl p-4">
            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
            Check your spam folder if you don't see it
          </div>
          <button
            onClick={handleResend}
            className="text-sm text-[var(--text-accent)] hover:text-white transition-colors underline"
          >
            Resend verification email
          </button>
        </div>

        <Link to="/auth/sign-in" className="btn-primary block text-center py-3">
          Go to Sign In
        </Link>
      </motion.div>
    </AuthLayout>
  )
}
