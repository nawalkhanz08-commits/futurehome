import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { addToastListener } from '@/hooks/useToast'

interface Toast {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive' | 'success'
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const unsubscribe = addToastListener((toast) => {
      setToasts((prev) => [...prev, toast])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id))
      }, 5000)
    })
    return unsubscribe
  }, [])

  return (
    <div className="fixed bottom-0 right-0 z-50 p-4 w-full md:w-auto flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg shadow-lg border w-full max-w-sm ${
              toast.variant === 'destructive'
                ? 'bg-red-500/10 border-red-500/20 text-red-500'
                : toast.variant === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            {toast.variant === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
            {toast.variant === 'destructive' && <XCircle className="w-5 h-5 shrink-0" />}
            {toast.variant === 'default' && <Info className="w-5 h-5 shrink-0" />}
            
            <div className="flex-1 space-y-1">
              <p className="font-medium text-sm">{toast.title}</p>
              {toast.description && (
                <p className="text-xs opacity-90">{toast.description}</p>
              )}
            </div>

            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-current opacity-50 hover:opacity-100 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
