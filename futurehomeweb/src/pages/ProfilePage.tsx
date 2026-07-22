import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Phone, Camera, Loader2, ShieldCheck } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useProfile, useUpdateProfile, useUploadAvatar } from '@/features/profile/hooks/useProfile'
import { useAuth } from '@/contexts/AuthContext'
import { Skeleton } from '@/components/shared/LoadingSpinner'
import { getInitials } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { pageVariants } from '@/lib/animations'

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  bio: z.string().max(500, 'Bio is too long').optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

export default function ProfilePage() {
  const { user } = useAuth()
  const { data: profile, isLoading } = useProfile(user?.id)
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    values: {
      full_name: profile?.full_name ?? '',
      phone: profile?.phone ?? '',
      bio: profile?.bio ?? '',
    },
  })

  const onSubmit = async (data: ProfileFormData) => {
    await updateProfile.mutateAsync(data)
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file')
      return
    }
    await uploadAvatar.mutateAsync(file)
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-6 lg:p-8 space-y-8 max-w-4xl mx-auto">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <div className="grid md:grid-cols-3 gap-8">
            <Skeleton className="h-64 rounded-2xl" />
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="p-6 lg:p-8 space-y-8 max-w-4xl mx-auto"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[var(--brand-muted)] border border-[var(--border-default)] flex items-center justify-center">
            <User className="w-5 h-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">Profile Settings</h1>
            <p className="text-[var(--text-muted)] text-sm">Manage your account information and preferences.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Avatar & Role Info */}
          <div className="space-y-6">
            <div className="card p-6 flex flex-col items-center text-center">
              <div className="relative mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 border-4 border-[var(--bg-surface)] flex items-center justify-center text-2xl font-bold text-white overflow-hidden shadow-xl">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    getInitials(profile?.full_name || 'U')
                  )}
                </div>
                
                {/* Upload Overlay */}
                <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity text-white backdrop-blur-sm">
                  {uploadAvatar.isPending ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <Camera className="w-5 h-5 mb-1" />
                      <span className="text-[10px] font-medium">Change</span>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAvatarChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>
              <h2 className="font-bold text-lg text-[var(--text-primary)]">{profile?.full_name}</h2>
              <p className="text-sm text-[var(--text-muted)]">{profile?.email}</p>

              <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] w-full flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--brand)]" />
                <span className="text-sm font-medium capitalize text-[var(--text-secondary)]">
                  {profile?.role} Account
                </span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-6">
              <h3 className="font-bold text-lg text-[var(--text-primary)] mb-4">Personal Information</h3>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      {...register('full_name')}
                      type="text"
                      className={cn('input-base pl-10', errors.full_name && 'border-red-500/50')}
                    />
                  </div>
                  {errors.full_name && <p className="text-xs text-red-400">{errors.full_name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      value={profile?.email || ''}
                      disabled
                      type="email"
                      className="input-base pl-10 opacity-70 cursor-not-allowed bg-[var(--bg-base)]"
                    />
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)]">Email cannot be changed directly.</p>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      {...register('phone')}
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      className={cn('input-base pl-10', errors.phone && 'border-red-500/50')}
                    />
                  </div>
                  {errors.phone && <p className="text-xs text-red-400">{errors.phone.message}</p>}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-medium text-[var(--text-secondary)]">Bio</label>
                  <textarea
                    {...register('bio')}
                    rows={4}
                    placeholder="Tell us a bit about yourself..."
                    className={cn('input-base resize-none', errors.bio && 'border-red-500/50')}
                  />
                  {errors.bio && <p className="text-xs text-red-400">{errors.bio.message}</p>}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={!isDirty || updateProfile.isPending}
                  className="btn-primary py-2 px-6 disabled:opacity-50"
                >
                  {updateProfile.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  )
}
