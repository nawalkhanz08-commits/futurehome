// @ts-nocheck
import { supabase } from '@/services/supabase'
import { STORAGE_BUCKETS } from '@/utils/constants'
import type { Profile } from '@/types/global.types'

const profileService = {
  async getProfile(userId: string): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw new Error(error.message)
    return data
  },

  async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() } as any)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return data
  },

  async uploadAvatar(userId: string, file: File): Promise<string> {
    const ext = file.name.split('.').pop()
    const path = `${userId}/avatar.${ext}`

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKETS.avatars)
      .upload(path, file, { cacheControl: '3600', upsert: true })

    if (uploadError) throw new Error(uploadError.message)

    const { data } = supabase.storage.from(STORAGE_BUCKETS.avatars).getPublicUrl(path)
    const url = `${data.publicUrl}?t=${Date.now()}` // Cache bust

    // Update profile avatar_url
    await profileService.updateProfile(userId, { avatar_url: url })
    return url
  },
}

export { profileService }

