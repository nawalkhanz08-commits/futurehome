import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/utils/cn'

interface StatCardProps {
  title: string
  value: string | number
  icon: ReactNode
  trend?: number // percentage, positive = up, negative = down
  trendLabel?: string
  color?: 'violet' | 'blue' | 'emerald' | 'amber' | 'rose'
  className?: string
}

const colorMap = {
  violet: {
    icon: 'rgba(139, 92, 246, 0.15)',
    iconBorder: 'rgba(139, 92, 246, 0.3)',
    text: '#a78bfa',
    glow: 'rgba(139, 92, 246, 0.05)',
  },
  blue: {
    icon: 'rgba(59, 130, 246, 0.15)',
    iconBorder: 'rgba(59, 130, 246, 0.3)',
    text: '#60a5fa',
    glow: 'rgba(59, 130, 246, 0.05)',
  },
  emerald: {
    icon: 'rgba(16, 185, 129, 0.15)',
    iconBorder: 'rgba(16, 185, 129, 0.3)',
    text: '#34d399',
    glow: 'rgba(16, 185, 129, 0.05)',
  },
  amber: {
    icon: 'rgba(245, 158, 11, 0.15)',
    iconBorder: 'rgba(245, 158, 11, 0.3)',
    text: '#fbbf24',
    glow: 'rgba(245, 158, 11, 0.05)',
  },
  rose: {
    icon: 'rgba(244, 63, 94, 0.15)',
    iconBorder: 'rgba(244, 63, 94, 0.3)',
    text: '#fb7185',
    glow: 'rgba(244, 63, 94, 0.05)',
  },
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  trendLabel,
  color = 'violet',
  className,
}: StatCardProps) {
  const c = colorMap[color]
  const isPositive = trend !== undefined && trend >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={cn('relative rounded-2xl p-5 overflow-hidden card', className)}
      style={{
        boxShadow: `0 0 30px ${c.glow}`,
      }}
    >
      {/* Background radial glow */}
      <div
        className="absolute -top-6 -right-6 w-32 h-32 rounded-full opacity-50 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${c.glow} 0%, transparent 70%)` }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)] mb-1">{title}</p>
          <p className="text-2xl font-bold text-[var(--text-primary)]">{value}</p>
          {trend !== undefined && (
            <div
              className={cn(
                'mt-2 flex items-center gap-1 text-xs font-medium',
                isPositive ? 'text-emerald-400' : 'text-red-400'
              )}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {isPositive ? '+' : ''}{trend}%
              {trendLabel && <span className="text-gray-500 font-normal ml-1">{trendLabel}</span>}
            </div>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: c.icon,
            border: `1px solid ${c.iconBorder}`,
            color: c.text,
          }}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  )
}
