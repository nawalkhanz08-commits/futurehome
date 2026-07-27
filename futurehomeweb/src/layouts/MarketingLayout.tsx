import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ShoppingCart, Zap, Sun, Bike, Droplets, Lightbulb, Calculator } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/utils/cn'
import { useCartStore } from '@/features/cart/store/useCartStore'
import type { ReactNode } from 'react'


const megaCategories = [
  { icon: Sun, label: 'Solar Panels & Systems', desc: 'Complete solar energy solutions', href: '/products?category=solar', color: 'text-amber-500 bg-amber-50' },
  { icon: Bike, label: 'Electric Bikes', desc: 'Eco-friendly urban mobility', href: '/products?category=ev-bikes', color: 'text-green-600 bg-green-50' },
  { icon: Droplets, label: 'Sanitary Fittings', desc: 'Premium bathroom & kitchen', href: '/products?category=sanitary', color: 'text-blue-500 bg-blue-50' },
  { icon: Lightbulb, label: 'Electrical Equipment', desc: 'Wiring, switches & panels', href: '/products?category=electrical', color: 'text-violet-500 bg-violet-50' },
  { icon: Zap, label: 'Inverters & Batteries', desc: 'Power backup systems', href: '/products?category=inverters', color: 'text-orange-500 bg-orange-50' },
  { icon: Calculator, label: 'Solar ROI Calculator', desc: 'Calculate your savings', href: '/solar-calculator', color: 'text-emerald-600 bg-emerald-50' },
]

interface MarketingLayoutProps {
  children: ReactNode
}

export function MarketingLayout({ children }: MarketingLayoutProps) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const cartCount = useCartStore(state => state.getItemCount())

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen mesh-bg flex flex-col">
      {/* Navbar */}
      <motion.header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-[var(--bg-elevated)]',
          scrolled ? 'border-b border-[var(--border-subtle)] shadow-sm' : ''
        )}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="container-page flex items-center justify-between h-[90px] lg:h-[110px]">
          {/* Logo - Left */}
          <div className="flex-1 flex items-center justify-start">
            <Link to="/" className="inline-block rounded-2xl bg-[var(--bg-surface)] p-2.5 transition-transform duration-250 ease-out hover:scale-[1.05] cursor-pointer"
                  style={{ boxShadow: 'var(--shadow-card)' }}>
              <motion.img 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                src="/logo.png" 
                alt="FutureHome" 
                className="h-[60px] md:h-[75px] lg:h-[90px] w-auto object-contain"
              />
            </Link>
          </div>

          {/* Desktop Nav - Center */}
          <nav className="hidden md:flex items-center justify-center gap-8 flex-1">
            {/* Shop Dropdown */}
            <div
              className="relative group h-full flex items-center"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button className="text-[17px] font-[600] text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors flex items-center gap-1.5 py-4">
                Shop
                <svg className={`w-4 h-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
              </button>
              <AnimatePresence>
                {megaOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-[80%] left-1/2 -translate-x-1/2 mt-2 w-[520px] bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-subtle)] shadow-2xl p-5 grid grid-cols-2 gap-3"
                  >
                    {megaCategories.map(({ icon: Icon, label, desc, href, color }) => (
                      <Link
                        key={href}
                        to={href}
                        onClick={() => setMegaOpen(false)}
                        className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[15px] font-[600] text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">{label}</p>
                          <p className="text-[12px] text-gray-500 mt-0.5">{desc}</p>
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/solar-calculator" className="text-[17px] font-[600] text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors py-4">
              Solar Calculator
            </NavLink>
            <NavLink to="/products" className="text-[17px] font-[600] text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors py-4">
              All Products
            </NavLink>
          </nav>

          {/* Desktop Actions - Right */}
          <div className="hidden md:flex items-center justify-end gap-6 flex-1">
            <Link to="/cart" className="text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors relative p-2">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-[#16A34A] text-[11px] text-white flex items-center justify-center rounded-full font-bold shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>
            {isAuthenticated ? (
              <Link to="/dashboard" 
                    className="flex items-center justify-center text-white bg-[#16A34A] hover:bg-[#15803d] transition-all duration-250 ease-out hover:scale-[1.03] hover:-translate-y-0.5"
                    style={{ borderRadius: '14px', height: '50px', padding: '0 30px', boxShadow: '0 8px 25px rgba(22,163,74,.25)' }}>
                <span className="text-[16px] font-[600]">My Account</span>
              </Link>
            ) : (
              <>
                <Link to="/auth/sign-in" className="text-[17px] font-[600] text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors">
                  Sign In
                </Link>
                <Link to="/auth/sign-up" 
                      className="flex items-center justify-center text-white bg-[#16A34A] hover:bg-[#15803d] transition-all duration-250 ease-out hover:scale-[1.03] hover:-translate-y-0.5"
                      style={{ borderRadius: '14px', height: '50px', padding: '0 30px', boxShadow: '0 8px 25px rgba(22,163,74,.25)' }}>
                  <span className="text-[16px] font-[600]">Get Started</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="md:hidden flex items-center justify-end gap-4 flex-1">
            <Link to="/cart" className="text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors relative p-2">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-[#16A34A] text-[11px] text-white flex items-center justify-center rounded-full font-bold shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors p-2"
            >
              {mobileOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden bg-[var(--bg-elevated)] border-t border-[var(--border-subtle)] shadow-lg"
            >
              <div className="container-page py-4 space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-gray-500 px-4 pb-1 font-semibold">Categories</p>
                {megaCategories.map(({ label, href, icon: Icon, color }) => (
                  <Link
                    key={href}
                    to={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-[16px] font-[500] text-[#1F2937] hover:bg-gray-50 rounded-xl transition-all"
                  >
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", color)}>
                      <Icon className="w-4 h-4" />
                    </div>
                    {label}
                  </Link>
                ))}
                <div className="pt-4 pb-2 space-y-3 border-t border-gray-100 mt-2 px-4">
                  {isAuthenticated ? (
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)} 
                          className="flex items-center justify-center w-full text-white bg-[#16A34A] hover:bg-[#15803d] transition-all"
                          style={{ borderRadius: '12px', height: '48px' }}>
                      <span className="text-[16px] font-[600]">My Account</span>
                    </Link>
                  ) : (
                    <>
                      <Link to="/auth/sign-in" onClick={() => setMobileOpen(false)} 
                            className="flex items-center justify-center w-full text-[#1F2937] border border-gray-200 hover:bg-gray-50 transition-all"
                            style={{ borderRadius: '12px', height: '48px' }}>
                        <span className="text-[16px] font-[600]">Sign In</span>
                      </Link>
                      <Link to="/auth/sign-up" onClick={() => setMobileOpen(false)} 
                            className="flex items-center justify-center w-full text-white bg-[#16A34A] hover:bg-[#15803d] transition-all shadow-sm"
                            style={{ borderRadius: '12px', height: '48px' }}>
                        <span className="text-[16px] font-[600]">Get Started Free</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.main 
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex-1 pt-[90px] lg:pt-[110px]"
        >
          {children}
        </motion.main>
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-12">
        <div className="container-page">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center mb-4 inline-flex w-fit">
                <img src="/logo.png" alt="FutureHome" className="h-14 object-contain mix-blend-multiply -ml-3" />
              </Link>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Pakistan's premier store for solar energy, EV bikes, sanitary, and electrical solutions. Build a smarter home.
              </p>
            </div>
            {[
              { heading: 'Shop', links: ['Solar Energy', 'EV Bikes', 'Sanitary', 'Electrical', 'Inverters'] },
              { heading: 'Tools', links: ['Solar Calculator', 'ROI Estimator', 'Product Compare', 'Installation Guide'] },
              { heading: 'Company', links: ['About Us', 'Blog', 'Careers', 'Contact', 'Privacy Policy'] },
            ].map((col) => (
              <div key={col.heading}>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                  {col.heading}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-[var(--text-secondary)] hover:text-white transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[var(--text-muted)]">
              © {new Date().getFullYear()} FutureHome. Pakistan's Smart Energy Store. All rights reserved.
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              🌱 Powered by clean energy · Built with ❤️
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
