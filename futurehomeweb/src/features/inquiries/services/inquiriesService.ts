// @ts-nocheck
import { supabase } from '@/services/supabase'
import type { Inquiry, InquiryWithDetails } from '@/types/global.types'

const inquiriesService = {
  /** Get all inquiries for a buyer */
  async getBuyerInquiries(buyerId: string): Promise<InquiryWithDetails[]> {
    const { data, error } = await supabase
      .from('inquiries')
      .select(`
        *,
        buyer:profiles!buyer_id (id, full_name, avatar_url, email),
        property:properties!property_id (id, title, cover_image_url, address, city)
      `)
      .eq('buyer_id', buyerId)
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data as unknown as InquiryWithDetails[]) ?? []
  },

  /** Get all inquiries for an agent (leads inbox) */
  async getAgentInquiries(agentId: string): Promise<InquiryWithDetails[]> {
    const { data, error } = await supabase
      .from('inquiries')
      .select(`
        *,
        buyer:profiles!buyer_id (id, full_name, avatar_url, email),
        property:properties!property_id (id, title, cover_image_url, address, city)
      `)
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data as unknown as InquiryWithDetails[]) ?? []
  },

  /** Submit a new inquiry */
  async createInquiry(data: {
    propertyId: string
    agentId: string
    buyerId: string
    message: string
  }): Promise<Inquiry> {
    const { data: created, error } = await supabase
      .from('inquiries')
      .insert({
        property_id: data.propertyId,
        agent_id: data.agentId,
        buyer_id: data.buyerId,
        message: data.message,
        status: 'new',
      } as any)
      .select()
      .single()

    if (error) throw new Error(error.message)

    // Create notification for agent
    await supabase.from('notifications').insert({
      user_id: data.agentId,
      title: 'New Inquiry',
      message: 'You have a new inquiry on one of your listings.',
      type: 'inquiry',
      data: { inquiry_id: created.id, property_id: data.propertyId },
    } as any)

    return created
  },

  /** Mark inquiry as read */
  async markAsRead(inquiryId: string): Promise<void> {
    const { error } = await supabase
      .from('inquiries')
      .update({ status: 'read', updated_at: new Date().toISOString() } as any)
      .eq('id', inquiryId)

    if (error) throw new Error(error.message)
  },

  /** Update inquiry status */
  async updateStatus(inquiryId: string, status: Inquiry['status']): Promise<void> {
    const { error } = await supabase
      .from('inquiries')
      .update({ status, updated_at: new Date().toISOString() } as any)
      .eq('id', inquiryId)

    if (error) throw new Error(error.message)
  },
}

export { inquiriesService }

