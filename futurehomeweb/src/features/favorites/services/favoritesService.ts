import { supabase } from '@/services/supabase'
import type { Favorite } from '@/types/global.types'

const favoritesService = {
  /** Get all favorited properties for a user (returns property IDs) */
  async getUserFavorites(userId: string): Promise<Favorite[]> {
    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return data ?? []
  },

  /** Check if a property is favorited by user */
  async isFavorited(userId: string, propertyId: string): Promise<boolean> {
    const { count, error } = await supabase
      .from('favorites')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('property_id', propertyId)

    if (error) throw new Error(error.message)
    return (count ?? 0) > 0
  },

  /** Add a favorite */
  async addFavorite(userId: string, propertyId: string): Promise<void> {
    const { error } = await supabase.from('favorites').insert({
      user_id: userId,
      property_id: propertyId,
    } as any)
    if (error && error.code !== '23505') throw new Error(error.message) // Ignore duplicate
  },

  /** Remove a favorite */
  async removeFavorite(userId: string, propertyId: string): Promise<void> {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('property_id', propertyId)

    if (error) throw new Error(error.message)
  },
}

export { favoritesService }
