import { AuthLayout } from '@/layouts/AuthLayout'
import { SignUpForm } from '@/features/auth/components/SignUpForm'
import { PublicOnlyRoute } from '@/features/auth/components/ProtectedRoute'

export default function SignUpPage() {
  return (
    <PublicOnlyRoute>
      <AuthLayout
        title="Create your account"
        subtitle="Join 50,000+ users on FutureHomes — it's free"
      >
        <SignUpForm />
      </AuthLayout>
    </PublicOnlyRoute>
  )
}
