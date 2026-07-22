// @ts-nocheck
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  User, Package, Heart, Bell, Settings, Lock,
  Camera, Loader2, ShieldCheck, Mail, Phone, FileText,
  CheckCircle2, Clock, Truck, XCircle, Trash2, Eye,
  ShoppingBag, ArrowRight, ChevronRight, Check, LogOut,
  AlertCircle, Zap, Edit3,
} from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useAuth } from '@/contexts/AuthContext'
import { getInitials } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import {
  useProfile, useUpdateProfile, useUploadAvatar, useChangePassword,
  useOrders, useWishlist, useRemoveFromWishlist,
  useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead,
} from '@/features/customer/hooks/useCustomerDashboard'
import { useCartStore } from '@/features/cart/store/useCartStore'

// ─── Types & Constants ─────────────────────────────────────────────────────

type Tab = 'profile' | 'orders' | 'wishlist' | 'notifications' | 'settings' | 'password'

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'password', label: 'Password', icon: Lock },
]

const statusConfig: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  pending: { label: 'Pending', color: 'bg-amber-400/10 text-amber-400 border-amber-400/20', icon: Clock },
  processing: { label: 'Processing', color: 'bg-blue-400/10 text-blue-400 border-blue-400/20', icon: Loader2 },
  shipped: { label: 'Shipped', color: 'bg-indigo-400/10 text-indigo-400 border-indigo-400/20', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-400/10 text-green-400 border-green-400/20', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', color: 'bg-red-400/10 text-red-400 border-red-400/20', icon: XCircle },
}

const paymentLabels: Record<string, string> = {
  cod: 'Cash on Delivery', jazzcash: 'JazzCash', easypaisa: 'EasyPaisa',
}

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  bio: z.string().max(500, 'Bio too long').optional(),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'At least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

// ─── Sub-components ────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, subtitle }: { icon: typeof User; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-muted)] border border-[var(--border-default)] flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-[var(--brand)]" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-[var(--text-primary)]">{title}</h2>
        {subtitle && <p className="text-sm text-[var(--text-muted)]">{subtitle}</p>}
      </div>
    </div>
  )
}

function EmptyState({ icon: Icon, title, desc, action }: { icon: typeof ShoppingBag; title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="card p-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[var(--brand-muted)] flex items-center justify-center mx-auto mb-4">
        <Icon className="w-8 h-8 text-[var(--brand)]" />
      </div>
      <h3 className="font-bold text-[var(--text-primary)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--text-muted)] mb-6">{desc}</p>
      {action}
    </div>
  )
}

// ─── PROFILE TAB ───────────────────────────────────────────────────────────

function ProfileTab() {
  const { user } = useAuth()
  const { data: profile, isLoading } = useProfile(user?.id)
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [successMsg, setSuccessMsg] = useState('')
  const [emailMsg, setEmailMsg] = useState('')
  const [emailError, setEmailError] = useState('')
  const [isChangingEmail, setIsChangingEmail] = useState(false)

  const { register, handleSubmit, formState: { errors, isDirty }, reset, watch } = useForm({
    resolver: zodResolver(profileSchema),
    values: { full_name: profile?.full_name ?? '', email: profile?.email ?? '', phone: profile?.phone ?? '', bio: profile?.bio ?? '' },
  })

  const onSubmit = async (data: any) => {
    const { email, ...profileData } = data

    // Check if email changed
    if (email && email !== profile?.email) {
      setIsChangingEmail(true)
      setEmailError('')
      try {
        const { error } = await import('@/services/supabase').then(m => m.supabase.auth.updateUser({ email }))
        if (error) throw error
        setEmailMsg('Confirmation email sent! Check your inbox to verify the new email address.')
        setTimeout(() => setEmailMsg(''), 8000)
      } catch (err: any) {
        setEmailError(err.message || 'Failed to update email')
        setIsChangingEmail(false)
        return
      }
      setIsChangingEmail(false)
    }

    await updateProfile.mutateAsync(profileData)
    setSuccessMsg('Profile updated successfully!')
    setTimeout(() => setSuccessMsg(''), 3000)
    reset(data)
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    await uploadAvatar.mutateAsync(file)
  }

  if (isLoading) return <div className="animate-pulse space-y-4"><div className="h-48 bg-white/5 rounded-2xl" /><div className="h-64 bg-white/5 rounded-2xl" /></div>

  return (
    <div className="space-y-6">
      <SectionHeader icon={User} title="Profile Settings" subtitle="Manage your account information" />

      <div className="grid md:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <div className="card p-6 flex flex-col items-center text-center space-y-4">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-3xl font-bold text-white overflow-hidden shadow-xl ring-4 ring-[var(--bg-surface)]">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                getInitials(profile?.full_name || 'U')
              )}
            </div>
            <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity text-white">
              {uploadAvatar.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Camera className="w-5 h-5 mb-1" /><span className="text-[10px] font-semibold">Change Photo</span></>}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
          </div>

          <div>
            <h3 className="font-bold text-[var(--text-primary)]">{profile?.full_name || 'Your Name'}</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{profile?.email}</p>
          </div>

          <div className="w-full pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-center gap-2 text-sm">
              <ShieldCheck className="w-4 h-4 text-[var(--brand)]" />
              <span className="capitalize text-[var(--text-secondary)] font-medium">{profile?.role ?? 'buyer'} Account</span>
            </div>
            {profile?.is_verified && (
              <div className="flex items-center justify-center gap-1.5 text-xs text-green-400">
                <Check className="w-3.5 h-3.5" />Verified Account
              </div>
            )}
          </div>

          <p className="text-[10px] text-[var(--text-muted)]">Click avatar to upload a new photo.<br />JPG, PNG up to 5MB.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="md:col-span-2 card p-6 space-y-5">
          <h3 className="font-bold text-[var(--text-primary)]">Personal Information</h3>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input {...register('full_name')} type="text" className={cn('input-base !pl-11 w-full', errors.full_name && 'border-red-500/50')} placeholder="Your full name" />
              </div>
              {errors.full_name && <p className="text-xs text-red-400">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input {...register('email')} type="email" className={cn('input-base !pl-11 w-full', errors.email && 'border-red-500/50')} placeholder="your@email.com" />
              </div>
              {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              <AnimatePresence>
                {emailMsg && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-blue-400 flex items-start gap-1.5 bg-blue-400/10 p-2.5 rounded-lg border border-blue-400/20">
                    <Mail className="w-3.5 h-3.5 mt-0.5 shrink-0" />{emailMsg}
                  </motion.p>
                )}
                {emailError && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-red-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />{emailError}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input {...register('phone')} type="tel" placeholder="+92 300 0000000" className="input-base !pl-11 w-full" />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Bio</label>
              <textarea {...register('bio')} rows={3} placeholder="Tell us about yourself..." className="input-base w-full resize-none" />
              {errors.bio && <p className="text-xs text-red-400">{errors.bio.message}</p>}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <AnimatePresence>
              {successMsg && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-green-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4" />{successMsg}
                </motion.p>
              )}
            </AnimatePresence>
            <button
              type="submit"
              disabled={!isDirty || updateProfile.isPending || isChangingEmail}
              className="btn-primary py-2 px-6 ml-auto disabled:opacity-50 flex items-center gap-2"
            >
              {(updateProfile.isPending || isChangingEmail) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── ORDERS TAB ────────────────────────────────────────────────────────────

function OrdersTab() {
  const { data: orders, isLoading } = useOrders()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (isLoading) return <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />)}</div>

  return (
    <div className="space-y-6">
      <SectionHeader icon={Package} title="My Orders" subtitle={`${orders?.length ?? 0} orders placed`} />

      {!orders?.length ? (
        <EmptyState icon={ShoppingBag} title="No orders yet" desc="Your placed orders will appear here." action={<Link to="/products" className="btn-primary text-sm">Start Shopping</Link>} />
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => {
            const st = statusConfig[order.status] ?? statusConfig.pending
            const StatusIcon = st.icon
            const isExpanded = expandedId === order.id

            return (
              <motion.div key={order.id} layout className="card overflow-hidden">
                {/* Order Header */}
                <div
                  className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer hover:bg-white/2 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                >
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-[var(--text-muted)]">#{order.id.slice(0, 8).toUpperCase()}</span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2.5 py-1 rounded-full border ${st.color}`}>
                        <StatusIcon className="w-3 h-3" />{st.label}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {order.items?.length ?? 0} item{(order.items?.length ?? 0) !== 1 ? 's' : ''} · {paymentLabels[order.payment_method] ?? order.payment_method}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {new Date(order.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <p className="text-lg font-bold text-[var(--text-primary)]">Rs {order.total?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                      <p className={`text-xs ${order.payment_status === 'paid' ? 'text-green-400' : 'text-amber-400'}`}>
                        {order.payment_status === 'paid' ? '✓ Paid' : 'Payment pending'}
                      </p>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-[var(--text-muted)] transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  </div>
                </div>

                {/* Expanded Items */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-[var(--border-subtle)]"
                    >
                      <div className="p-5 space-y-3">
                        <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Items in this order</p>
                        {order.items?.map((item: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-[var(--bg-base)] border border-[var(--border-subtle)] overflow-hidden shrink-0">
                              {item.products?.image_url ? (
                                <img src={item.products.image_url} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]"><Package className="w-5 h-5" /></div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[var(--text-primary)] truncate">{item.products?.title ?? 'Product'}</p>
                              <p className="text-xs text-[var(--text-muted)]">Qty: {item.quantity}</p>
                            </div>
                            <p className="text-sm font-semibold text-[var(--text-primary)] shrink-0">
                              Rs {(item.price_at_time * item.quantity).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </p>
                          </div>
                        ))}

                        <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          <div><span className="text-[var(--text-muted)]">Subtotal</span><br /><span className="font-semibold">Rs {order.subtotal?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></div>
                          <div><span className="text-[var(--text-muted)]">Tax</span><br /><span className="font-semibold">Rs {order.tax?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></div>
                          {order.discount > 0 && <div><span className="text-[var(--text-muted)]">Discount</span><br /><span className="font-semibold text-green-400">-Rs {order.discount?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></div>}
                          <div><span className="text-[var(--text-muted)]">Total</span><br /><span className="font-bold text-[var(--brand)]">Rs {order.total?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></div>
                        </div>

                        {order.shipping_address && (
                          <div className="pt-2 text-xs">
                            <span className="text-[var(--text-muted)]">Delivered to: </span>
                            <span className="text-[var(--text-secondary)]">
                              {order.shipping_address.firstName} {order.shipping_address.lastName}, {order.shipping_address.street}, {order.shipping_address.city}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── WISHLIST TAB ──────────────────────────────────────────────────────────

function WishlistTab() {
  const { data: wishlist, isLoading } = useWishlist()
  const removeFromWishlist = useRemoveFromWishlist()
  const addToCart = useCartStore(s => s.addItem)

  if (isLoading) return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse" />)}</div>

  return (
    <div className="space-y-6">
      <SectionHeader icon={Heart} title="My Wishlist" subtitle={`${wishlist?.length ?? 0} saved items`} />

      {!wishlist?.length ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" desc="Save products you love and find them here." action={<Link to="/products" className="btn-primary text-sm">Browse Products</Link>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wishlist.map((fav: any) => {
            const product = fav.products
            return (
              <div key={fav.id} className="card p-4 hover:border-[var(--border-default)] transition-all group">
                <Link to={`/products/${product?.id}`} className="block mb-3">
                  <div className="h-40 rounded-xl bg-[var(--bg-base)] border border-[var(--border-subtle)] overflow-hidden">
                    {product?.image_url ? (
                      <img src={product.image_url} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]"><ShoppingBag className="w-8 h-8" /></div>
                    )}
                  </div>
                </Link>
                <div className="space-y-3">
                  <div>
                    <Link to={`/products/${product?.id}`} className="font-semibold text-[var(--text-primary)] hover:text-[var(--text-accent)] transition-colors text-sm line-clamp-2">{product?.title}</Link>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{product?.brand} · {product?.category}</p>
                  </div>
                  <p className="font-bold text-[var(--text-primary)]">Rs {product?.price?.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(product)}
                      className="flex-1 btn-primary text-xs py-2"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => removeFromWishlist.mutate(fav.id)}
                      disabled={removeFromWishlist.isPending}
                      className="p-2 rounded-xl text-red-400 hover:bg-red-400/10 border border-transparent hover:border-red-400/20 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── NOTIFICATIONS TAB ─────────────────────────────────────────────────────

function NotificationsTab() {
  const { data: notifications, isLoading } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const unreadCount = notifications?.filter((n: any) => !n.is_read).length ?? 0

  if (isLoading) return <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse" />)}</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader icon={Bell} title="Notifications" subtitle={`${unreadCount} unread`} />
        {unreadCount > 0 && (
          <button onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending} className="text-sm text-[var(--text-accent)] hover:text-white flex items-center gap-1.5 transition-colors">
            {markAllRead.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Mark all read
          </button>
        )}
      </div>

      {!notifications?.length ? (
        <EmptyState icon={Bell} title="No notifications" desc="You're all caught up! Notifications will appear here." />
      ) : (
        <div className="space-y-2">
          {notifications.map((n: any) => (
            <motion.div
              key={n.id}
              layout
              className={`card p-4 flex items-start gap-4 cursor-pointer hover:border-[var(--border-default)] transition-all ${!n.is_read ? 'border-[var(--brand)]/20' : ''}`}
              onClick={() => !n.is_read && markRead.mutate(n.id)}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${!n.is_read ? 'bg-[var(--brand-muted)] text-[var(--brand)]' : 'bg-[var(--bg-base)] text-[var(--text-muted)]'}`}>
                {n.type === 'order' ? <Package className="w-5 h-5" /> : n.type === 'promo' ? <Zap className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-semibold ${!n.is_read ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>{n.title}</p>
                  <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                    {new Date(n.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{n.message}</p>
              </div>
              {!n.is_read && <div className="w-2 h-2 rounded-full bg-[var(--brand)] shrink-0 mt-1.5" />}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── SETTINGS TAB ──────────────────────────────────────────────────────────

function SettingsTab({ onTabChange }: { onTabChange: (tab: Tab) => void }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="space-y-6">
      <SectionHeader icon={Settings} title="Account Settings" subtitle="Manage your preferences and security" />

      <div className="space-y-3">
        {/* Quick links */}
        {[
          { icon: User, label: 'Edit Profile', desc: 'Update your name, phone, and bio', tab: 'profile' as Tab },
          { icon: Lock, label: 'Change Password', desc: 'Update your account password', tab: 'password' as Tab },
          { icon: Bell, label: 'Notifications', desc: 'Manage your notification preferences', tab: 'notifications' as Tab },
          { icon: Package, label: 'Order History', desc: 'View all your past orders', tab: 'orders' as Tab },
        ].map(({ icon: Icon, label, desc, tab }) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className="w-full card p-4 flex items-center gap-4 hover:border-[var(--border-default)] transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--brand-muted)] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-[var(--brand)]" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-white transition-colors">{label}</p>
              <p className="text-xs text-[var(--text-muted)]">{desc}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-white transition-colors" />
          </button>
        ))}
      </div>

      {/* Danger Zone */}
      <div className="card p-5 border-red-500/10 bg-red-500/5">
        <h3 className="font-bold text-sm text-red-400 mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4" />Danger Zone</h3>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 text-red-400 transition-colors text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          Sign Out of Account
        </button>
      </div>
    </div>
  )
}

// ─── PASSWORD TAB ──────────────────────────────────────────────────────────

function PasswordTab() {
  const changePassword = useChangePassword()
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(passwordSchema),
  })

  const onSubmit = async (data: any) => {
    await changePassword.mutateAsync(data)
    setSuccess(true)
    reset()
    setTimeout(() => setSuccess(false), 4000)
  }

  return (
    <div className="space-y-6">
      <SectionHeader icon={Lock} title="Change Password" subtitle="Choose a strong password for your account" />

      <div className="max-w-md">
        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-5">
          {[
            { name: 'currentPassword', label: 'Current Password', placeholder: 'Your current password' },
            { name: 'newPassword', label: 'New Password', placeholder: 'At least 8 characters' },
            { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat new password' },
          ].map(({ name, label, placeholder }) => (
            <div key={name} className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">{label}</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input
                  {...register(name as any)}
                  type="password"
                  placeholder={placeholder}
                  className={cn('input-base !pl-11 w-full', errors[name as keyof typeof errors] && 'border-red-500/50')}
                />
              </div>
              {errors[name as keyof typeof errors] && (
                <p className="text-xs text-red-400">{(errors[name as keyof typeof errors] as any)?.message}</p>
              )}
            </div>
          ))}

          <AnimatePresence>
            {success && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-green-400 text-sm bg-green-400/10 p-3 rounded-xl border border-green-400/20">
                <CheckCircle2 className="w-4 h-4" />Password changed successfully!
              </motion.div>
            )}
            {changePassword.isError && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                <AlertCircle className="w-4 h-4" />{(changePassword.error as Error)?.message}
              </motion.div>
            )}
          </AnimatePresence>

          <button type="submit" disabled={changePassword.isPending} className="btn-primary w-full py-3 disabled:opacity-50 flex items-center justify-center gap-2">
            {changePassword.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            Update Password
          </button>
        </form>

        <div className="mt-4 card p-4 text-xs text-[var(--text-muted)] space-y-1">
          <p className="font-semibold text-[var(--text-secondary)] mb-2">Password requirements:</p>
          <p>• At least 8 characters long</p>
          <p>• Mix of uppercase and lowercase letters recommended</p>
          <p>• Include numbers and special characters for extra security</p>
        </div>
      </div>
    </div>
  )
}

// ─── MAIN DASHBOARD ────────────────────────────────────────────────────────

export default function CustomerDashboardPage() {
  const { profile, user } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>('profile')
  const { data: notifications } = useNotifications()
  const unreadCount = notifications?.filter((n: any) => !n.is_read).length ?? 0

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there'

  const renderTab = () => {
    switch (activeTab) {
      case 'profile': return <ProfileTab />
      case 'orders': return <OrdersTab />
      case 'wishlist': return <WishlistTab />
      case 'notifications': return <NotificationsTab />
      case 'settings': return <SettingsTab onTabChange={setActiveTab} />
      case 'password': return <PasswordTab />
    }
  }

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">
            My Account
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Welcome back, {firstName}! Manage your profile, orders, and settings.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* ── Sidebar Tab Navigation ── */}
          <nav className="lg:col-span-1">
            <div className="card p-2 space-y-1 sticky top-24">
              {/* Profile summary */}
              <div className="flex items-center gap-3 p-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-sm font-bold text-white shrink-0 overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    getInitials(profile?.full_name || 'U')
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{profile?.full_name || 'Your Account'}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{profile?.email}</p>
                </div>
              </div>
              <div className="h-px bg-[var(--border-subtle)] mx-2 mb-2" />

              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                    activeTab === id
                      ? 'bg-[var(--brand-muted)] text-[var(--brand)] border border-[var(--brand)]/20'
                      : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-white'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">{label}</span>
                  {id === 'notifications' && unreadCount > 0 && (
                    <span className="w-5 h-5 bg-[var(--brand)] text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </nav>

          {/* ── Main Content ── */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderTab()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
