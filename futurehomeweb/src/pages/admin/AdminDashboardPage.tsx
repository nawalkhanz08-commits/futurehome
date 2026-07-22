import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import {
  Users,
  ShoppingBag,
  DollarSign,
  Package,
  AlertTriangle,
  TrendingUp,
  Activity,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { StatCard } from '@/features/admin/components/StatCard'
import {
  useAdminAnalytics,
  useMonthlyRevenue,
  useUserGrowth,
  useLowStockProducts,
} from '@/features/admin/hooks/useAdminDashboard'
import { Link } from 'react-router-dom'

const CHART_STYLE = {
  background: 'transparent',
  fontSize: 12,
  fontFamily: 'Inter, sans-serif',
  color: 'var(--text-secondary)'
}

function formatCurrency(v: number) {
  if (v >= 1_000_000) return `Rs ${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `Rs ${(v / 1_000).toFixed(0)}K`
  return `Rs ${v}`
}

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label }: {active?: boolean; payload?: {color: string; name: string; value: number}[]; label?: string}) => {
  if (!active || !payload?.length) return null
  return (
    <div
      className="px-3 py-2 rounded-xl text-xs shadow-xl glass-strong"
      style={{
        border: '1px solid var(--brand-light)',
        color: 'var(--text-primary)',
      }}
    >
      <p className="font-semibold mb-1 text-[var(--text-secondary)]">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' && p.name.toLowerCase().includes('revenue')
            ? formatCurrency(p.value)
            : p.value}
        </p>
      ))}
    </div>
  )
}

export default function AdminDashboardPage() {
  const { data: analytics, isLoading: analyticsLoading } = useAdminAnalytics()
  const { data: revenueData, isLoading: revenueLoading } = useMonthlyRevenue(12)
  const { data: growthData, isLoading: growthLoading } = useUserGrowth(12)
  const { data: lowStock } = useLowStockProducts(10)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Dashboard</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={analyticsLoading ? '—' : formatCurrency(analytics?.total_revenue ?? 0)}
          icon={<DollarSign className="w-5 h-5" />}
          trend={analytics ? Math.round(((analytics.revenue_last_30d / analytics.total_revenue) * 100)) : undefined}
          trendLabel="from last 30d"
          color="violet"
        />
        <StatCard
          title="Total Orders"
          value={analyticsLoading ? '—' : (analytics?.total_orders ?? 0).toLocaleString()}
          icon={<ShoppingBag className="w-5 h-5" />}
          trend={analytics ? Math.round((analytics.orders_last_30d / (analytics.total_orders || 1)) * 100) : undefined}
          trendLabel="last 30d"
          color="blue"
        />
        <StatCard
          title="Total Customers"
          value={analyticsLoading ? '—' : (analytics?.total_users ?? 0).toLocaleString()}
          icon={<Users className="w-5 h-5" />}
          color="emerald"
        />
        <StatCard
          title="Active Products"
          value={analyticsLoading ? '—' : (analytics?.active_products ?? 0).toLocaleString()}
          icon={<Package className="w-5 h-5" />}
          color="amber"
        />
      </div>

      {/* Low Stock Alert */}
      {(lowStock?.length ?? 0) > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-4"
          style={{
            background: 'rgba(245, 158, 11, 0.06)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)' }}
              >
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-300">
                  {lowStock!.length} Product{lowStock!.length > 1 ? 's' : ''} Low on Stock
                </p>
                <p className="text-xs text-amber-500/70 mt-0.5">
                  {lowStock!.slice(0, 3).map((p) => p.title).join(', ')}
                  {lowStock!.length > 3 && ` +${lowStock!.length - 3} more`}
                </p>
              </div>
            </div>
            <Link
              to="/admin/inventory"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex-shrink-0"
              style={{
                background: 'rgba(245, 158, 11, 0.15)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: '#f59e0b',
              }}
            >
              View All
            </Link>
          </div>
        </motion.div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 rounded-2xl p-5 card"
        >
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Revenue Overview</h2>
          </div>
          {revenueLoading ? (
            <div className="h-52 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData} style={CHART_STYLE}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="month_label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCurrency(v)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fill="url(#revenueGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#8b5cf6', strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* User Growth Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl p-5 card"
        >
          <div className="flex items-center gap-2 mb-5">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">User Growth</h2>
          </div>
          {growthLoading ? (
            <div className="h-52 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={growthData} style={CHART_STYLE}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="month_label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={25}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="new_users"
                  name="New Users"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Manage Products', href: '/admin/products', color: '#8b5cf6' },
          { label: 'Manage Brands', href: '/admin/brands', color: '#3b82f6' },
          { label: 'Manage Categories', href: '/admin/categories', color: '#10b981' },
          { label: 'Customer Accounts', href: '/admin/customers', color: '#f59e0b' },
        ].map((link) => (
          <Link
            key={link.href}
            to={link.href}
            className="flex items-center justify-center py-3 px-4 rounded-xl text-xs font-semibold transition-all hover:scale-[1.02]"
            style={{
              background: `${link.color}15`,
              border: `1px solid ${link.color}30`,
              color: link.color,
            }}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
