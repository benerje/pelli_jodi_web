import { partnerClient } from './partnerClient'

// ----------------------------------------------------------------------------- shared types
export type SocialLink = { label: string; url: string }

export type PlanLimits = {
  max_profiles: number
  max_active_profiles: number
  monthly_profile_views: number
  monthly_contact_requests: number
}

export type PartnerPlan = {
  id: string
  code: string
  name: string
  description: string
  price_paise: number
  price_inr: number
  duration_days: number | null
  billing_period: string
  limits: PlanLimits
  features: string[]
  is_active: boolean
  sort_order: number
}

export type PartnerSubscription = {
  id: string
  status: string
  started_at: string | null
  expires_at: string | null
  days_remaining: number | null
  auto_renew: boolean
  plan: PartnerPlan
}

export type PartnerAccount = {
  id: string
  business_name: string
  owner_name: string
  email: string
  mobile: string
  business_type: string
  business_type_label: string
  business_location: string
  business_address: string
  business_description: string
  logo_url: string
  contact_email: string
  contact_phone: string
  whatsapp_number: string
  website: string
  social_links: SocialLink[]
  verification_status: string
  verified: boolean
  is_active: boolean
  created_at: string | null
  subscription?: PartnerSubscription
}

export type PartnerAuthResult = {
  access: string
  refresh: string
  token_type: string
  scope: string
  expires_in: number
  remember_me?: boolean
  session_id?: string
  partner: PartnerAccount
}

export type PartnerProfilePhoto = {
  id: string
  url: string
  thumbnail_url: string
  is_primary: boolean
  is_private: boolean
  moderation_status: string
}

export type Location = { country: string; state: string; city: string }
export type Religion = {
  religion: string
  community: string
  sub_community: string
  gothram: string
  raasi: string
  star: string
  manglik_status: string
}
export type Education = { highest_education: string; field_of_study: string; institution: string }
export type Career = {
  occupation: string
  employer: string
  employment_type: string
  annual_income_min: number | null
  annual_income_max: number | null
  currency: string
}
export type Family = {
  family_type: string
  family_status: string
  father_occupation: string
  mother_occupation: string
  brothers: number
  sisters: number
}
export type Lifestyle = { diet: string; smoking: string; drinking: string; exercise: string }
export type Preference = {
  min_age: number
  max_age: number
  min_height_cm: number | null
  max_height_cm: number | null
  min_income: number | null
  max_income: number | null
  religions: string[]
  communities: string[]
  mother_tongues: string[]
  educations: string[]
  occupations: string[]
  marital_statuses: string[]
  states: string[]
  cities: string[]
}

export type PartnerProfileWrite = {
  full_name?: string | null
  profile_for?: string | null
  gender?: string | null
  date_of_birth?: string | null
  height_cm?: number | null
  marital_status?: string | null
  mother_tongue?: string | null
  about?: string | null
  visibility?: string | null
  photos_private?: boolean | null
  show_income?: boolean | null
  location?: Partial<Location> | null
  religion?: Partial<Religion> | null
  education?: Partial<Education> | null
  occupation?: Partial<Career> | null
  family?: Partial<Family> | null
  lifestyle?: Partial<Lifestyle> | null
  preferences?: Partial<Preference> | null
  contact_number?: string | null
  whatsapp_number?: string | null
  hide_contact?: boolean | null
  family_location?: string | null
  horoscope_notes?: string | null
}

export type PartnerProfileDetail = {
  id: string
  status: 'draft' | 'active' | 'unpublished' | 'suspended' | string
  completion_percentage: number
  full_name: string
  profile_for: string
  gender: string
  date_of_birth: string | null
  age: number | null
  height_cm: number | null
  marital_status: string
  mother_tongue: string
  about: string
  visibility: string
  photos_private: boolean
  show_income: boolean
  owner_type: string
  partner_id: string | null
  is_locked: boolean
  contact_number: string
  whatsapp_number: string
  hide_contact: boolean
  family_location: string
  horoscope_notes: string
  location: Location | null
  religion: Religion | null
  education: Education | null
  occupation: Career | null
  family: Family | null
  lifestyle: Lifestyle | null
  preferences: Preference | null
  photos: PartnerProfilePhoto[]
  verification_status: string
  verified: boolean
  created_at: string
  updated_at: string
  business_id: string
  business_name: string
  logo_url: string
  is_publicly_visible: boolean
  profile_views: number
  interests_received: number
  pending_interests: number
  missing_for_publish: string[]
}

export type PartnerProfileCard = {
  id: string
  full_name: string
  age: number | null
  gender: string
  height_cm: number | null
  marital_status: string
  mother_tongue: string
  city: string
  state: string
  highest_education: string
  occupation: string
  primary_photo: PartnerProfilePhoto | null
  photo_count: number
  status: string
  visibility: string
  is_locked: boolean
  hide_contact: boolean
  is_publicly_visible: boolean
  is_discoverable: boolean
  completion_percentage: number
  verified: boolean
  verification_status: string
  profile_views: number
  interests_received: number
  pending_interests: number
  created_at: string | null
  updated_at: string | null
}

export type PageMeta = {
  page: number
  page_size: number
  total: number
  total_pages: number
}

export type UsageMeter = {
  used: number
  limit: number
  unlimited: boolean
  remaining: number | null
  percent: number | null
  reached: boolean
}

export type PartnerUsageMeters = {
  profiles: UsageMeter
  active_profiles: UsageMeter
  monthly_profile_views: UsageMeter
  monthly_contact_requests: UsageMeter
}

export type PartnerUsageSummary = {
  total_profiles: number
  active_profiles: number
  locked_profiles: number
  draft_profiles: number
  profile_views: number
  monthly_profile_views: number
  interests_received: number
  pending_interests: number
  monthly_contact_requests: number
}

export type PartnerActivityItem = {
  id: string
  action: string
  description: string
  entity_type: string
  entity_id: string
  created_at: string | null
}

export type PartnerDashboard = {
  business: {
    id: string
    business_name: string
    owner_name: string
    logo_url: string
    verification_status: string
    verified: boolean
  }
  stats: {
    total_profiles: number
    active_profiles: number
    locked_profiles: number
    draft_profiles: number
    profile_views: number
    monthly_profile_views: number
    interests_received: number
    pending_interests: number
    contact_requests: number
  }
  charts: {
    daily: { date: string; views: number; interests: number }[]
    profile_status: { label: string; value: number }[]
  }
  top_profiles: PartnerProfileCard[]
  recent_activity: PartnerActivityItem[]
  subscription: PartnerSubscription
  usage: PartnerUsageMeters
  usage_summary: PartnerUsageSummary
}

export type PartnerPlansPayload = {
  plans: PartnerPlan[]
  current: PartnerSubscription
  usage: PartnerUsageMeters
  usage_summary: PartnerUsageSummary
}

export type PartnerSender = {
  id?: string
  full_name?: string
  age?: number | null
  gender?: string
  height_cm?: number | null
  marital_status?: string
  mother_tongue?: string
  city?: string
  state?: string
  religion?: string
  community?: string
  highest_education?: string
  occupation?: string
  primary_photo?: PartnerProfilePhoto | null
  verified?: boolean
  is_partner_profile?: boolean
}

export type PartnerInterestItem = {
  id: string
  status: string
  message: string
  created_at: string | null
  responded_at: string | null
  profile_id: string
  profile: { id: string; full_name: string; primary_photo: PartnerProfilePhoto | null }
  sender_profile_id: string | null
  sender: PartnerSender | null
}

// ----------------------------------------------------------------------------- auth
export async function registerPartner(payload: {
  business_name: string
  owner_name: string
  email: string
  mobile: string
  password: string
  confirm_password: string
  business_location: string
  business_type: string
  terms_accepted: boolean
}): Promise<PartnerAuthResult> {
  const res = await partnerClient.post('/partner/auth/register/', payload)
  return res.data.data
}

export async function loginPartner(
  identifier: string,
  password: string,
  rememberMe: boolean
): Promise<PartnerAuthResult> {
  const res = await partnerClient.post('/partner/auth/login/', {
    identifier,
    password,
    remember_me: rememberMe,
  })
  return res.data.data
}

export async function logoutPartner(refresh: string): Promise<void> {
  await partnerClient.post('/partner/auth/logout/', { refresh })
}

export async function logoutPartnerAll(): Promise<void> {
  await partnerClient.post('/partner/auth/logout-all/')
}

export async function fetchPartnerMe(): Promise<PartnerAccount> {
  const res = await partnerClient.get('/partner/auth/me/')
  return res.data.data
}

export async function forgotPartnerPassword(identifier: string): Promise<{ message: string; expires_in: number; resend_in: number }> {
  const res = await partnerClient.post('/partner/auth/forgot-password/', { identifier })
  return res.data.data
}

export async function resetPartnerPassword(payload: {
  identifier: string
  code: string
  new_password: string
  confirm_password: string
}): Promise<void> {
  await partnerClient.post('/partner/auth/reset-password/', payload)
}

export async function changePartnerPassword(payload: {
  current_password: string
  new_password: string
  confirm_password: string
}): Promise<void> {
  await partnerClient.post('/partner/auth/change-password/', payload)
}

// ----------------------------------------------------------------------------- dashboard + plans
export async function getPartnerDashboard(): Promise<PartnerDashboard> {
  const res = await partnerClient.get('/partner/dashboard/')
  return res.data.data
}

export async function getPartnerActivity(): Promise<PartnerActivityItem[]> {
  const res = await partnerClient.get('/partner/activity/')
  return res.data.data
}

export async function getPartnerPlans(): Promise<PartnerPlansPayload> {
  const res = await partnerClient.get('/partner/plans/')
  return res.data.data
}

export async function changePartnerPlan(planCode: string): Promise<PartnerPlansPayload> {
  const res = await partnerClient.post('/partner/subscription/change/', { plan_code: planCode })
  return res.data.data
}

// ----------------------------------------------------------------------------- profiles
export async function listPartnerProfiles(params: Record<string, unknown> = {}): Promise<{ data: PartnerProfileCard[]; meta: PageMeta }> {
  const res = await partnerClient.get('/partner/profiles/', { params })
  return { data: res.data.data, meta: res.data.meta }
}

export async function getPartnerProfile(id: string): Promise<PartnerProfileDetail> {
  const res = await partnerClient.get(`/partner/profiles/${id}/`)
  return res.data.data
}

export async function createPartnerProfile(payload: PartnerProfileWrite): Promise<PartnerProfileDetail> {
  const res = await partnerClient.post('/partner/profiles/', payload)
  return res.data.data
}

export async function updatePartnerProfile(id: string, payload: PartnerProfileWrite): Promise<PartnerProfileDetail> {
  const res = await partnerClient.patch(`/partner/profiles/${id}/`, payload)
  return res.data.data
}

export type BiodataImportResult = {
  extracted_text: string
  fields: Record<string, unknown>
  message?: string
}

export async function importPartnerBiodata(input: { image?: File | null; text?: string }): Promise<BiodataImportResult> {
  const form = new FormData()
  if (input.text?.trim()) form.append('text', input.text.trim())
  if (input.image) form.append('image', input.image)
  const res = await partnerClient.post('/partner/profiles/import-biodata/', form, {
    headers: { 'Content-Type': undefined },
  })
  return res.data.data
}

export async function deletePartnerProfile(id: string): Promise<void> {
  await partnerClient.delete(`/partner/profiles/${id}/`)
}

export async function publishPartnerProfile(id: string): Promise<PartnerProfileDetail> {
  const res = await partnerClient.post(`/partner/profiles/${id}/publish/`)
  return res.data.data
}

export async function unpublishPartnerProfile(id: string): Promise<PartnerProfileDetail> {
  const res = await partnerClient.post(`/partner/profiles/${id}/unpublish/`)
  return res.data.data
}

export async function lockPartnerProfile(id: string): Promise<PartnerProfileDetail> {
  const res = await partnerClient.post(`/partner/profiles/${id}/lock/`)
  return res.data.data
}

export async function unlockPartnerProfile(id: string): Promise<PartnerProfileDetail> {
  const res = await partnerClient.post(`/partner/profiles/${id}/unlock/`)
  return res.data.data
}

export async function uploadPartnerProfilePhoto(profileId: string, file: File): Promise<PartnerProfilePhoto> {
  const form = new FormData()
  form.append('photo', file)
  const res = await partnerClient.post(`/partner/profiles/${profileId}/photos/`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

export async function updatePartnerProfilePhoto(
  profileId: string,
  photoId: string,
  updates: { is_primary?: boolean; is_private?: boolean }
): Promise<PartnerProfilePhoto> {
  const res = await partnerClient.patch(`/partner/profiles/${profileId}/photos/${photoId}/`, updates)
  return res.data.data
}

export async function deletePartnerProfilePhoto(profileId: string, photoId: string): Promise<void> {
  await partnerClient.delete(`/partner/profiles/${profileId}/photos/${photoId}/`)
}

// ----------------------------------------------------------------------------- enquiries
export async function listPartnerInterests(params: Record<string, unknown> = {}): Promise<{ data: PartnerInterestItem[]; meta: PageMeta }> {
  const res = await partnerClient.get('/partner/interests/', { params })
  return { data: res.data.data, meta: res.data.meta }
}

export async function respondPartnerInterest(interestId: string, action: 'accept' | 'decline'): Promise<{ id: string; status: string }> {
  const res = await partnerClient.patch(`/partner/interests/${interestId}/`, { action })
  return res.data.data
}

// ----------------------------------------------------------------------------- business + settings
export async function getPartnerBusiness(): Promise<PartnerAccount> {
  const res = await partnerClient.get('/partner/business/')
  return res.data.data
}

export async function updatePartnerBusiness(payload: Partial<PartnerAccount>): Promise<PartnerAccount> {
  const res = await partnerClient.patch('/partner/business/', payload)
  return res.data.data
}

export async function uploadPartnerLogo(file: File): Promise<PartnerAccount> {
  const form = new FormData()
  form.append('logo', file)
  const res = await partnerClient.post('/partner/business/logo/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

export async function removePartnerLogo(): Promise<PartnerAccount> {
  const res = await partnerClient.delete('/partner/business/logo/')
  return res.data.data
}

export async function getPartnerSettings(): Promise<PartnerAccount> {
  const res = await partnerClient.get('/partner/settings/')
  return res.data.data
}

export async function updatePartnerSettings(payload: { owner_name?: string; email?: string; mobile?: string }): Promise<PartnerAccount> {
  const res = await partnerClient.patch('/partner/settings/', payload)
  return res.data.data
}

export const BUSINESS_TYPES = [
  { value: 'marriage_bureau', label: 'Marriage Bureau' },
  { value: 'matrimony_broker', label: 'Matrimony Broker' },
  { value: 'matchmaking_agency', label: 'Matchmaking Agency' },
  { value: 'independent_matchmaker', label: 'Independent Matchmaker' },
] as const
