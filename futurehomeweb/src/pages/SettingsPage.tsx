import { motion } from 'framer-motion'
import { Settings, Bell, Shield } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { pageVariants } from '@/lib/animations'

export default function SettingsPage() {
  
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
