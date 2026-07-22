import { useState } from 'react'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import { useAdminOrders, useUpdateOrderStatus, type Order } from '@/features/admin/hooks/useAdminCRM'
import { toast } from '@/hooks/useToast'
import { FileText, ChevronDown, Check, X } from 'lucide-react'
import { cn } from '@/utils/cn'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  processing: 'bg-blue-100 text-blue-700 border-blue-200',
  shipped: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-700 border-rose-200',
}

const ALL_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminOrdersPage() {
  const { data: orders, isLoading } = useAdminOrders()
  const { mutate: updateStatus, isPending: isUpdating } = useUpdateOrderStatus()
  const [editingId, setEditingId] = useState<string | null>(null)

  const handleStatusChange = (id: string, newStatus: string) => {
    updateStatus(
      { id, status: newStatus },
      {
        onSuccess: () => {
          toast({ title: `Order status updated to ${newStatus}`, variant: 'success' })
          setEditingId(null)
        },
        onError: (err) => {
          toast({ title: err.message || 'Failed to update status', variant: 'destructive' })
          setEditingId(null)
        },
      }
    )
  }

  const columns: Column<Order>[] = [
    {
      key: 'id',
      header: 'Order ID',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {row.id.split('-')[0]}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium text-[var(--text-primary)]">
            {row.profiles?.full_name || 'Guest'}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {row.profiles?.email || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[var(--text-primary)]">
          Rs {row.total.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'payment_method',
      header: 'Payment',
      render: (row) => (
        <span className="uppercase text-xs font-medium text-[var(--text-secondary)]">
          {row.payment_method}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => {
        const isEditing = editingId === row.id

        if (isEditing) {
          return (
            <div className="flex items-center gap-2">
              <select
                className="text-xs px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] outline-none"
                defaultValue={row.status}
                onChange={(e) => handleStatusChange(row.id, e.target.value)}
                disabled={isUpdating}
              >
                {ALL_STATUSES.map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
              <button onClick={() => setEditingId(null)} className="text-[var(--text-muted)] hover:text-red-500">
                <X className="w-4 h-4" />
              </button>
            </div>
          )
        }

        return (
          <button
            onClick={() => setEditingId(row.id)}
            className={cn(
              'px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1.5 transition-opacity hover:opacity-80',
              STATUS_COLORS[row.status] || 'bg-gray-100 text-gray-700 border-gray-200'
            )}
          >
            {row.status}
            <ChevronDown className="w-3 h-3" />
          </button>
        )
      },
    },
    {
      key: 'created_at',
      header: 'Date',
      sortable: true,
      render: (row) => (
        <span className="text-sm text-[var(--text-secondary)]">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Orders</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Manage all customer orders and update shipping statuses.
          </p>
        </div>
      </div>

      <DataTable
        data={orders || []}
        columns={columns}
        isLoading={isLoading}
        searchKey="id"
        searchPlaceholder="Search order ID..."
        rowKey={(row) => row.id}
        actions={(row) => (
          <button
            onClick={() => toast({ title: 'Invoice generation coming soon!', variant: 'default' })}
            className="p-1.5 text-[var(--brand)] hover:bg-[var(--brand)]/10 rounded-lg transition-colors"
            title="Generate Invoice"
          >
            <FileText className="w-4 h-4" />
          </button>
        )}
      />
    </div>
  )
}
