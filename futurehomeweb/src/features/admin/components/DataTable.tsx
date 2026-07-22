import { useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface Column<T> {
  key: keyof T | string
  header: string
  render?: (row: T) => ReactNode
  sortable?: boolean
  className?: string
}

interface DataTableProps<T extends object> {
  data: T[]
  columns: Column<T>[]
  searchKey?: keyof T
  searchPlaceholder?: string
  actions?: (row: T) => ReactNode
  emptyMessage?: string
  isLoading?: boolean
  rowKey: (row: T) => string
}

type SortDir = 'asc' | 'desc' | null

export function DataTable<T extends object>({
  data,
  columns,
  searchKey,
  searchPlaceholder = 'Search…',
  actions,
  emptyMessage = 'No data found',
  isLoading,
  rowKey,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>(null)

  // Filter
  const filtered = searchKey
    ? data.filter((row) => {
        const val = String((row as Record<string, unknown>)[searchKey as string] ?? '')
        return val.toLowerCase().includes(search.toLowerCase())
      })
    : data

  // Sort
  const sorted = sortCol
    ? [...filtered].sort((a, b) => {
        const av = (a as Record<string, unknown>)[sortCol] ?? ''
        const bv = (b as Record<string, unknown>)[sortCol] ?? ''
        if (av < bv) return sortDir === 'asc' ? -1 : 1
        if (av > bv) return sortDir === 'asc' ? 1 : -1
        return 0
      })
    : filtered

  const handleSort = (key: string) => {
    if (sortCol !== key) {
      setSortCol(key)
      setSortDir('asc')
    } else if (sortDir === 'asc') {
      setSortDir('desc')
    } else {
      setSortCol(null)
      setSortDir(null)
    }
  }

  const SortIcon = ({ col }: { col: string }) => {
    if (sortCol !== col) return <ChevronsUpDown className="w-3 h-3 text-gray-600" />
    if (sortDir === 'asc') return <ChevronUp className="w-3 h-3 text-violet-400" />
    return <ChevronDown className="w-3 h-3 text-violet-400" />
  }

  return (
    <div className="flex flex-col gap-3">
      {searchKey && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            id="data-table-search"
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:max-w-xs pl-9 pr-4 py-2 rounded-xl text-sm outline-none transition-all bg-transparent"
            style={{
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--brand)')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
          />
        </div>
      )}

      <div className="rounded-2xl overflow-hidden card" style={{ border: '1px solid var(--border-subtle)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-subtle)' }}>
                {columns.map((col) => (
                  <th
                    key={String(col.key)}
                    className={cn(
                      'px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap',
                      col.sortable && 'cursor-pointer hover:text-[var(--text-primary)] transition-colors select-none',
                      col.className
                    )}
                    onClick={col.sortable ? () => handleSort(String(col.key)) : undefined}
                  >
                    <div className="flex items-center gap-1.5">
                      {col.header}
                      {col.sortable && <SortIcon col={String(col.key)} />}
                    </div>
                  </th>
                ))}
                {actions && (
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    {columns.map((col) => (
                      <td key={String(col.key)} className="px-4 py-3">
                        <div
                          className="h-4 rounded animate-pulse"
                          style={{ background: 'var(--border-subtle)', width: '60%' }}
                        />
                      </td>
                    ))}
                    {actions && <td className="px-4 py-3" />}
                  </tr>
                ))
              ) : sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="px-4 py-12 text-center text-sm text-[var(--text-muted)]"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                <AnimatePresence>
                  {sorted.map((row, i) => (
                    <motion.tr
                      key={rowKey(row)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="group transition-colors"
                      style={{ borderBottom: '1px solid var(--border-subtle)' }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'var(--bg-elevated)')
                      }
                      onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                    >
                      {columns.map((col) => (
                        <td
                          key={String(col.key)}
                          className={cn('px-4 py-3 text-[var(--text-secondary)]', col.className)}
                        >
                          {col.render
                            ? col.render(row)
                            : String((row as Record<string, unknown>)[String(col.key)] ?? '—')}
                        </td>
                      ))}
                      {actions && (
                        <td className="px-4 py-3 text-right">{actions(row)}</td>
                      )}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
        {/* Footer */}
        <div
          className="px-4 py-2.5 flex items-center justify-between"
          style={{
            background: 'var(--bg-elevated)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <span className="text-xs text-[var(--text-muted)]">
            {sorted.length} of {data.length} row{data.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
