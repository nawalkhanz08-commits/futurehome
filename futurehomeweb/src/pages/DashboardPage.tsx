import { motion } from 'framer-motion'
import {
  ShoppingBag,
  Package,
  Clock,
  CheckCircle2,
  Heart,
  ArrowRight,
  Zap,
  Bike,
  Droplets,
  Lightbulb,
  Calculator,
  ExternalLink,
  TrendingUp,
  Loader2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useDashboardStats, useRecentOrders } from '@/features/dashboard/hooks/useDashboard'
import { useAuth } from '@/contexts/AuthContext'
import { containerVariants, itemVariants, pageVariants } from '@/lib/animations'
import { Skeleton } from '@/components/shared/LoadingSpinner'

const statusColors: Record<string, string> = {
  pending: 'bg-amber-400/10 text-amber-400 border-amber-400/20',
  processing: 'bg-blue-400/10 text-blue-400 border-blue-400/20',
  shipped: 'bg-indigo-400/10 text-indigo-400 border-indigo-400/20',
  delivered: 'bg-green-400/10 text-green-400 border-green-400/20',
  cancelled: 'bg-red-400/10 text-red-400 border-red-400/20',
}

const paymentLabels: Record<string, string> = {
  cod: 'Cash on Delivery',
  jazzcash: 'JazzCash',
  easypaisa: 'EasyPaisa',
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color = 'green',
}: {
  icon: typeof ShoppingBag
  label: string
  value: string | number
  sub?: string
  color?: string
}) {
  const colorMap: Record<string, string> = {
    green: 'from-green-600/20 to-green-600/5 border-green-500/20 text-green-400',
    blue: 'from-blue-600/20 to-blue-600/5 border-blue-500/20 text-blue-400',
    amber: 'from-amber-600/20 to-amber-600/5 border-amber-500/20 text-amber-400',
    violet: 'from-violet-600/20 to-violet-600/5 border-violet-500/20 text-violet-400',
  }
  const c = colorMap[color] ?? colorMap.green

  return (
    <motion.div variants={itemVariants} className="card p-6 space-y-4">
      <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${c} border flex items-center justify-center`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-3xl font-bold font-display text-[var(--text-primary)]">{value}</div>
        <div className="text-sm text-[var(--text-muted)] mt-0.5">{label}</div>
        {sub && <div className="text-xs text-[var(--text-muted)] mt-1 opacity-70">{sub}</div>}
      </div>
    </motion.div>
  )
}

export default function DashboardPage() {
  const { profile } = useAuth()
  const { data: stats, isLoading: statsLoading } = useDashboardStats()
  const { data: recentOrders, isLoading: ordersLoading } = useRecentOrders()

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <DashboardLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="p-6 lg:p-8 space-y-8"
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">
              {greeting}, {firstName} 👋
            </h1>
            <p className="text-[var(--text-muted)] text-sm mt-1">
              Welcome to your FutureHome store dashboard.
            </p>
          </div>
          <Link to="/products" className="btn-primary flex items-center gap-2 text-sm">
            <ShoppingBag className="w-4 h-4" />
            Shop Now
          </Link>
        </div>

        {/* ── Stats Grid ── */}
        {statsLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="initial"
            animate="animate"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <StatCard
              icon={Package}
              label="Total Orders"
              value={stats?.totalOrders ?? 0}
              color="green"
            />
            <StatCard
              icon={TrendingUp}
              label="Total Spent"
              value={`Rs ${(stats?.totalSpent ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
              color="blue"
            />
            <StatCard
              icon={Clock}
              label="Pending Orders"
              value={stats?.pendingOrders ?? 0}
              sub="Processing / In transit"
              color="amber"
            />
            <StatCard
              icon={Heart}
              label="Wishlist Items"
              value={stats?.wishlistItems ?? 0}
              color="violet"
            />
          </motion.div>
        )}

        {/* ── Recent Orders ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Recent Orders</h2>
            <Link
              to="/orders"
              className="text-sm text-[var(--text-accent)] hover:text-white flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {ordersLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
            </div>
          ) : !recentOrders || recentOrders.length === 0 ? (
            <div className="card p-10 text-center">
              <div className="w-16 h-16 bg-[var(--brand-muted)] rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-8 h-8 text-[var(--brand)]" />
              </div>
              <p className="text-[var(--text-muted)] text-sm mb-4">You haven't placed any orders yet.</p>
              <Link to="/products" className="btn-primary text-sm">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <motion.div
                  key={order.id}
                  variants={itemVariants}
                  className="card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-[var(--border-default)] transition-all"
                >
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-[var(--text-muted)] truncate max-w-[180px]">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${statusColors[order.status] ?? statusColors.pending}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {order.item_count} item{order.item_count !== 1 ? 's' : ''} · {paymentLabels[order.payment_method] ?? order.payment_method}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {new Date(order.created_at).toLocaleDateString('en-PK', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                    <div className="text-right">
                      <div className="text-lg font-bold text-[var(--text-primary)]">
                        Rs {order.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </div>
                      <div className={`text-xs mt-0.5 ${order.payment_status === 'paid' ? 'text-green-400' : 'text-amber-400'}`}>
                        {order.payment_status === 'paid' ? '✓ Paid' : 'Payment pending'}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* ── Shop Categories ── */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Shop by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Zap, label: 'Solar Energy', desc: 'Panels & inverters', href: '/products?category=solar', color: 'from-amber-500/20 to-yellow-500/5 border-amber-500/20 text-amber-400' },
              { icon: Bike, label: 'EV Bikes', desc: 'Electric mobility', href: '/products?category=ev-bikes', color: 'from-green-500/20 to-emerald-500/5 border-green-500/20 text-green-400' },
              { icon: Droplets, label: 'Sanitary', desc: 'Fixtures & fittings', href: '/products?category=sanitary', color: 'from-blue-500/20 to-cyan-500/5 border-blue-500/20 text-blue-400' },
              { icon: Lightbulb, label: 'Electrical', desc: 'Wiring & equipment', href: '/products?category=electrical', color: 'from-violet-500/20 to-purple-500/5 border-violet-500/20 text-violet-400' },
            ].map(({ icon: Icon, label, desc, href, color }) => (
              <Link
                key={href}
                to={href}
                className="card p-5 hover:border-[var(--border-default)] hover:-translate-y-0.5 transition-all group text-center"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} border flex items-center justify-center mx-auto mb-3`}>
                  <Icon className="w-6 h-6" />
                </div>
                <p className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--text-accent)] transition-colors">{label}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Solar ROI Calculator Banner ── */}
        <motion.div
          variants={itemVariants}
          className="card p-6 sm:p-8 bg-gradient-to-r from-green-900/40 to-emerald-900/20 border-green-500/20 flex flex-col sm:flex-row items-start sm:items-center gap-6"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shrink-0 shadow-lg shadow-green-500/20">
            <Calculator className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-[var(--text-primary)] text-lg">Solar ROI Calculator</h3>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Calculate your solar panel investment payback period and estimated savings per year based on your electricity usage.
            </p>
          </div>
          <Link
            to="/solar-calculator"
            className="btn-primary flex items-center gap-2 text-sm shrink-0"
          >
            Calculate Savings
            <ExternalLink className="w-4 h-4" />
          </Link>
        </motion.div>

      </motion.div>
    </DashboardLayout>
  )
}
