import { motion } from 'framer-motion'
import { Settings, Bell, Shield, Moon, Sun, Monitor } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { pageVariants } from '@/lib/animations'
import { useState } from 'react'

export default function SettingsPage() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('dark')
  
  return (
    <DashboardLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="p-6 lg:p-8 space-y-8 max-w-3xl mx-auto"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[var(--brand-muted)] border border-[var(--border-default)] flex items-center justify-center">
            <Settings className="w-5 h-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">Settings</h1>
            <p className="text-[var(--text-muted)] text-sm">Manage your app preferences.</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Appearance */}
          <div className="card p-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Appearance</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTheme(id as any)}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    theme === id
                      ? 'bg-[var(--brand-muted)] border-[var(--brand)] text-[var(--brand)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-default)]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-[var(--text-primary)]" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Notifications</h2>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Email Notifications', desc: 'Receive daily summaries and alerts' },
                { label: 'Push Notifications', desc: 'Get instant updates on your browser' },
                { label: 'Marketing Emails', desc: 'Receive offers and news' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm text-[var(--text-primary)]">{item.label}</p>
                    <p className="text-xs text-[var(--text-muted)]">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked={i !== 2} />
                    <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--brand)]"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Security */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-[var(--text-primary)]" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Security</h2>
            </div>
            <button className="btn-primary py-2 px-4 text-sm bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 shadow-none">
              Delete Account
            </button>
            <p className="text-xs text-[var(--text-muted)] mt-2">
              Permanently remove your account and all data. This action cannot be undone.
            </p>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  )
}
