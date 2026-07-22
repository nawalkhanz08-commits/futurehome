import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { ArrowLeft, Mail, Phone, MapPin, Package, Clock, TrendingUp } from 'lucide-react'
import { StatCard } from '@/features/admin/components/StatCard'

export default function AdminCustomerDetailsPage() {
  const { id } = useParams<{ id: string }>()

  const { data: customer, isLoading: loadingCustomer } = useQuery({
    queryKey: ['admin-customer', id],
    queryFn: async () => {
      if (!id) return null
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data
    }
  })

  const { data: orders, isLoading: loadingOrders } = useQuery({
    queryKey: ['admin-customer-orders', id],
    queryFn: async () => {
      if (!id) return []
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', id)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    }
  })

  if (loadingCustomer || loadingOrders) {
    return <div className="p-6 text-[var(--text-muted)] animate-pulse">Loading customer details...</div>
  }

  if (!customer) {
    return <div className="p-6 text-[var(--text-primary)]">Customer not found.</div>
  }

  const totalSpent = orders?.reduce((sum, o) => sum + (o.total || 0), 0) || 0
  const completedOrders = orders?.filter(o => o.status === 'delivered').length || 0

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Link to="/admin/customers" className="p-2 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] rounded-full border border-[var(--border-subtle)] transition-colors text-[var(--text-secondary)]">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">{customer.full_name || 'Unnamed Customer'}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Customer ID: <span className="font-mono text-xs">{customer.id}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col - Profile Info */}
        <div className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-6 shadow-sm h-fit space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
              {(customer.full_name || customer.email)?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="font-semibold text-[var(--text-primary)] text-lg">{customer.full_name}</p>
              <span className="inline-block px-2.5 py-0.5 bg-[var(--brand)]/10 text-[var(--brand)] text-[10px] uppercase tracking-wider font-bold rounded-full mt-1">
                {customer.role}
              </span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-[var(--text-secondary)] text-sm">
              <Mail className="w-4 h-4 text-[var(--text-muted)]" />
              {customer.email}
            </div>
            {customer.phone && (
              <div className="flex items-center gap-3 text-[var(--text-secondary)] text-sm">
                <Phone className="w-4 h-4 text-[var(--text-muted)]" />
                {customer.phone}
              </div>
            )}
            <div className="flex items-center gap-3 text-[var(--text-secondary)] text-sm">
              <Clock className="w-4 h-4 text-[var(--text-muted)]" />
              Joined {new Date(customer.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Right Col - Stats & Orders */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard title="Total Spent" value={`Rs ${totalSpent.toLocaleString()}`} icon={<TrendingUp className="w-4 h-4" />} color="violet" />
            <StatCard title="Total Orders" value={orders?.length || 0} icon={<Package className="w-4 h-4" />} color="blue" />
            <StatCard title="Completed" value={completedOrders} icon={<Check className="w-4 h-4" />} color="emerald" />
          </div>

          <div className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Order History</h2>
            
            {orders && orders.length > 0 ? (
              <div className="space-y-3">
                {orders.map(order => (
                  <div key={order.id} className="flex items-center justify-between p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]">
                    <div>
                      <p className="font-mono text-xs text-[var(--text-secondary)] mb-1">#{order.id.split('-')[0]}</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">Rs {order.total.toLocaleString()}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <span className="uppercase text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                        {order.status}
                      </span>
                      <span className="uppercase text-[10px] font-medium tracking-wider text-[var(--text-muted)]">
                        {order.payment_method}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">No orders found for this customer.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
