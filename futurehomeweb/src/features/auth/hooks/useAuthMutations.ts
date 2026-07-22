import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { toast } from '@/hooks/useToast'
import { supabase } from '@/services/supabase'
import type { SignInFormData, SignUpFormData, ForgotPasswordFormData, ResetPasswordFormData } from '../validation/authSchemas'

export function useSignIn() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: SignInFormData) => authService.signIn(data),
    onSuccess: async ({ data, error }) => {
      if (error) {
        toast({ title: 'Sign in failed', description: error.message, variant: 'destructive' })
        return
      }
      if (data.session) {
        // Fetch profile to check role
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.session.user.id)
          .single()

        toast({ title: 'Welcome back!', variant: 'success' })

        if (profile?.role === 'admin') {
          navigate('/admin/dashboard')
        } else {
          navigate('/dashboard')
        }
      }
    },
    onError: (error: Error) => {
      toast({ title: 'Sign in failed', description: error.message, variant: 'destructive' })
    },
  })
}

export function useSignUp() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: SignUpFormData) =>
      authService.signUp({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
      }),
    onSuccess: ({ data, error }) => {
      if (error) {
        toast({ title: 'Sign up failed', description: error.message, variant: 'destructive' })
        return
      }
      if (data.user) {
        toast({
          title: 'Account created!',
          description: 'Please check your email to verify your account.',
          variant: 'success',
        })
        navigate('/auth/verify-email', { state: { email: data.user.email } })
      }
    },
    onError: (error: Error) => {
      toast({ title: 'Sign up failed', description: error.message, variant: 'destructive' })
    },
  })
}

export function useSignInWithGoogle() {
  return useMutation({
    mutationFn: () => authService.signInWithGoogle(),
    onError: (error: Error) => {
      toast({ title: 'Google sign in failed', description: error.message, variant: 'destructive' })
    },
  })
}

export function useSignInWithGitHub() {
  return useMutation({
    mutationFn: () => authService.signInWithGitHub(),
    onError: (error: Error) => {
      toast({ title: 'GitHub sign in failed', description: error.message, variant: 'destructive' })
    },
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (data: ForgotPasswordFormData) => authService.forgotPassword(data.email),
    onSuccess: ({ error }) => {
      if (error) {
        toast({ title: 'Failed to send reset email', description: error.message, variant: 'destructive' })
        return
      }
      toast({
        title: 'Reset email sent!',
        description: 'Check your inbox for the password reset link.',
        variant: 'success',
      })
    },
  })
}

export function useResetPassword() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: ResetPasswordFormData) => authService.updatePassword(data.password),
    onSuccess: ({ error }) => {
      if (error) {
        toast({ title: 'Password reset failed', description: error.message, variant: 'destructive' })
        return
      }
      toast({
        title: 'Password updated!',
        description: 'You can now sign in with your new password.',
        variant: 'success',
      })
      navigate('/auth/sign-in')
    },
  })
}

export function useSignOut() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => authService.signOut(),
    onSuccess: () => {
      navigate('/')
    },
  })
}
