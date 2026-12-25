import { apiClient } from './client'

export type ProfileCard = {
  id: string
  full_name: string
  age: number | null
  height_cm: number | null
  location: { city?: string; state?: string; country?: string } | null
  occupation: { occupation?: string } | null
  education: { highest_education?: string } | null
  religion: { religion?: string; community?: string } | null
  mother_tongue: string
  marital_status: string
  photos: { url: string; thumbnail_url: string; is_primary: boolean }[]
  interest_status?: string
  shortlisted?: boolean
  match_score?: number
}

export async function discoverProfiles(params: Record<string, any> = {}): Promise<{ data: ProfileCard[]; meta: any }> {
  const res = await apiClient.get('/discovery/', { params })
  return { data: res.data.data, meta: res.data.meta }
}

export async function recommendedProfiles(): Promise<{ data: ProfileCard[]; meta: any }> {
  const res = await apiClient.get('/discovery/recommended/')
  return { data: res.data.data, meta: res.data.meta }
}

export async function recentlyJoined(): Promise<{ data: ProfileCard[]; meta: any }> {
  const res = await apiClient.get('/discovery/recently-joined/')
  return { data: res.data.data, meta: res.data.meta }
}

export async function recentlyViewed(): Promise<{ data: ProfileCard[]; meta: any }> {
  const res = await apiClient.get('/discovery/recently-viewed/')
  return { data: res.data.data, meta: res.data.meta }
}
