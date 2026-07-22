import { motion } from 'framer-motion'
import { Home, ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
        className="text-center space-y-8 max-w-md"
      >
        <div className="relative inline-block">
          <motion.div
            animate={{ rotate: [0, -5, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            className="text-[10rem] font-black font-display leading-none text-gradient select-none"
          >
            404
          </motion.div>
          <div className="absolute inset-0 text-[10rem] font-black font-display leading-none blur-3xl opacity-20 text-indigo-500 select-none">
            404
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">
            Page not found
          </h1>
          <p className="text-[var(--text-muted)] text-sm">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl border border-[var(--border-default)] text-sm font-medium text-[var(--text-secondary)] hover:text-white hover:border-[var(--border-strong)] transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Go back
          </button>
          <Link to="/" className="btn-primary flex items-center justify-center gap-2 py-2.5 px-6 text-sm">
            <Home className="w-4 h-4" />
            Home
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
