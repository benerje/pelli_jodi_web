import { apiClient } from './client'

export type InterestItem = {
  id: string
  status: string
  message?: string
  created_at: string
  profile?: any
  sender?: any
  receiver?: any
}

export async function sendInterest(profileId: string, message = ''): Promise<any> {
  const res = await apiClient.post('/interests/', { profile_id: profileId, message })
  return res.data.data
}

export async function getReceivedInterests(status?: string, page = 1, pageSize = 20): Promise<{ data: InterestItem[]; meta: any }> {
  const res = await apiClient.get('/interests/received/', { params: { status, page, page_size: pageSize } })
  return { data: res.data.data, meta: res.data.meta }
}

export async function getSentInterests(status?: string, page = 1, pageSize = 20): Promise<{ data: InterestItem[]; meta: any }> {
  const res = await apiClient.get('/interests/sent/', { params: { status, page, page_size: pageSize } })
  return { data: res.data.data, meta: res.data.meta }
}

export async function respondInterest(interestId: string, action: 'accept' | 'decline' | 'withdraw'): Promise<any> {
  const res = await apiClient.patch(`/interests/${interestId}/`, { action })
  return res.data.data
}

export async function withdrawInterestByProfile(profileId: string): Promise<any> {
  const res = await apiClient.post('/interests/withdraw/', { profile_id: profileId })
  return res.data.data
}
