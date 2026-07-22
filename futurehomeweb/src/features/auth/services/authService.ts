// @ts-nocheck
import type { AuthError, AuthResponse, Session } from '@supabase/supabase-js'
import { supabase } from '@/services/supabase'

export interface SignUpData {
  email: string
  password: string
  fullName: string
}

export interface SignInData {
  email: string
  password: string
}

export interface ResetPasswordData {
  password: string
}

const authService = {
  /** Sign up with email/password + create profile */
  async signUp({ email, password, fullName }: SignUpData): Promise<AuthResponse> {
    const response = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/verify`,
      },
    })

    return response
  },

  /** Sign in with email/password */
  async signIn({ email, password }: SignInData): Promise<AuthResponse> {
    return supabase.auth.signInWithPassword({ email, password })
  },

  /** Sign in with Google OAuth */
  async signInWithGoogle(): Promise<{ error: AuthError | null }> {
    return supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    })
  },

  /** Sign in with GitHub OAuth */
  async signInWithGitHub(): Promise<{ error: AuthError | null }> {
    return supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  },

  /** Send forgot password email */
  async forgotPassword(email: string): Promise<{ error: AuthError | null }> {
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
  },

  /** Update password (called from reset password page) */
  async updatePassword(newPassword: string): Promise<{ error: AuthError | null; data: { session: Session | null } }> {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword })
    return { error, data: { session: (data as any)?.session ?? null } }
  },

  /** Resend verification email */
  async resendVerification(email: string): Promise<{ error: AuthError | null }> {
    return supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/verify` },
    })
  },

  /** Sign out */
  async signOut(): Promise<{ error: AuthError | null }> {
    return supabase.auth.signOut()
  },

  /** Get current session */
  async getSession() {
    return supabase.auth.getSession()
  },
}

export { authService }

