import { apiClient } from './client'

export async function getShortlists(page = 1, pageSize = 20): Promise<{ data: any[]; meta: any }> {
  const res = await apiClient.get('/shortlists/', { params: { page, page_size: pageSize } })
  return { data: res.data.data, meta: res.data.meta }
}

export async function toggleShortlist(profileId: string): Promise<any> {
  const res = await apiClient.post('/shortlists/toggle/', { profile_id: profileId })
  return res.data.data
}
