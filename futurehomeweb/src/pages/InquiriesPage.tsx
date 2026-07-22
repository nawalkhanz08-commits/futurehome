import { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Calendar, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useAuth } from '@/contexts/AuthContext'
import { useBuyerInquiries, useAgentInquiries, useUpdateInquiryStatus } from '@/features/inquiries/hooks/useInquiries'
import { EmptyState } from '@/components/shared/EmptyState'
import { Skeleton } from '@/components/shared/LoadingSpinner'
import { formatDate } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { pageVariants, containerVariants, itemVariants } from '@/lib/animations'
import type { InquiryWithDetails } from '@/types/global.types'

function InquiryCard({ inquiry, isAgent }: { inquiry: InquiryWithDetails; isAgent: boolean }) {
  const updateStatus = useUpdateInquiryStatus()
  const otherParty = isAgent ? inquiry.buyer : inquiry.agent
  const property = inquiry.property

  return (
    <motion.div variants={itemVariants} className="card p-5 space-y-4">
      <div className="flex items-start gap-4">
        {/* Property Image */}
        <Link to={`/properties/${property.id}`} className="block w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
          {property.cover_image_url ? (
            <img src={property.cover_image_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-[var(--bg-elevated)]" />
          )}
        </Link>
        
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Link
                to={`/properties/${property.id}`}
                className="font-bold text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors line-clamp-1"
              >
                {property.title}
              </Link>
              <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                {property.address}, {property.city}
              </p>
            </div>
            <span className={cn(
              'badge whitespace-nowrap text-[11px]',
              inquiry.status === 'new' && 'badge-warning',
              inquiry.status === 'read' && 'badge-brand',
              inquiry.status === 'replied' && 'badge-success',
              inquiry.status === 'closed' && 'bg-white/5 text-white/50'
            )}>
              {inquiry.status}
            </span>
          </div>

          <p className="text-sm text-[var(--text-secondary)] mt-3 line-clamp-2">
            "{inquiry.message}"
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            {otherParty?.avatar_url ? (
              <img src={otherParty.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs font-bold bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                {otherParty?.full_name?.[0]?.toUpperCase() ?? '?'}
              </div>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {isAgent ? 'From:' : 'To:'} {otherParty?.full_name ?? 'Unknown'}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <Calendar className="w-3 h-3 text-[var(--text-muted)]" />
              <span className="text-[11px] text-[var(--text-muted)]">
                {formatDate(inquiry.created_at)}
              </span>
            </div>
          </div>
        </div>

        {isAgent && inquiry.status === 'new' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateStatus.mutate({ id: inquiry.id, status: 'replied' })}
              disabled={updateStatus.isPending}
              className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" /> Mark Replied
            </button>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function InquiriesPage() {
  const { profile } = useAuth()
  const isAgent = profile?.role === 'agent' || profile?.role === 'admin'
  const [filter, setFilter] = useState<'all' | 'new'>('all')

  const buyerQuery = useBuyerInquiries()
  const agentQuery = useAgentInquiries()
  
  const isLoading = isAgent ? agentQuery.isLoading : buyerQuery.isLoading
  const inquiries = (isAgent ? agentQuery.data : buyerQuery.data) ?? []

  const filteredInquiries = inquiries.filter((inq) => filter === 'all' || inq.status === 'new')

  return (
    <DashboardLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="p-6 lg:p-8 space-y-6 max-w-4xl mx-auto"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">
                {isAgent ? 'Leads & Inquiries' : 'My Inquiries'}
              </h1>
              <p className="text-[var(--text-muted)] text-sm">
                {isAgent ? 'Manage messages from potential buyers.' : 'Track properties you have inquired about.'}
              </p>
            </div>
          </div>

          <div className="flex items-center bg-[var(--bg-elevated)] p-1 rounded-xl border border-[var(--border-subtle)] w-fit">
            <button
              onClick={() => setFilter('all')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-sm font-medium transition-colors',
                filter === 'all' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-muted)] hover:text-white'
              )}
            >
              All
            </button>
            <button
              onClick={() => setFilter('new')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-sm font-medium transition-colors',
                filter === 'new' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-muted)] hover:text-white'
              )}
            >
              New
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-5 space-y-4">
                <div className="flex gap-4">
                  <Skeleton className="w-20 h-20 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/3 rounded" />
                    <Skeleton className="h-3 w-1/4 rounded" />
                    <Skeleton className="h-4 w-full rounded mt-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredInquiries.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={filter === 'new' ? "No new inquiries" : "No inquiries yet"}
            description={
              isAgent 
                ? "You'll see messages from buyers interested in your listings here."
                : "When you contact an agent about a property, the conversation will appear here."
            }
          />
        ) : (
          <motion.div variants={containerVariants} className="space-y-4">
            {filteredInquiries.map((inquiry) => (
              <InquiryCard key={inquiry.id} inquiry={inquiry} isAgent={isAgent} />
            ))}
          </motion.div>
        )}
      </motion.div>
    </DashboardLayout>
  )
}
