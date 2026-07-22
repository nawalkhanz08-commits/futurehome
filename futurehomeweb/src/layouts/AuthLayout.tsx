import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sun, Bike, Zap, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
  title: string
  subtitle: string
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen mesh-bg flex">
      {/* Left — Decorative Panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden items-center justify-center p-12">
        {/* Decorative blobs */}
        <div className="absolute -top-40 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-green-500/15 to-emerald-500/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-80 h-80 rounded-full bg-gradient-to-br from-amber-500/10 to-orange-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-lg space-y-8">
          {/* Logo */}
          <Link to="/" className="flex items-center w-fit">
            <img src="/logo.png" alt="FutureHome" className="h-20 object-contain mix-blend-multiply -ml-4" />
          </Link>

          {/* Headline */}
          <div className="space-y-4">
            <h1 className="text-4xl xl:text-5xl font-bold font-display leading-tight">
              Power your home,{' '}
              <span className="text-gradient">smarter.</span>
              <br />
              Save more today.
            </h1>
            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
              Solar energy, EV bikes, sanitary fittings & electrical equipment — everything for a greener, smarter home in Pakistan.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: '10K+', label: 'Customers' },
              { value: '5K+', label: 'Products' },
              { value: '50MW+', label: 'Solar Installed' },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-4 text-center"
              >
                <div className="text-2xl font-bold text-gradient">{stat.value}</div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-3">
            {[
              { icon: Sun, label: 'Solar Energy', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
              { icon: Bike, label: 'EV Bikes', color: 'text-green-400 bg-green-500/10 border-green-500/20' },
              { icon: Zap, label: 'Inverters', color: 'text-violet-400 bg-violet-500/10 border-violet-500/20' },
              { icon: ShieldCheck, label: '1-Year Warranty', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
            ].map(({ icon: Icon, label, color }) => (
              <div key={label} className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${color}`}>
                <Icon className="w-3.5 h-3.5" />
                {label}
              </div>
            ))}
          </div>

          {/* Testimonial */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-5"
          >
            <p className="text-sm text-[var(--text-secondary)] italic leading-relaxed">
              "FutureHome installed our 10kW solar system and our electricity bill dropped from Rs 45,000 to nearly zero. Best investment we've made."
            </p>
            <div className="flex items-center gap-3 mt-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-xs font-bold text-white">
                AK
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">Ahmed Khan</div>
                <div className="text-xs text-[var(--text-muted)]">Solar customer, Lahore</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right — Auth Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden mb-8">
            <Link to="/" className="flex items-center w-fit">
              <img src="/logo.png" alt="FutureHome" className="h-16 object-contain mix-blend-multiply -ml-4" />
            </Link>
          </div>

          {/* Form header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold font-display text-[var(--text-primary)]">{title}</h2>
            <p className="text-[var(--text-muted)] mt-2 text-sm">{subtitle}</p>
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  )
}
