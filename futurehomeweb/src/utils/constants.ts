/** Application-wide constants */

export const APP_NAME = 'FutureHomes'
export const APP_DESCRIPTION = 'The modern platform for buying, selling, and managing real estate'
export const APP_URL = import.meta.env.VITE_APP_URL || 'https://futurehomes.io'

/** Query keys — centralized to avoid typos */
export const QUERY_KEYS = {
  profile: (userId: string) => ['profile', userId] as const,
  properties: (filters?: Record<string, unknown>) => ['properties', filters] as const,
  property: (id: string) => ['property', id] as const,
  favorites: (userId: string) => ['favorites', userId] as const,
  isFavorited: (userId: string, propertyId: string) => ['favorites', userId, propertyId] as const,
  inquiries: (userId: string) => ['inquiries', userId] as const,
  inquiry: (id: string) => ['inquiry', id] as const,
  dashboardStats: (userId: string) => ['dashboard-stats', userId] as const,
  notifications: (userId: string) => ['notifications', userId] as const,
} as const

/** Supabase Storage bucket names */
export const STORAGE_BUCKETS = {
  properties: 'property-images',
  avatars: 'avatars',
} as const

/** Property types */
export const PROPERTY_TYPES = [
  'House',
  'Apartment',
  'Condo',
  'Townhouse',
  'Villa',
  'Studio',
  'Penthouse',
  'Land',
  'Commercial',
] as const

/** Listing statuses */
export const LISTING_STATUSES = [
  'active',
  'pending',
  'sold',
  'withdrawn',
] as const

/** User roles */
export const USER_ROLES = ['buyer', 'agent', 'admin'] as const

/** Pagination defaults */
export const PAGINATION = {
  defaultPageSize: 12,
  maxPageSize: 48,
} as const

/** Price range options for filter */
export const PRICE_RANGES = [
  { label: 'Under $500K', min: 0, max: 500_000 },
  { label: '$500K - $1M', min: 500_000, max: 1_000_000 },
  { label: '$1M - $2M', min: 1_000_000, max: 2_000_000 },
  { label: '$2M - $5M', min: 2_000_000, max: 5_000_000 },
  { label: '$5M+', min: 5_000_000, max: undefined },
] as const

/** Bedroom options */
export const BEDROOM_OPTIONS = ['1+', '2+', '3+', '4+', '5+'] as const

/** Sort options for property listings */
export const SORT_OPTIONS = [
  { label: 'Newest First', value: 'created_at:desc' },
  { label: 'Oldest First', value: 'created_at:asc' },
  { label: 'Price: High to Low', value: 'price:desc' },
  { label: 'Price: Low to High', value: 'price:asc' },
  { label: 'Most Popular', value: 'views:desc' },
] as const
