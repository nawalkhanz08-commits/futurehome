import { AuthLayout } from '@/layouts/AuthLayout'
import { SignInForm } from '@/features/auth/components/SignInForm'
import { PublicOnlyRoute } from '@/features/auth/components/ProtectedRoute'

export default function SignInPage() {
  return (
    <PublicOnlyRoute>
      <AuthLayout
        title="Welcome back"
        subtitle="Sign in to your FutureHome account"
      >
        <SignInForm />
      </AuthLayout>
    </PublicOnlyRoute>
  )
}
