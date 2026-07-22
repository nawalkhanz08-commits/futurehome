import { AlertTriangle, Package, TrendingDown } from 'lucide-react'
import { motion } from 'framer-motion'
import { DataTable, type Column } from '@/features/admin/components/DataTable'
import {
  useAdminProducts,
  useUpdateAdminProduct,
} from '@/features/admin/hooks/useAdminProducts'
import { useLowStockProducts } from '@/features/admin/hooks/useAdminDashboard'
import type { AdminProduct } from '@/features/admin/services/adminService'
import { useState } from 'react'
import { StatCard } from '@/features/admin/components/StatCard'

const columns: Column<AdminProduct>[] = [
  {
    key: 'title',
    header: 'Product',
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-3">
        {row.image_url ? (
          <img src={row.image_url} alt={row.title} className="w-7 h-7 rounded-lg object-cover" />
        ) : (
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.1)', color: '#a78bfa' }}
          >
            <Package className="w-3.5 h-3.5" />
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-white">{row.title}</p>
          <p className="text-xs text-gray-500">{row.sku || '—'}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'brand',
    header: 'Brand',
    render: (row) => <span className="text-gray-400 text-xs">{row.brand}</span>,
  },
  {
    key: 'category',
    header: 'Category',
    render: (row) => <span className="text-gray-400 text-xs">{row.category}</span>,
  },
  {
    key: 'stock_quantity',
    header: 'Current Stock',
    sortable: true,
    render: (row) => {
      const isLow =
        row.low_stock_threshold !== null &&
        row.stock_quantity !== null &&
        row.stock_quantity <= row.low_stock_threshold
      return (
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-bold"
            style={{ color: isLow ? '#f59e0b' : '#34d399' }}
          >
            {row.stock_quantity ?? '—'}
          </span>
          {isLow && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
        </div>
      )
    },
  },
  {
    key: 'low_stock_threshold',
    header: 'Alert At',
    render: (row) => (
      <span className="text-gray-500 text-xs">{row.low_stock_threshold ?? '—'}</span>
    ),
  },
  {
    key: 'price',
    header: 'Price',
    sortable: true,
    render: (row) => (
      <span className="text-sm text-white">Rs {row.price.toLocaleString()}</span>
    ),
  },
]

export default function AdminInventoryPage() {
  const { data: allProducts = [], isLoading } = useAdminProducts()
  const { data: lowStockProducts = [] } = useLowStockProducts(10)
  const updateProduct = useUpdateAdminProduct()

  const [adjustId, setAdjustId] = useState<string | null>(null)
  const [adjustValue, setAdjustValue] = useState(0)

  const outOfStock = allProducts.filter((p) => (p.stock_quantity ?? 0) === 0)
  const totalStock = allProducts.reduce((sum, p) => sum + (p.stock_quantity ?? 0), 0)

  const handleAdjust = async () => {
    if (!adjustId) return
    await updateProduct.mutateAsync({
      id: adjustId,
      input: { stock_quantity: adjustValue },
    })
    setAdjustId(null)
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Inventory</h1>
        <p className="text-sm text-gray-500 mt-0.5">Monitor stock levels and set alerts</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Products"
          value={allProducts.length}
          icon={<Package className="w-5 h-5" />}
          color="violet"
        />
        <StatCard
          title="Total Stock Units"
          value={totalStock.toLocaleString()}
          icon={<Package className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Low Stock"
          value={lowStockProducts.length}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="amber"
        />
        <StatCard
          title="Out of Stock"
          value={outOfStock.length}
          icon={<TrendingDown className="w-5 h-5" />}
          color="rose"
        />
      </div>

      {/* Low Stock Alerts */}
      {lowStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-4 space-y-3"
          style={{
            background: 'rgba(245, 158, 11, 0.05)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
          }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-amber-300">Low Stock Alerts</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
                style={{
                  background: 'rgba(245,158,11,0.08)',
                  border: '1px solid rgba(245,158,11,0.15)',
                }}
              >
                <span className="text-xs font-medium text-amber-200">{p.title}</span>
                <span
                  className="text-xs font-bold px-1.5 py-0.5 rounded"
                  style={{ background: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}
                >
                  {p.stock_quantity ?? 0}
                </span>
                <button
                  onClick={() => {
                    setAdjustId(p.id)
                    setAdjustValue(p.stock_quantity ?? 0)
                  }}
                  className="text-xs text-amber-400 underline"
                >
                  Adjust
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Full Table */}
      <DataTable
        data={allProducts}
        columns={columns}
        rowKey={(r) => r.id}
        searchKey="title"
        searchPlaceholder="Search inventory…"
        isLoading={isLoading}
        emptyMessage="No products in inventory."
        actions={(row) => (
          <button
            onClick={() => {
              setAdjustId(row.id)
              setAdjustValue(row.stock_quantity ?? 0)
            }}
            className="px-2.5 py-1 rounded-lg text-xs font-medium transition-colors"
            style={{
              background: 'rgba(139,92,246,0.1)',
              border: '1px solid rgba(139,92,246,0.2)',
              color: '#a78bfa',
            }}
          >
            Adjust Stock
          </button>
        )}
      />

      {/* Adjust Modal */}
      {adjustId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          onClick={(e) => e.target === e.currentTarget && setAdjustId(null)}
        >
          <div
            className="w-full max-w-xs rounded-2xl p-6 space-y-4"
            style={{ background: '#111124', border: '1px solid rgba(139,92,246,0.2)' }}
          >
            <p className="text-sm font-bold text-white">Adjust Stock Quantity</p>
            <input
              type="number"
              min={0}
              value={adjustValue}
              onChange={(e) => setAdjustValue(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl text-sm text-white outline-none"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setAdjustId(null)}
                className="flex-1 py-2 rounded-xl text-sm text-gray-400"
                style={{ border: '1px solid rgba(255,255,255,0.08)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleAdjust}
                disabled={updateProduct.isPending}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
              >
                {updateProduct.isPending ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
