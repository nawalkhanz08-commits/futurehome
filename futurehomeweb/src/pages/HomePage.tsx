import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sun, Bike, Droplets, Lightbulb, Zap, Calculator,
  ArrowRight, ShieldCheck, Truck, HeadphonesIcon, Star,
  TrendingUp, Leaf
} from 'lucide-react'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { containerVariants, itemVariants } from '@/lib/animations'

const CATEGORIES = [
  {
    icon: Sun,
    label: 'Solar Energy',
    desc: 'Panels, inverters & complete solar systems',
    href: '/products?category=solar',
    gradient: 'from-amber-400 to-orange-500',
    bg: 'from-amber-500/10 to-orange-500/5',
    border: 'border-amber-500/20',
    stat: '500W–20kW systems',
  },
  {
    icon: Bike,
    label: 'Electric Bikes',
    desc: 'Eco-friendly EV bikes for city & off-road',
    href: '/products?category=ev-bikes',
    gradient: 'from-green-400 to-emerald-600',
    bg: 'from-green-500/10 to-emerald-500/5',
    border: 'border-green-500/20',
    stat: '60–120 km range',
  },
  {
    icon: Droplets,
    label: 'Sanitary Fittings',
    desc: 'Premium bathroom & kitchen fixtures',
    href: '/products?category=sanitary',
    gradient: 'from-blue-400 to-cyan-500',
    bg: 'from-blue-500/10 to-cyan-500/5',
    border: 'border-blue-500/20',
    stat: '1,200+ products',
  },
  {
    icon: Lightbulb,
    label: 'Electrical',
    desc: 'Wiring, switches, panels & more',
    href: '/products?category=electrical',
    gradient: 'from-violet-400 to-purple-600',
    bg: 'from-violet-500/10 to-purple-500/5',
    border: 'border-violet-500/20',
    stat: 'Top brands stocked',
  },
  {
    icon: Zap,
    label: 'Inverters & Batteries',
    desc: 'Power backup & UPS solutions',
    href: '/products?category=inverters',
    gradient: 'from-rose-400 to-pink-600',
    bg: 'from-rose-500/10 to-pink-500/5',
    border: 'border-rose-500/20',
    stat: '1kVA–50kVA range',
  },
  {
    icon: Calculator,
    label: 'Solar Calculator',
    desc: 'Estimate your ROI & savings',
    href: '/solar-calculator',
    gradient: 'from-teal-400 to-emerald-500',
    bg: 'from-teal-500/10 to-emerald-500/5',
    border: 'border-teal-500/20',
    stat: 'Free tool',
  },
]

const WHY_US = [
  {
    icon: ShieldCheck,
    title: 'Genuine Products',
    desc: 'All products are sourced directly from certified manufacturers with full warranty.',
  },
  {
    icon: Truck,
    title: 'Nationwide Delivery',
    desc: 'Fast delivery across all major cities in Pakistan. Free shipping on large orders.',
  },
  {
    icon: HeadphonesIcon,
    title: 'Expert Support',
    desc: 'Our energy & electrical experts guide you through product selection & installation.',
  },
  {
    icon: Calculator,
    title: 'Free ROI Calculator',
    desc: 'Use our solar calculator to know your exact payback period before you buy.',
  },
]

const STATS = [
  { value: '10,000+', label: 'Happy Customers', icon: Star },
  { value: '5,000+', label: 'Products Available', icon: TrendingUp },
  { value: '50 MW+', label: 'Solar Installed', icon: Sun },
  { value: '2,000+', label: 'Tons CO₂ Saved', icon: Leaf },
]

export default function HomePage() {
  return (
    <MarketingLayout>
      {/* ── Hero ── */}
      <section className="relative min-h-[calc(100vh-64px)] flex items-center overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-green-500/10 to-emerald-500/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-amber-500/10 to-orange-500/5 blur-3xl pointer-events-none" />

        <div className="container-page relative z-10 pt-12 pb-20">
          <motion.div
            variants={containerVariants}
            initial="initial"
            animate="animate"
            className="max-w-4xl"
          >
            {/* Badge */}
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold px-4 py-2 rounded-full mb-6">
              <Zap className="w-3.5 h-3.5" />
              Pakistan's #1 Smart Energy Store
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-5xl sm:text-6xl xl:text-7xl font-bold font-display leading-[1.05] tracking-tight mb-6"
            >
              Power your home,{' '}
              <span className="text-gradient">smarter.</span>
              <br />
              Save more. Live better.
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed max-w-2xl mb-10"
            >
              FutureHome is your one-stop solution for solar energy, EV bikes, sanitary fittings,
              and electrical equipment — everything you need to build a smarter, greener home.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link
                to="/products"
                className="btn-primary inline-flex items-center gap-2 py-4 px-8 text-base rounded-2xl shadow-lg shadow-green-500/20"
              >
                Shop All Products
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/solar-calculator"
                className="inline-flex items-center gap-2 py-4 px-8 text-base rounded-2xl border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-white transition-all"
              >
                <Calculator className="w-5 h-5" />
                Solar ROI Calculator
              </Link>
            </motion.div>

            {/* Trust stats */}
            <motion.div variants={itemVariants} className="flex flex-wrap gap-6 text-sm text-[var(--text-muted)]">
              {['10,000+ customers served', 'Nationwide delivery', '1-year warranty on all products'].map((s) => (
                <div key={s} className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--brand)]" />
                  {s}
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Floating Stat cards */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl"
          >
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="card p-5 text-center hover:border-[var(--border-default)] transition-all">
                <Icon className="w-5 h-5 text-[var(--brand)] mx-auto mb-2" />
                <div className="text-2xl font-bold font-display text-[var(--text-primary)]">{value}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-24 border-t border-[var(--border-subtle)]">
        <div className="container-page">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <span className="badge badge-brand mb-4">Product Categories</span>
            <h2 className="text-4xl font-bold font-display mb-4">
              Everything for a{' '}
              <span className="text-gradient">smarter home</span>
            </h2>
            <p className="text-[var(--text-secondary)]">
              From solar panels to EV bikes — we stock everything you need to power your home sustainably.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
              >
                <Link
                  to={cat.href}
                  className={`card p-6 space-y-4 hover:border-[var(--border-default)] hover:-translate-y-1 transition-all duration-300 bg-gradient-to-br ${cat.bg} ${cat.border} group block`}
                >
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.gradient} flex items-center justify-center shadow-lg`}>
                    <cat.icon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--text-primary)] text-lg group-hover:text-white transition-colors">{cat.label}</h3>
                    <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">{cat.desc}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-muted)] bg-white/5 px-3 py-1 rounded-full border border-white/10">
                      {cat.stat}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why FutureHome ── */}
      <section className="py-24 border-t border-[var(--border-subtle)]">
        <div className="container-page">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <span className="badge badge-brand mb-4">Why FutureHome</span>
            <h2 className="text-4xl font-bold font-display mb-4">
              Shop with{' '}
              <span className="text-gradient">confidence</span>
            </h2>
            <p className="text-[var(--text-secondary)]">
              We're more than a store. We're your partner in building a sustainable, energy-efficient home.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_US.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6 space-y-4 hover:border-[var(--border-default)] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-[var(--brand-muted)] flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-[var(--brand)]" />
                </div>
                <h3 className="font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Solar CTA Banner ── */}
      <section className="py-24">
        <div className="container-page">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="card-elevated rounded-3xl p-10 md:p-16 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-amber-500/10 pointer-events-none" />
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold px-4 py-2 rounded-full mb-4">
                  <Sun className="w-3.5 h-3.5" />
                  Free Solar ROI Tool
                </div>
                <h2 className="text-4xl font-bold font-display mb-4">
                  How much can you save{' '}
                  <span className="text-gradient">going solar?</span>
                </h2>
                <p className="text-[var(--text-secondary)] text-lg leading-relaxed">
                  Use our free Solar ROI Calculator to instantly see your payback period, annual savings in PKR, 25-year profit, and CO₂ offset — all based on real NEPRA tariff rates.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col gap-4 shrink-0">
                <Link to="/solar-calculator" className="btn-primary inline-flex items-center gap-2 py-4 px-8 text-base whitespace-nowrap">
                  Calculate My Savings <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/products" className="inline-flex items-center justify-center gap-2 py-4 px-8 text-base rounded-xl border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-white transition-all whitespace-nowrap">
                  <ShieldCheck className="w-5 h-5" />
                  Shop Solar Products
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  )
}
