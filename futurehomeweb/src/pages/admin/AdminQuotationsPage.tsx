import { useState } from 'react'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import { useAdminQuotations, useUpdateQuotationStatus, type Quotation } from '@/features/admin/hooks/useAdminCRM'
import { toast } from '@/hooks/useToast'
import { ChevronDown, Check, X, FileText } from 'lucide-react'
import { cn } from '@/utils/cn'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  reviewed: 'bg-blue-100 text-blue-700 border-blue-200',
  approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-100 text-rose-700 border-rose-200',
}

const ALL_STATUSES = ['pending', 'reviewed', 'approved', 'rejected']

export default function AdminQuotationsPage() {
  const { data: quotations, isLoading } = useAdminQuotations()
  const { mutate: updateStatus, isPending: isUpdating } = useUpdateQuotationStatus()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [estimatedPrice, setEstimatedPrice] = useState<string>('')

  const handleStatusChange = (id: string, newStatus: string) => {
    updateStatus(
      { id, status: newStatus, estimated_price: estimatedPrice ? Number(estimatedPrice) : undefined },
      {
        onSuccess: () => {
          toast({ title: `Quotation updated to ${newStatus}`, variant: 'success' })
          setEditingId(null)
          setEstimatedPrice('')
        },
        onError: (err) => {
          toast({ title: err.message || 'Failed to update quotation', variant: 'destructive' })
          setEditingId(null)
        },
      }
    )
  }

  const columns: Column<Quotation>[] = [
    {
      key: 'id',
      header: 'Quote ID',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {row.id.split('-')[0]}
        </span>
      ),
    },
    {
      key: 'full_name',
      header: 'Client',
      render: (row) => (
        <div>
          <p className="font-medium text-[var(--text-primary)]">{row.full_name}</p>
          <p className="text-xs text-[var(--text-muted)]">{row.email}</p>
          {row.phone && <p className="text-[10px] text-[var(--text-muted)]">{row.phone}</p>}
        </div>
      ),
    },
    {
      key: 'requirements',
      header: 'Requirements',
      render: (row) => (
        <div className="max-w-xs text-xs text-[var(--text-secondary)] truncate">
          {row.requirements}
        </div>
      ),
    },
    {
      key: 'estimated_price',
      header: 'Est. Price',
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-[var(--text-primary)]">
          {row.estimated_price ? `Rs ${row.estimated_price.toLocaleString()}` : '—'}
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
            <div className="flex flex-col gap-2 p-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg absolute z-10 shadow-xl">
              <input 
                type="number"
                placeholder="Est. Price (Optional)"
                className="text-xs px-2 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-primary)] outline-none"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
              />
              <div className="flex items-center gap-2">
                <select
                  className="text-xs px-2 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-primary)] outline-none flex-1"
                  defaultValue={row.status}
                  onChange={(e) => handleStatusChange(row.id, e.target.value)}
                  disabled={isUpdating}
                >
                  <option value="" disabled>Change Status...</option>
                  {ALL_STATUSES.map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
                <button onClick={() => setEditingId(null)} className="text-[var(--text-muted)] hover:text-red-500 bg-[var(--bg-base)] p-1 rounded-md border border-[var(--border-subtle)]">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        }

        return (
          <button
            onClick={() => {
              setEditingId(row.id)
              setEstimatedPrice(row.estimated_price ? String(row.estimated_price) : '')
            }}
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
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Quotations</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Manage custom B2B and enterprise quotation requests.
          </p>
        </div>
      </div>

      <DataTable
        data={quotations || []}
        columns={columns}
        isLoading={isLoading}
        searchKey="full_name"
        searchPlaceholder="Search client name..."
        rowKey={(row) => row.id}
      />
    </div>
  )
}
