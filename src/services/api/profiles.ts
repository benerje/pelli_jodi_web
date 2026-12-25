import { apiClient } from './client'

export type Location = { country?: string; state?: string; city?: string }
export type Religion = { religion?: string; community?: string; sub_community?: string; gothram?: string; star?: string; manglik_status?: string }
export type Education = { highest_education?: string; field_of_study?: string; institution?: string }
export type Career = { occupation?: string; employer?: string; employment_type?: string; annual_income_min?: number | null; annual_income_max?: number | null; currency?: string }
export type Family = { family_type?: string; family_status?: string; father_occupation?: string; mother_occupation?: string; brothers?: number; sisters?: number }
export type Lifestyle = { diet?: string; smoking?: string; drinking?: string; exercise?: string }
export type Preference = {
  min_age?: number; max_age?: number; min_height_cm?: number | null; max_height_cm?: number | null
  min_income?: number | null; max_income?: number | null
  religions?: string[]; communities?: string[]; mother_tongues?: string[]; educations?: string[]
  occupations?: string[]; marital_statuses?: string[]; states?: string[]; cities?: string[]
}

export type ProfileWrite = {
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
  location?: Location | null
  religion?: Religion | null
  education?: Education | null
  occupation?: Career | null
  family?: Family | null
  lifestyle?: Lifestyle | null
  preferences?: Preference | null
}

export type ProfileOut = {
  id: string
  status: string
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
  location: Location | null
  religion: Religion | null
  education: Education | null
  occupation: Career | null
  family: Family | null
  lifestyle: Lifestyle | null
  preferences: Preference | null
  verification_status: string
  verified: boolean
  photos: { id: string; url: string; thumbnail_url: string; is_primary: boolean; is_private: boolean; moderation_status: string }[]
  created_at: string
  updated_at: string
}

export async function createProfile(payload: ProfileWrite): Promise<ProfileOut> {
  const res = await apiClient.post('/profiles/', payload)
  return res.data.data
}

export async function getMyProfile(): Promise<ProfileOut> {
  const res = await apiClient.get('/profiles/me/')
  return res.data.data
}

export async function updateProfile(payload: ProfileWrite): Promise<ProfileOut> {
  const res = await apiClient.patch('/profiles/me/', payload)
  return res.data.data
}

export async function getOnboardingStatus() {
  const res = await apiClient.get('/profiles/me/onboarding-status/')
  return res.data.data
}

export async function uploadPhoto(file: File, isPrivate = false): Promise<any> {
  const form = new FormData()
  form.append('photo', file)
  form.append('is_private', String(isPrivate))
  const res = await apiClient.post('/profiles/me/photos/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

export async function deletePhoto(photoId: string): Promise<void> {
  await apiClient.delete(`/profiles/me/photos/${photoId}/`)
}
