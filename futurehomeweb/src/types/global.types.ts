import type { Database } from './database.types'

/** Convenience row type aliases */
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Property = Database['public']['Tables']['properties']['Row']
export type PropertyImage = Database['public']['Tables']['property_images']['Row']
export type Favorite = Database['public']['Tables']['favorites']['Row']
export type Inquiry = Database['public']['Tables']['inquiries']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']

/** Property with agent profile joined */
export type PropertyWithAgent = Property & {
  profiles: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'phone' | 'email'>
  property_images: PropertyImage[]
}

export type InquiryWithDetails = Inquiry & {
  buyer: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'email'>
  agent?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'email'>
  property: Pick<Property, 'id' | 'title' | 'cover_image_url' | 'address' | 'city'>
}

/** API response wrapper */
export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

/** Paginated response */
export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  hasMore: boolean
}

export interface PropertyFilters {
  [key: string]: string | number | undefined
  search?: string
  propertyType?: string
  minPrice?: number
  maxPrice?: number
  minBedrooms?: number
  minBathrooms?: number
  city?: string
  status?: string
  sortBy?: string
}

/** Dashboard statistics */
export interface DashboardStats {
  totalListings: number
  activeListings: number
  totalViews: number
  totalInquiries: number
  newInquiries: number
  totalFavorites: number
  recentActivity: ActivityItem[]
}

/** Activity feed item */
export interface ActivityItem {
  id: string
  type: 'inquiry' | 'favorite' | 'view' | 'listing'
  message: string
  timestamp: string
  propertyId?: string
  propertyTitle?: string
}
