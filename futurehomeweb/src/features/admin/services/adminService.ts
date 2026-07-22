import { supabase } from '@/services/supabase'
import type { Database } from '@/types/database.types'

export type Brand = Database['public']['Tables']['brands']['Row']
export type BrandInsert = Database['public']['Tables']['brands']['Insert']
export type BrandUpdate = Database['public']['Tables']['brands']['Update']

export type Category = Database['public']['Tables']['categories']['Row']
export type CategoryInsert = Database['public']['Tables']['categories']['Insert']
export type CategoryUpdate = Database['public']['Tables']['categories']['Update']

export type Role = Database['public']['Tables']['roles']['Row']
export type Permission = Database['public']['Tables']['permissions']['Row']
export type UserRole = Database['public']['Tables']['user_roles']['Row']

export type AdminProduct = Database['public']['Tables']['products']['Row']
export type AdminProductInsert = Database['public']['Tables']['products']['Insert']
export type AdminProductUpdate = Database['public']['Tables']['products']['Update']

export type AdminProfile = Database['public']['Tables']['profiles']['Row']
export type AdminOrder = Database['public']['Tables']['orders']['Row']

export interface RoleWithPermissions extends Role {
  permissions: Permission[]
}

export interface AdminAnalytics {
  total_users: number
  total_orders: number
  total_revenue: number
  active_products: number
  low_stock_count: number
  orders_last_30d: number
  revenue_last_30d: number
}

export interface MonthlyRevenue {
  month_label: string
  revenue: number
  orders_count: number
}

export interface UserGrowth {
  month_label: string
  new_users: number
}

// ===========================================================
// ANALYTICS
// ===========================================================
export async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  const { data, error } = await supabase.from('admin_analytics').select('*').single()
  if (error) throw new Error(error.message)
  return data as AdminAnalytics
}

export async function fetchMonthlyRevenue(monthsBack = 12): Promise<MonthlyRevenue[]> {
  const { data, error } = await supabase.rpc('get_monthly_revenue', {
    months_back: monthsBack,
  })
  if (error) throw new Error(error.message)
  return (data ?? []) as MonthlyRevenue[]
}

export async function fetchUserGrowth(monthsBack = 12): Promise<UserGrowth[]> {
  const { data, error } = await supabase.rpc('get_user_growth', {
    months_back: monthsBack,
  })
  if (error) throw new Error(error.message)
  return (data ?? []) as UserGrowth[]
}

// ===========================================================
// BRANDS
// ===========================================================
export async function fetchBrands(): Promise<Brand[]> {
  const { data, error } = await supabase
    .from('brands')
    .select('*')
    .order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createBrand(input: BrandInsert): Promise<Brand> {
  const { data, error } = await supabase
    .from('brands')
    .insert({ ...input, slug: input.slug || slugify(input.name) })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateBrand(id: string, input: BrandUpdate): Promise<Brand> {
  const { data, error } = await supabase
    .from('brands')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteBrand(id: string): Promise<void> {
  const { error } = await supabase.from('brands').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ===========================================================
// CATEGORIES
// ===========================================================
export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createCategory(input: CategoryInsert): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert({ ...input, slug: input.slug || slugify(input.name) })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateCategory(id: string, input: CategoryUpdate): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ===========================================================
// PRODUCTS (admin)
// ===========================================================
export async function fetchAdminProducts(): Promise<AdminProduct[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function fetchLowStockProducts(threshold = 10): Promise<AdminProduct[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .lte('stock_quantity', threshold)
    .order('stock_quantity', { ascending: true })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createAdminProduct(input: AdminProductInsert): Promise<AdminProduct> {
  const { data, error } = await supabase.from('products').insert(input).select().single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateAdminProduct(
  id: string,
  input: AdminProductUpdate
): Promise<AdminProduct> {
  const { data, error } = await supabase
    .from('products')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteAdminProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ===========================================================
// CUSTOMERS
// ===========================================================
export async function fetchCustomers(): Promise<AdminProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function updateCustomerRole(
  userId: string,
  role: 'buyer' | 'agent' | 'admin'
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)
  if (error) throw new Error(error.message)
}

// ===========================================================
// ORDERS (admin)
// ===========================================================
export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function updateOrderStatus(
  orderId: string,
  status: AdminOrder['status']
): Promise<void> {
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId)
  if (error) throw new Error(error.message)
}

// ===========================================================
// ROLES & PERMISSIONS
// ===========================================================
export async function fetchRoles(): Promise<Role[]> {
  const { data, error } = await supabase.from('roles').select('*').order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function fetchPermissions(): Promise<Permission[]> {
  const { data, error } = await supabase
    .from('permissions')
    .select('*')
    .order('module')
    .order('action')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function fetchRolePermissions(roleId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('role_permissions')
    .select('permission_id')
    .eq('role_id', roleId)
  if (error) throw new Error(error.message)
  return (data ?? []).map((rp) => rp.permission_id)
}

export async function createRole(
  name: string,
  description: string,
  permissionIds: string[]
): Promise<Role> {
  const { data: role, error: roleError } = await supabase
    .from('roles')
    .insert({ name, description, is_system: false })
    .select()
    .single()
  if (roleError) throw new Error(roleError.message)

  if (permissionIds.length > 0) {
    const { error: permError } = await supabase.from('role_permissions').insert(
      permissionIds.map((pid) => ({ role_id: role.id, permission_id: pid }))
    )
    if (permError) throw new Error(permError.message)
  }

  return role
}

export async function updateRolePermissions(
  roleId: string,
  permissionIds: string[]
): Promise<void> {
  // Delete existing, then re-insert
  const { error: delError } = await supabase
    .from('role_permissions')
    .delete()
    .eq('role_id', roleId)
  if (delError) throw new Error(delError.message)

  if (permissionIds.length > 0) {
    const { error: insertError } = await supabase.from('role_permissions').insert(
      permissionIds.map((pid) => ({ role_id: roleId, permission_id: pid }))
    )
    if (insertError) throw new Error(insertError.message)
  }
}

export async function deleteRole(roleId: string): Promise<void> {
  const { error } = await supabase.from('roles').delete().eq('id', roleId)
  if (error) throw new Error(error.message)
}

export async function assignUserRole(userId: string, roleId: string): Promise<void> {
  const { error } = await supabase.from('user_roles').insert({ user_id: userId, role_id: roleId })
  if (error && !error.message.includes('duplicate')) throw new Error(error.message)
}

export async function removeUserRole(userId: string, roleId: string): Promise<void> {
  const { error } = await supabase
    .from('user_roles')
    .delete()
    .eq('user_id', userId)
    .eq('role_id', roleId)
  if (error) throw new Error(error.message)
}

// ===========================================================
// UTILS
// ===========================================================
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
