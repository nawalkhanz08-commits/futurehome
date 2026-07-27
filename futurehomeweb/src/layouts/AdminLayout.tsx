import { useState } from 'react'
import { Link, NavLink, useNavigate, Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  Grid3X3,
  Users,
  Shield,
  Package,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  TrendingUp,
  AlertTriangle,
  Settings,
  ChevronRight,
  FileText,
  MessageSquare,
  Globe,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { getInitials } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { useLowStockProducts } from '@/features/admin/hooks/useAdminDashboard'

const navSections = [
  {
    title: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard' },
      { icon: TrendingUp, label: 'Analytics', href: '/admin/analytics' },
    ],
  },
  {
    title: 'Sales & CRM',
    items: [
      { icon: Package, label: 'Orders', href: '/admin/orders' },
      { icon: MessageSquare, label: 'Quotations', href: '/admin/quotations' },
    ],
  },
  {
    title: 'Content & CMS',
    items: [
      { icon: Globe, label: 'Dynamic Pages', href: '/admin/pages' },
      { icon: FileText, label: 'Blog Posts', href: '/admin/posts' },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { icon: ShoppingBag, label: 'Products', href: '/admin/products' },
      { icon: Tag, label: 'Brands', href: '/admin/brands' },
      { icon: Grid3X3, label: 'Categories', href: '/admin/categories' },
    ],
  },
  {
    title: 'Inventory',
    items: [
      { icon: FileText, label: 'Stock Alerts', href: '/admin/inventory' },
    ],
  },
  {
    title: 'Users',
    items: [
      { icon: Users, label: 'Customers', href: '/admin/customers' },
      { icon: Shield, label: 'Roles & Permissions', href: '/admin/roles' },
    ],
  },
]

export function AdminLayout() {
  const { profile, signOut } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const { data: lowStockProducts } = useLowStockProducts(10)
  const lowStockCount = lowStockProducts?.length ?? 0

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)] flex">
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 flex flex-col',
          'bg-[var(--bg-surface)] border-r border-[var(--border-subtle)]',
          'lg:translate-x-0 lg:static lg:z-auto',
          'transition-transform duration-300 ease-in-out',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <Link to="/admin/dashboard" className="flex items-center w-fit">
            <img src="/logo.png" alt="FutureHome" className="h-10 object-contain mix-blend-multiply -ml-2" />
            <span className="ml-2 text-[10px] font-bold text-[var(--brand)] uppercase tracking-wider">Admin</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Low Stock Alert Banner */}
        {lowStockCount > 0 && (
          <Link
            to="/admin/inventory"
            onClick={() => setSidebarOpen(false)}
            className="mx-3 mt-3 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:opacity-90"
            style={{
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              color: '#f59e0b',
            }}
          >
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{lowStockCount} low stock alert{lowStockCount > 1 ? 's' : ''}</span>
          </Link>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navSections.map((section) => (
            <div key={section.title}>
              <p
                className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] px-3 pb-2 pt-1"
              >
                {section.title}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    end
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => cn('sidebar-link', isActive && 'active')}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    <ChevronRight
                      className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-opacity"
                    />
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Profile Footer */}
        <div className="p-3 border-t border-[var(--border-subtle)]">
          <div className="relative">
            <button
              id="admin-profile-menu-btn"
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/50 transition-colors"
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, var(--brand), #16a34a)' }}
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt=""
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  getInitials(profile?.full_name || profile?.email || 'A')
                )}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {profile?.full_name || 'Admin'}
                </p>
                <p className="text-xs text-[var(--text-muted)] truncate">
                  Administrator
                </p>
              </div>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-[var(--text-muted)] transition-transform duration-200',
                  profileMenuOpen && 'rotate-180'
                )}
              />
            </button>

            <AnimatePresence>
              {profileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute bottom-full left-0 right-0 mb-1 glass-strong rounded-xl overflow-hidden shadow-xl z-50"
                >
                  <Link
                    to="/dashboard"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-white/50 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Settings className="w-4 h-4" /> User Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-white/50 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Bell className="w-4 h-4" /> Profile
                  </Link>
                  <div className="h-px bg-[var(--border-subtle)] mx-3" />
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center gap-4 px-4 py-3 lg:px-6 bg-[var(--bg-surface)]/80 backdrop-blur-md border-b border-[var(--border-subtle)]">
          <button
            id="admin-sidebar-toggle"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          {/* Breadcrumb placeholder filled by each page via page title */}
          <div className="flex-1" />
          {/* Admin badge */}
          <span className="hidden sm:flex items-center gap-1.5 badge badge-brand">
            <Shield className="w-3 h-3" /> Admin
          </span>
        </header>

        {/* Page */}
        <AnimatePresence mode="wait">
          <motion.main 
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 overflow-auto"
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  )
}
