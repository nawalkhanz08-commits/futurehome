// @ts-nocheck
import { supabase } from '@/services/supabase'
import { STORAGE_BUCKETS } from '@/utils/constants'
import type { Property, PropertyFilters, PaginatedResponse, PropertyWithAgent } from '@/types/global.types'

const propertiesService = {
  /** Fetch paginated properties with filters */
  async getProperties(
    filters: PropertyFilters = {},
    page = 1,
    pageSize = 12
  ): Promise<PaginatedResponse<PropertyWithAgent>> {
    let query = supabase
      .from('properties')
      .select(
        `
        *,
        profiles!agent_id (id, full_name, avatar_url, phone, email),
        property_images (*)
        `,
        { count: 'exact' }
      )
      .eq('status', filters.status || 'active')

    if (filters.search) {
      query = query.ilike('title', `%${filters.search}%`)
    }
    if (filters.propertyType) {
      query = query.eq('property_type', filters.propertyType)
    }
    if (filters.minPrice !== undefined) {
      query = query.gte('price', filters.minPrice)
    }
    if (filters.maxPrice !== undefined) {
      query = query.lte('price', filters.maxPrice)
    }
    if (filters.minBedrooms !== undefined) {
      query = query.gte('bedrooms', filters.minBedrooms)
    }
    if (filters.city) {
      query = query.ilike('city', `%${filters.city}%`)
    }

    // Sorting
    if (filters.sortBy) {
      const [col, dir] = filters.sortBy.split(':')
      query = query.order(col, { ascending: dir === 'asc' })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    // Pagination
    const from = (page - 1) * pageSize
    query = query.range(from, from + pageSize - 1)

    const { data, error, count } = await query

    if (error) throw new Error(error.message)

    return {
      data: (data as unknown as PropertyWithAgent[]) ?? [],
      count: count ?? 0,
      page,
      pageSize,
      hasMore: (count ?? 0) > from + pageSize,
    }
  },

  /** Fetch a single property by ID */
  async getProperty(id: string): Promise<PropertyWithAgent> {
    const { data, error } = await supabase
      .from('properties')
      .select(
        `
        *,
        profiles!agent_id (id, full_name, avatar_url, phone, email),
        property_images (*)
        `
      )
      .eq('id', id)
      .single()

    if (error) throw new Error(error.message)

    // Increment view count (fire and forget)
    supabase.rpc('increment_property_views', { property_id: id } as any).then(() => {})

    return data as unknown as PropertyWithAgent
  },

  /** Get agent's own listings */
  async getAgentProperties(agentId: string): Promise<PropertyWithAgent[]> {
    const { data, error } = await supabase
      .from('properties')
      .select(`*, profiles!agent_id (id, full_name, avatar_url, phone, email), property_images (*)`)
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data as unknown as PropertyWithAgent[]) ?? []
  },

  /** Create a new property listing */
  async createProperty(
    data: Omit<Property, 'id' | 'created_at' | 'updated_at' | 'views_count'>
  ): Promise<Property> {
    const { data: created, error } = await supabase
      .from('properties')
      .insert(data as any)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return created
  },

  /** Update a property */
  async updateProperty(id: string, updates: Partial<Property>): Promise<Property> {
    const { data, error } = await supabase
      .from('properties')
      .update({ ...updates, updated_at: new Date().toISOString() } as any)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return data
  },

  /** Delete a property */
  async deleteProperty(id: string): Promise<void> {
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) throw new Error(error.message)
  },

  /** Upload property image to Supabase Storage */
  async uploadPropertyImage(propertyId: string, file: File): Promise<string> {
    const ext = file.name.split('.').pop()
    const path = `${propertyId}/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKETS.properties)
      .upload(path, file, { cacheControl: '3600', upsert: false })

    if (uploadError) throw new Error(uploadError.message)

    const { data } = supabase.storage.from(STORAGE_BUCKETS.properties).getPublicUrl(path)

    // Save image record
    await supabase.from('property_images').insert({
      property_id: propertyId,
      url: data.publicUrl,
      storage_path: path,
    } as any)

    return data.publicUrl
  },

  /** Delete a property image */
  async deletePropertyImage(imageId: string, storagePath: string): Promise<void> {
    await supabase.storage.from(STORAGE_BUCKETS.properties).remove([storagePath])
    const { error } = await supabase.from('property_images').delete().eq('id', imageId)
    if (error) throw new Error(error.message)
  },
}

export { propertiesService }

