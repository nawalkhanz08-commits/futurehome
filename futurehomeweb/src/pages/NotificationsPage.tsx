import { motion } from 'framer-motion'
import { Bell, Check, Info, Heart, MessageSquare, AlertCircle } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useNotifications, useMarkNotificationsRead } from '@/features/notifications/hooks/useNotifications'
import { EmptyState } from '@/components/shared/EmptyState'
import { Skeleton } from '@/components/shared/LoadingSpinner'
import { formatDate } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { pageVariants, containerVariants, itemVariants } from '@/lib/animations'
import type { Notification } from '@/types/global.types'

const getIconForType = (type: Notification['type']) => {
  switch (type) {
    case 'inquiry':
      return { icon: MessageSquare, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' }
    case 'update':
      return { icon: Heart, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' }
    case 'system':
      return { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' }
    default:
      return { icon: AlertCircle, color: 'text-[var(--text-muted)]', bg: 'bg-white/5 border-white/10' }
  }
}

export default function NotificationsPage() {
  const { data: notifications, isLoading, unreadCount } = useNotifications()
  const markRead = useMarkNotificationsRead()

  return (
    <DashboardLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="p-6 lg:p-8 space-y-6 max-w-3xl mx-auto"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Bell className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">Notifications</h1>
              <p className="text-[var(--text-muted)] text-sm">
                You have {unreadCount} unread message{unreadCount !== 1 && 's'}
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={() => markRead.mutate()}
              disabled={markRead.isPending}
              className="btn-primary py-2 text-sm flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Mark all as read
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-4 flex gap-4">
                <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <Skeleton className="h-4 w-1/3 rounded" />
                  <Skeleton className="h-3 w-2/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (notifications?.length ?? 0) === 0 ? (
          <EmptyState
            icon={Bell}
            title="All caught up!"
            description="You don't have any notifications right now."
          />
        ) : (
          <motion.div variants={containerVariants} className="space-y-3">
            {notifications!.map((notification) => {
              const { icon: Icon, color, bg } = getIconForType(notification.type)
              return (
                <motion.div
                  key={notification.id}
                  variants={itemVariants}
                  className={cn(
                    'card p-4 flex gap-4 transition-colors',
                    !notification.is_read ? 'bg-[var(--bg-elevated)] border-[var(--border-default)]' : 'opacity-70'
                  )}
                >
                  <div className={cn('w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0', bg)}>
                    <Icon className={cn('w-5 h-5', color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h3 className={cn(
                        'font-semibold text-sm',
                        !notification.is_read ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                      )}>
                        {notification.title}
                      </h3>
                      <span className="text-[10px] text-[var(--text-muted)] whitespace-nowrap">
                        {formatDate(notification.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {notification.message}
                    </p>
                  </div>
                  {!notification.is_read && (
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  )}
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </motion.div>
    </DashboardLayout>
  )
}
