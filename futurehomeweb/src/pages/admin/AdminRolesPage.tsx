import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, X, Shield, CheckSquare, Square, Lock } from 'lucide-react'
import {
  useAdminRoles,
  useAdminPermissions,
  useRolePermissions,
  useCreateRole,
  useUpdateRolePermissions,
  useDeleteRole,
} from '@/features/admin/hooks/useAdminRoles'
import type { Role, Permission } from '@/features/admin/services/adminService'

// Group permissions by module
function groupByModule(permissions: Permission[]) {
  return permissions.reduce<Record<string, Permission[]>>((acc, p) => {
    if (!acc[p.module]) acc[p.module] = []
    acc[p.module].push(p)
    return acc
  }, {})
}

// Module icons
const moduleColors: Record<string, string> = {
  analytics: '#8b5cf6',
  products: '#3b82f6',
  brands: '#10b981',
  categories: '#f59e0b',
  users: '#ec4899',
  orders: '#6366f1',
  roles: '#ef4444',
  inventory: '#14b8a6',
  coupons: '#f97316',
}

function RolePermissionsEditor({
  role,
  allPermissions,
  onClose,
}: {
  role: Role
  allPermissions: Permission[]
  onClose: () => void
}) {
  const { data: currentPermIds = [] } = useRolePermissions(role.id)
  const updatePerms = useUpdateRolePermissions()
  const [selected, setSelected] = useState<Set<string>>(new Set(currentPermIds))

  // Sync when data loads
  if (currentPermIds.length > 0 && selected.size === 0) {
    setSelected(new Set(currentPermIds))
  }

  const toggle = (pid: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(pid)) next.delete(pid)
      else next.add(pid)
      return next
    })
  }

  const toggleModule = (perms: Permission[]) => {
    const allSelected = perms.every((p) => selected.has(p.id))
    setSelected((prev) => {
      const next = new Set(prev)
      if (allSelected) perms.forEach((p) => next.delete(p.id))
      else perms.forEach((p) => next.add(p.id))
      return next
    })
  }

  const handleSave = async () => {
    await updatePerms.mutateAsync({ roleId: role.id, permissionIds: Array.from(selected) })
    onClose()
  }

  const grouped = groupByModule(allPermissions)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 16 }}
        className="w-full max-w-lg rounded-2xl flex flex-col max-h-[85vh]"
        style={{
          background: '#111124',
          border: '1px solid rgba(139,92,246,0.2)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)' }}
            >
              <Shield className="w-3.5 h-3.5 text-violet-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Edit Permissions</p>
              <p className="text-xs text-gray-500 capitalize">{role.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {Object.entries(grouped).map(([module, perms]) => {
            const allSelected = perms.every((p) => selected.has(p.id))
            const someSelected = perms.some((p) => selected.has(p.id)) && !allSelected
            const color = moduleColors[module] || '#8b5cf6'

            return (
              <div
                key={module}
                className="rounded-xl overflow-hidden"
                style={{ border: '1px solid rgba(255,255,255,0.06)' }}
              >
                {/* Module header */}
                <button
                  onClick={() => toggleModule(perms)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 transition-colors"
                  style={{ background: `${color}08` }}
                >
                  {allSelected ? (
                    <CheckSquare className="w-4 h-4 flex-shrink-0" style={{ color }} />
                  ) : someSelected ? (
                    <CheckSquare className="w-4 h-4 flex-shrink-0 opacity-50" style={{ color }} />
                  ) : (
                    <Square className="w-4 h-4 flex-shrink-0 text-gray-600" />
                  )}
                  <span
                    className="text-xs font-bold uppercase tracking-wider capitalize"
                    style={{ color }}
                  >
                    {module}
                  </span>
                  <span className="ml-auto text-xs text-gray-600">
                    {perms.filter((p) => selected.has(p.id)).length}/{perms.length}
                  </span>
                </button>

                {/* Individual permissions */}
                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                  {perms.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => toggle(p.id)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-white/5 transition-colors text-left"
                    >
                      {selected.has(p.id) ? (
                        <CheckSquare className="w-3.5 h-3.5 flex-shrink-0 text-violet-400" />
                      ) : (
                        <Square className="w-3.5 h-3.5 flex-shrink-0 text-gray-600" />
                      )}
                      <span className="text-xs font-medium text-gray-300 capitalize">
                        {p.action}
                      </span>
                      {p.description && (
                        <span className="ml-auto text-xs text-gray-600 text-right">
                          {p.description}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div
          className="flex gap-3 px-5 py-4 flex-shrink-0"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-xl text-sm font-semibold text-gray-400"
            style={{ border: '1px solid rgba(255,255,255,0.08)' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={updatePerms.isPending}
            className="flex-1 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
          >
            {updatePerms.isPending ? 'Saving…' : 'Save Permissions'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function AdminRolesPage() {
  const { data: roles = [], isLoading } = useAdminRoles()
  const { data: permissions = [] } = useAdminPermissions()
  const createRole = useCreateRole()
  const deleteRole = useDeleteRole()

  const [editRole, setEditRole] = useState<Role | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [newRoleName, setNewRoleName] = useState('')
  const [newRoleDesc, setNewRoleDesc] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await createRole.mutateAsync({
      name: newRoleName.toLowerCase().replace(/\s+/g, '_'),
      description: newRoleDesc,
      permissionIds: [],
    })
    setCreateOpen(false)
    setNewRoleName('')
    setNewRoleDesc('')
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Roles & Permissions</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage access control for your team</p>
        </div>
        <button
          id="create-role-btn"
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:scale-[1.02] transition-all"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
        >
          <Plus className="w-4 h-4" /> New Role
        </button>
      </div>

      {/* Roles Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-2xl animate-pulse"
              style={{ background: 'rgba(255,255,255,0.03)' }}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {roles.map((role) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative rounded-2xl p-5 space-y-3"
              style={{
                background: 'linear-gradient(135deg, #111124 0%, #0f0f1a 100%)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              {role.is_system && (
                <div
                  className="absolute top-3 right-3 flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider"
                  style={{ background: 'rgba(139,92,246,0.1)', color: '#a78bfa' }}
                >
                  <Lock className="w-2.5 h-2.5" /> System
                </div>
              )}

              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}
                >
                  <Shield className="w-4 h-4 text-violet-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white capitalize">{role.name}</p>
                  <p className="text-xs text-gray-500">
                    {role.description || 'No description'}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setEditRole(role)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    background: 'rgba(139,92,246,0.1)',
                    border: '1px solid rgba(139,92,246,0.2)',
                    color: '#a78bfa',
                  }}
                >
                  Edit Permissions
                </button>
                {!role.is_system && (
                  <button
                    onClick={async () => {
                      if (confirm(`Delete role "${role.name}"?`)) {
                        await deleteRole.mutateAsync(role.id)
                      }
                    }}
                    className="p-1.5 rounded-lg transition-colors"
                    style={{
                      background: 'rgba(239,68,68,0.1)',
                      border: '1px solid rgba(239,68,68,0.15)',
                      color: '#f87171',
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Permissions Grid (read-only reference) */}
      <div>
        <h2 className="text-sm font-semibold text-gray-400 mb-3">Available Permissions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {Object.entries(groupByModule(permissions)).map(([module, perms]) => (
            <div
              key={module}
              className="rounded-xl p-3 space-y-1.5"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              <p
                className="text-[10px] font-bold uppercase tracking-wider capitalize"
                style={{ color: moduleColors[module] || '#8b5cf6' }}
              >
                {module}
              </p>
              {perms.map((p) => (
                <p key={p.id} className="text-xs text-gray-500 capitalize">
                  {p.action}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Edit Permissions Modal */}
      <AnimatePresence>
        {editRole && (
          <RolePermissionsEditor
            role={editRole}
            allPermissions={permissions}
            onClose={() => setEditRole(null)}
          />
        )}
      </AnimatePresence>

      {/* Create Role Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 16 }}
              className="w-full max-w-sm rounded-2xl p-6 space-y-4"
              style={{ background: '#111124', border: '1px solid rgba(139,92,246,0.2)' }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">New Role</h2>
                <button onClick={() => setCreateOpen(false)} className="text-gray-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Role Name *</label>
                  <input
                    required
                    type="text"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    placeholder="e.g. Editor"
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'white',
                    }}
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    Will be saved as: <code style={{ color: '#a78bfa' }}>{newRoleName.toLowerCase().replace(/\s+/g, '_')}</code>
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
                  <input
                    type="text"
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                    placeholder="What this role can do…"
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'white',
                    }}
                  />
                </div>
                <p className="text-xs text-gray-600">
                  You can assign permissions to this role after creation.
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-gray-400"
                    style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createRole.isPending}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
                  >
                    {createRole.isPending ? 'Creating…' : 'Create Role'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
