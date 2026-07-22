import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchRoles,
  fetchPermissions,
  fetchRolePermissions,
  createRole,
  updateRolePermissions,
  deleteRole,
} from '../services/adminService'
import { toast } from '@/hooks/useToast'

const ROLES_KEY = ['admin', 'roles'] as const
const PERMISSIONS_KEY = ['admin', 'permissions'] as const
const rolePermissionsKey = (roleId: string) => ['admin', 'role-permissions', roleId] as const

export function useAdminRoles() {
  return useQuery({
    queryKey: ROLES_KEY,
    queryFn: fetchRoles,
  })
}

export function useAdminPermissions() {
  return useQuery({
    queryKey: PERMISSIONS_KEY,
    queryFn: fetchPermissions,
  })
}

export function useRolePermissions(roleId: string) {
  return useQuery({
    queryKey: rolePermissionsKey(roleId),
    queryFn: () => fetchRolePermissions(roleId),
    enabled: !!roleId,
  })
}

export function useCreateRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      name,
      description,
      permissionIds,
    }: {
      name: string
      description: string
      permissionIds: string[]
    }) => createRole(name, description, permissionIds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ROLES_KEY })
      toast({ title: 'Role created', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}

export function useUpdateRolePermissions() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ roleId, permissionIds }: { roleId: string; permissionIds: string[] }) =>
      updateRolePermissions(roleId, permissionIds),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: rolePermissionsKey(vars.roleId) })
      toast({ title: 'Role permissions updated', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}

export function useDeleteRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (roleId: string) => deleteRole(roleId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ROLES_KEY })
      toast({ title: 'Role deleted', variant: 'success' })
    },
    onError: (err: Error) => toast({ title: err.message, variant: 'destructive' }),
  })
}
