import { apiClient } from './client'

export type ChatMessage = {
  id: string
  conversation_id: string
  sender_id: string
  body: string
  kind?: string
  is_read?: boolean
  created_at: string
}

export type Conversation = {
  id: string
  profile?: {
    id?: string
    full_name?: string
    age?: number | null
    city?: string | null
    occupation?: string | null
    primary_photo?: { url?: string; thumbnail_url?: string } | null
    photos?: Array<{ url?: string; thumbnail_url?: string; is_primary?: boolean }>
  } | null
  is_active: boolean
  unread_count: number
  last_message?: { body: string; sender_id: string; created_at: string } | null
}

export async function getConversations(): Promise<{ data: Conversation[]; meta: any }> {
  const res = await apiClient.get('/conversations/', { params: { page_size: 50 } })
  return { data: res.data.data ?? [], meta: res.data.meta }
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  const res = await apiClient.get(`/conversations/${conversationId}/messages/`, { params: { page_size: 50 } })
  return res.data.data ?? []
}

export async function sendMessage(conversationId: string, body: string): Promise<ChatMessage> {
  const res = await apiClient.post(`/conversations/${conversationId}/messages/`, { body })
  return res.data.data
}

export async function markConversationRead(conversationId: string): Promise<any> {
  const res = await apiClient.patch(`/conversations/${conversationId}/read/`)
  return res.data.data
}
