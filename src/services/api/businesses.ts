import { apiClient } from './client'
import type { PartnerProfilePhoto, PageMeta, SocialLink } from './partner'

export type BusinessSummary = {
  id: string
  business_name: string
  business_type: string
  business_type_label: string
  business_description: string
  business_location: string
  logo_url: string
  verification_status: string
  verified: boolean
  total_active_profiles: number
  created_at: string | null
}

export type BusinessDetail = BusinessSummary & {
  business_address: string
  contact_email: string
  contact_phone: string
  whatsapp_number: string
  website: string
  social_links: SocialLink[]
}

export type BusinessProfile = {
  id: string
  full_name: string
  age: number | null
  gender: string
  height_cm: number | null
  marital_status: string
  mother_tongue: string
  about: string
  city: string
  state: string
  religion: string
  community: string
  raasi: string
  star: string
  highest_education: string
  field_of_study: string
  occupation: string
  primary_photo: PartnerProfilePhoto | null
  verified: boolean
  contact_hidden: boolean
  contact: { contact_number: string; whatsapp_number: string } | null
  business: { id: string; business_name: string; logo_url: string; verified: boolean }
  created_at: string | null
}

export async function listBusinesses(params: { limit?: number; query?: string } = {}): Promise<BusinessSummary[]> {
  const res = await apiClient.get('/businesses/', { params })
  return res.data.data
}

export async function getBusiness(id: string): Promise<BusinessDetail> {
  const res = await apiClient.get(`/businesses/${id}/`)
  return res.data.data
}

export async function getBusinessProfiles(
  id: string,
  params: Record<string, unknown> = {}
): Promise<{ data: BusinessProfile[]; meta: PageMeta & { business_id?: string } }> {
  const res = await apiClient.get(`/businesses/${id}/profiles/`, { params })
  return { data: res.data.data, meta: res.data.meta }
}
