import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Shield, ChevronDown } from 'lucide-react'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import {
  useAdminCustomers,
  useUpdateCustomerRole,
} from '@/features/admin/hooks/useAdminCustomers'
import type { AdminProfile } from '@/features/admin/services/adminService'
import { format } from 'date-fns'
import { StatCard } from '@/features/admin/components/StatCard'

const roleBadgeStyle = (role: string) => {
  if (role === 'admin')
    return {
      background: 'rgba(139,92,246,0.15)',
      color: '#a78bfa',
      border: '1px solid rgba(139,92,246,0.3)',
    }
  if (role === 'agent')
    return {
      background: 'rgba(59,130,246,0.15)',
      color: '#60a5fa',
      border: '1px solid rgba(59,130,246,0.3)',
    }
  return {
    background: 'rgba(107,114,128,0.1)',
    color: '#9ca3af',
    border: '1px solid rgba(107,114,128,0.2)',
  }
}

function RoleDropdown({ row }: { row: AdminProfile }) {
  const [open, setOpen] = useState(false)
  const updateRole = useUpdateCustomerRole()
  const roles = ['buyer', 'agent', 'admin'] as const

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all"
        style={roleBadgeStyle(row.role)}
      >
        {row.role}
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.1 }}
              className="absolute right-0 top-full mt-1 rounded-xl overflow-hidden shadow-xl z-50 glass-strong"
              style={{
                border: '1px solid var(--border-subtle)',
                minWidth: '100px',
              }}
            >
              {roles.map((r) => (
                <button
                  key={r}
                  onClick={async () => {
                    setOpen(false)
                    await updateRole.mutateAsync({ userId: row.id, role: r })
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium transition-colors"
                  style={{
                    color: r === row.role ? 'var(--brand)' : 'var(--text-secondary)',
                    background: r === row.role ? 'var(--bg-elevated)' : 'transparent',
                  }}
                >
                  {r}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

const columns: Column<AdminProfile>[] = [
  {
    key: 'full_name',
    header: 'Customer',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: 'white' }}
        >
          {row.avatar_url ? (
            <img src={row.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            (row.full_name || row.email)?.[0]?.toUpperCase() || 'U'
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {row.full_name || 'Unnamed User'}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate">{row.email}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'phone',
    header: 'Phone',
    render: (row) => (
      <span className="text-[var(--text-secondary)] text-xs">{row.phone || '—'}</span>
    ),
  },
  {
    key: 'role',
    header: 'Role',
    render: (row) => <RoleDropdown row={row} />,
  },
  {
    key: 'is_verified',
    header: 'Verified',
    render: (row) => (
      <span
        className="text-xs font-medium"
        style={{ color: row.is_verified ? '#34d399' : '#f87171' }}
      >
        {row.is_verified ? '✓ Yes' : '✗ No'}
      </span>
    ),
  },
  {
    key: 'created_at',
    header: 'Joined',
    sortable: true,
    render: (row) => (
      <span className="text-[var(--text-muted)] text-xs">
        {format(new Date(row.created_at), 'MMM d, yyyy')}
      </span>
    ),
  },
]

export default function AdminCustomersPage() {
  const { data: customers = [], isLoading } = useAdminCustomers()

  const admins = customers.filter((c) => c.role === 'admin').length
  const agents = customers.filter((c) => c.role === 'agent').length
  const buyers = customers.filter((c) => c.role === 'buyer').length

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Customers</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">{customers.length} registered users</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={customers.length}
          icon={<Users className="w-5 h-5" />}
          color="violet"
        />
        <StatCard
          title="Admins"
          value={admins}
          icon={<Shield className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Agents"
          value={agents}
          icon={<Users className="w-5 h-5" />}
          color="emerald"
        />
        <StatCard
          title="Buyers"
          value={buyers}
          icon={<Users className="w-5 h-5" />}
          color="amber"
        />
      </div>

      <DataTable
        data={customers}
        columns={columns}
        rowKey={(r) => r.id}
        searchKey="full_name"
        searchPlaceholder="Search customers…"
        isLoading={isLoading}
        emptyMessage="No customers found."
        actions={(row) => (
          <Link
            to={`/admin/customers/${row.id}`}
            className="text-xs font-semibold text-[var(--brand)] hover:underline"
          >
            View
          </Link>
        )}
      />
    </div>
  )
}
