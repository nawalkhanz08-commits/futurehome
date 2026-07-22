import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('flex flex-col items-center justify-center py-16 px-8 text-center', className)}
    >
      <div className="w-20 h-20 rounded-3xl bg-[var(--brand-muted)] border border-[var(--border-default)] flex items-center justify-center mb-6">
        <Icon className="w-9 h-9 text-[var(--brand)]" strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="btn-primary mt-6 text-sm"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  )
}
