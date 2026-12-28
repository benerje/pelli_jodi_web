import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Heart,
  ImagePlus,
  Images,
  Info,
  Loader2,
  Lock,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, inputClass, selectClass, textareaClass } from '@/components/ui/form'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { StatusPill } from '@/components/partner/BusinessIdentity'
import { PhotoManager } from '@/components/partner/PhotoManager'
import { heightOptions } from '@/lib/height'
import {
  MANGLIK_LABELS,
  MARITAL_STATUS_LABELS,
  PROFILE_FOR_LABELS,
  ProfilePreview,
  type PreviewProfileModel,
} from '@/components/partner/ProfilePreview'
import {
  createPartnerProfile,
  getPartnerProfile,
  importPartnerBiodata,
  publishPartnerProfile,
  updatePartnerProfile,
  updatePartnerProfilePhoto,
  uploadPartnerProfilePhoto,
  type PartnerProfileDetail,
  type PartnerProfilePhoto,
  type PartnerProfileWrite,
} from '@/services/api/partner'
import { usePartnerStore } from '@/store/partnerStore'
import { apiDateToInput, calculateAge, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'

// ----------------------------------------------------------------------------- constants & types
const MAX_PHOTOS = 10
const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const STEPS: { label: string; short: string; description: string; icon: LucideIcon }[] = [
  { label: 'Basic Info', short: 'Basic', description: 'Core details used to match and display the profile', icon: User },
  { label: 'Education & Career', short: 'Career', description: 'Qualification, work and income details', icon: GraduationCap },
  { label: 'Family Details', short: 'Family', description: 'Family background and roots', icon: Users },
  { label: 'Community & Horoscope', short: 'Community', description: 'Religion, community, language and horoscope details', icon: Sparkles },
  { label: 'Partner Preferences', short: 'Preferences', description: 'What this candidate is looking for in a life partner', icon: Heart },
  { label: 'Photos & Contact', short: 'Photos', description: 'Profile photos, contact numbers and visibility settings', icon: Images },
]

const PROFILE_FOR_OPTIONS = ['self', 'son', 'daughter', 'sibling', 'relative'] as const

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
]

const MARITAL_OPTIONS = Object.entries(MARITAL_STATUS_LABELS).map(([value, label]) => ({ value, label }))
const MANGLIK_OPTIONS = Object.entries(MANGLIK_LABELS).map(([value, label]) => ({ value, label }))

const EMPLOYMENT_OPTIONS = [
  { value: '', label: 'Select employment type' },
  { value: 'private_sector', label: 'Private sector' },
  { value: 'government', label: 'Government / Public sector' },
  { value: 'business', label: 'Business owner' },
  { value: 'self_employed', label: 'Self employed / Freelancer' },
  { value: 'professional', label: 'Doctor / Lawyer / CA / Architect' },
  { value: 'not_working', label: 'Not working' },
  { value: 'other', label: 'Other' },
]

const FAMILY_TYPE_OPTIONS = [
  { value: '', label: 'Select family type' },
  { value: 'nuclear', label: 'Nuclear family' },
  { value: 'joint', label: 'Joint family' },
  { value: 'other', label: 'Other' },
]

const FAMILY_STATUS_OPTIONS = [
  { value: '', label: 'Select family status' },
  { value: 'lower_middle_class', label: 'Lower middle class' },
  { value: 'middle_class', label: 'Middle class' },
  { value: 'upper_middle_class', label: 'Upper middle class' },
  { value: 'affluent', label: 'Rich / Affluent' },
  { value: 'other', label: 'Other' },
]

const RELIGION_SUGGESTIONS = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Parsi', 'Jewish', 'Spiritual', 'Other']
const LANGUAGE_SUGGESTIONS = [
  'Telugu', 'Hindi', 'English', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Gujarati', 'Bengali', 'Odia', 'Punjabi', 'Urdu', 'Other',
]
const COMMUNITY_SUGGESTIONS = [
  'Kamma', 'Reddy', 'Kapu', 'Brahmin', 'Vysya', 'Arya Vysya', 'Velama', 'Raju', 'Padmasali', 'Goud',
  'Yadav', 'Balija', 'Naidu', 'Banjara', 'Mala', 'Madiga', 'Telaga', 'Ontari', 'Kshatriya',
  'Nair', 'Ezhava', 'Vokkaliga', 'Lingayat', 'Mudaliar', 'Pillai', 'Chettiar', 'Gounder', 'Vanniyar', 'Nadar', 'Thevar',
  'Maratha', 'Patel', 'Agarwal', 'Bania', 'Kayastha', 'Rajput', 'Jat', 'Khatri', 'Arora',
  'Sunni', 'Shia', 'Syrian Christian', 'Roman Catholic', 'Protestant', 'Other',
]
const RAASI_SUGGESTIONS = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena']
const STAR_SUGGESTIONS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati']
const EDUCATION_SUGGESTIONS = [
  'High School / SSC', 'Intermediate / 12th', 'Diploma',
  'B.Tech', 'B.E', 'B.Sc', 'B.Com', 'B.A', 'BBA', 'BCA', 'B.Arch', 'B.Pharm',
  'MBBS', 'BDS', 'BAMS', 'BHMS', 'LLB',
  'M.Tech', 'M.E', 'M.Sc', 'M.Com', 'M.A', 'MBA', 'MCA', 'M.Arch', 'M.Pharm',
  'MD', 'MS', 'MDS', 'LLM',
  'CA', 'CS', 'ICWA / CMA', 'Ph.D', 'Other',
]

function withCurrentOption(options: readonly string[], current?: string | null): string[] {
  const trimmed = (current ?? '').trim()
  if (!trimmed) return [...options]
  if (options.some((opt) => opt.toLowerCase() === trimmed.toLowerCase())) return [...options]
  return [trimmed, ...options]
}

export type ProfileFormValues = {
  full_name: string
  profile_for: string
  gender: string
  date_of_birth: string
  height_cm: string
  marital_status: string
  mother_tongue: string
  about: string
  contact_number: string
  whatsapp_number: string
  hide_contact: boolean
  visibility: string
  photos_private: boolean
  show_income: boolean
  family_location: string
  horoscope_notes: string
  loc_country: string
  loc_state: string
  loc_city: string
  rel_religion: string
  rel_community: string
  rel_sub_community: string
  rel_gothram: string
  rel_raasi: string
  rel_star: string
  rel_manglik_status: string
  edu_highest_education: string
  edu_field_of_study: string
  edu_institution: string
  occ_occupation: string
  occ_employer: string
  occ_employment_type: string
  occ_income_min: string
  occ_income_max: string
  fam_family_type: string
  fam_family_status: string
  fam_father_occupation: string
  fam_mother_occupation: string
  fam_brothers: string
  fam_sisters: string
  pref_min_age: string
  pref_max_age: string
  pref_min_height_cm: string
  pref_max_height_cm: string
  pref_min_income: string
  pref_max_income: string
  pref_religions: string[]
  pref_communities: string[]
  pref_mother_tongues: string[]
  pref_educations: string[]
  pref_occupations: string[]
  pref_marital_statuses: string[]
  pref_states: string[]
  pref_cities: string[]
}

export type PendingPhoto = {
  key: string
  file: File
  preview: string
  isPrimary: boolean
  isPrivate: boolean
}

const emptyProfileValues = (): ProfileFormValues => ({
  full_name: '',
  profile_for: 'self',
  gender: '',
  date_of_birth: '',
  height_cm: '',
  marital_status: '',
  mother_tongue: '',
  about: '',
  contact_number: '',
  whatsapp_number: '',
  hide_contact: true,
  visibility: 'public',
  photos_private: false,
  show_income: true,
  family_location: '',
  horoscope_notes: '',
  loc_country: 'India',
  loc_state: '',
  loc_city: '',
  rel_religion: '',
  rel_community: '',
  rel_sub_community: '',
  rel_gothram: '',
  rel_raasi: '',
  rel_star: '',
  rel_manglik_status: '',
  edu_highest_education: '',
  edu_field_of_study: '',
  edu_institution: '',
  occ_occupation: '',
  occ_employer: '',
  occ_employment_type: '',
  occ_income_min: '',
  occ_income_max: '',
  fam_family_type: '',
  fam_family_status: '',
  fam_father_occupation: '',
  fam_mother_occupation: '',
  fam_brothers: '',
  fam_sisters: '',
  pref_min_age: '21',
  pref_max_age: '40',
  pref_min_height_cm: '',
  pref_max_height_cm: '',
  pref_min_income: '',
  pref_max_income: '',
  pref_religions: [],
  pref_communities: [],
  pref_mother_tongues: [],
  pref_educations: [],
  pref_occupations: [],
  pref_marital_statuses: [],
  pref_states: [],
  pref_cities: [],
})

const FIELD_STEP: Record<string, number> = {
  full_name: 0, profile_for: 0, gender: 0, date_of_birth: 0, height_cm: 0, marital_status: 0, loc_country: 0, loc_state: 0, loc_city: 0, about: 0,
  edu_highest_education: 1, edu_field_of_study: 1, edu_institution: 1, occ_occupation: 1, occ_employer: 1, occ_employment_type: 1, occ_income_min: 1, occ_income_max: 1,
  fam_family_type: 2, fam_family_status: 2, fam_father_occupation: 2, fam_mother_occupation: 2, fam_brothers: 2, fam_sisters: 2, family_location: 2,
  rel_religion: 3, rel_community: 3, rel_sub_community: 3, rel_gothram: 3, rel_raasi: 3, rel_star: 3, rel_manglik_status: 3, mother_tongue: 3, horoscope_notes: 3,
  pref_min_age: 4, pref_max_age: 4, pref_min_height_cm: 4, pref_max_height_cm: 4, pref_min_income: 4, pref_max_income: 4,
  pref_religions: 4, pref_communities: 4, pref_mother_tongues: 4, pref_educations: 4, pref_occupations: 4, pref_marital_statuses: 4, pref_states: 4, pref_cities: 4,
  contact_number: 5, whatsapp_number: 5,
}

type ListFieldName = 'pref_religions' | 'pref_communities' | 'pref_mother_tongues' | 'pref_educations' | 'pref_occupations' | 'pref_states' | 'pref_cities'

type MissingItem = { key: string; label: string; step: number }

const BIODATA_FIELD_MAP: Record<string, keyof ProfileFormValues> = {
  full_name: 'full_name',
  date_of_birth: 'date_of_birth',
  height_cm: 'height_cm',
  gender: 'gender',
  marital_status: 'marital_status',
  mother_tongue: 'mother_tongue',
  about: 'about',
  contact_number: 'contact_number',
  country: 'loc_country',
  state: 'loc_state',
  city: 'loc_city',
  family_location: 'family_location',
  religion: 'rel_religion',
  community: 'rel_community',
  sub_community: 'rel_sub_community',
  gothram: 'rel_gothram',
  raasi: 'rel_raasi',
  star: 'rel_star',
  manglik_status: 'rel_manglik_status',
  highest_education: 'edu_highest_education',
  occupation: 'occ_occupation',
  employer: 'occ_employer',
  annual_income_min: 'occ_income_min',
  annual_income_max: 'occ_income_max',
  family_type: 'fam_family_type',
  father_occupation: 'fam_father_occupation',
  mother_occupation: 'fam_mother_occupation',
  brothers: 'fam_brothers',
  sisters: 'fam_sisters',
  horoscope_notes: 'horoscope_notes',
}

const BIODATA_FIELD_LABELS: Record<keyof ProfileFormValues, string> = {
  full_name: 'Full name',
  date_of_birth: 'Date of birth',
  height_cm: 'Height',
  gender: 'Gender',
  marital_status: 'Marital status',
  mother_tongue: 'Mother tongue',
  about: 'About',
  contact_number: 'Contact number',
  loc_country: 'Country',
  loc_state: 'State',
  loc_city: 'City',
  family_location: 'Family location',
  rel_religion: 'Religion',
  rel_community: 'Community / Caste',
  rel_sub_community: 'Sub-community',
  rel_gothram: 'Gothram',
  rel_raasi: 'Raasi',
  rel_star: 'Star / Nakshatram',
  rel_manglik_status: 'Manglik status',
  edu_highest_education: 'Highest education',
  occ_occupation: 'Occupation',
  occ_employer: 'Employer / Company',
  occ_income_min: 'Annual income (min)',
  occ_income_max: 'Annual income (max)',
  fam_family_type: 'Family type',
  fam_father_occupation: "Father's occupation",
  fam_mother_occupation: "Mother's occupation",
  fam_brothers: 'Brothers',
  fam_sisters: 'Sisters',
  horoscope_notes: 'Horoscope notes',
} as Record<keyof ProfileFormValues, string>

type ImportedFieldEntry = {
  field: keyof ProfileFormValues
  label: string
  value: string
}

const REQUIRED_PUBLISH_KEYS: (keyof ProfileFormValues)[] = [
  'full_name',
  'gender',
  'date_of_birth',
  'height_cm',
  'marital_status',
  'loc_city',
  'loc_state',
  'rel_religion',
  'edu_highest_education',
]

function normalizeImportedValue(key: keyof ProfileFormValues, value: unknown): string | null {
  if (value == null) return null
  if (key === 'height_cm' || key === 'occ_income_min' || key === 'occ_income_max' || key === 'fam_brothers' || key === 'fam_sisters') {
    const n = typeof value === 'number' ? value : Number(String(value).replace(/[^\d.]/g, ''))
    if (!Number.isFinite(n) || n < 0) return null
    return String(Math.round(n))
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed || null
  }
  if (typeof value === 'number' && Number.isFinite(value)) return String(Math.round(value))
  return null
}

// ----------------------------------------------------------------------------- payload helpers
const cleanText = (value?: string | null): string => (value ?? '').trim()

const intOrNull = (value?: string | null): number | null => {
  const text = (value ?? '').trim()
  if (!text) return null
  const parsed = Number(text)
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null
}

const parseOptionalInt = (value?: string | null): number | null => {
  const text = (value ?? '').trim()
  if (!text) return null
  if (!/^-?\d+$/.test(text)) return null
  return Number(text)
}

const cleanList = (items?: string[] | null): string[] => (items ?? []).map((item) => item.trim()).filter(Boolean)

const profileForValue = (value: string): ProfileFormValues['profile_for'] =>
  (PROFILE_FOR_OPTIONS as readonly string[]).includes(value) ? value : 'self'

export function formFromDetail(profile: PartnerProfileDetail): ProfileFormValues {
  const pref = profile.preferences
  const numStr = (value: number | null | undefined) => (value == null ? '' : String(value))
  const marital = profile.marital_status && profile.marital_status in MARITAL_STATUS_LABELS ? profile.marital_status : ''
  const gender = profile.gender === 'male' || profile.gender === 'female' ? profile.gender : ''
  return {
    full_name: profile.full_name ?? '',
    profile_for: profileForValue(profile.profile_for),
    gender,
    date_of_birth: apiDateToInput(profile.date_of_birth),
    height_cm: numStr(profile.height_cm),
    marital_status: marital,
    mother_tongue: profile.mother_tongue ?? '',
    about: profile.about ?? '',
    contact_number: profile.contact_number ?? '',
    whatsapp_number: profile.whatsapp_number ?? '',
    hide_contact: Boolean(profile.hide_contact),
    visibility: profile.visibility === 'hidden' ? 'hidden' : 'public',
    photos_private: Boolean(profile.photos_private),
    show_income: Boolean(profile.show_income),
    family_location: profile.family_location ?? '',
    horoscope_notes: profile.horoscope_notes ?? '',
    loc_country: profile.location?.country || 'India',
    loc_state: profile.location?.state ?? '',
    loc_city: profile.location?.city ?? '',
    rel_religion: profile.religion?.religion ?? '',
    rel_community: profile.religion?.community ?? '',
    rel_sub_community: profile.religion?.sub_community ?? '',
    rel_gothram: profile.religion?.gothram ?? '',
    rel_raasi: profile.religion?.raasi ?? '',
    rel_star: profile.religion?.star ?? '',
    rel_manglik_status: profile.religion?.manglik_status ?? '',
    edu_highest_education: profile.education?.highest_education ?? '',
    edu_field_of_study: profile.education?.field_of_study ?? '',
    edu_institution: profile.education?.institution ?? '',
    occ_occupation: profile.occupation?.occupation ?? '',
    occ_employer: profile.occupation?.employer ?? '',
    occ_employment_type: profile.occupation?.employment_type ?? '',
    occ_income_min: numStr(profile.occupation?.annual_income_min),
    occ_income_max: numStr(profile.occupation?.annual_income_max),
    fam_family_type: profile.family?.family_type ?? '',
    fam_family_status: profile.family?.family_status ?? '',
    fam_father_occupation: profile.family?.father_occupation ?? '',
    fam_mother_occupation: profile.family?.mother_occupation ?? '',
    fam_brothers: profile.family?.brothers == null ? '' : String(profile.family.brothers),
    fam_sisters: profile.family?.sisters == null ? '' : String(profile.family.sisters),
    pref_min_age: pref ? String(pref.min_age) : '21',
    pref_max_age: pref ? String(pref.max_age) : '40',
    pref_min_height_cm: numStr(pref?.min_height_cm),
    pref_max_height_cm: numStr(pref?.max_height_cm),
    pref_min_income: numStr(pref?.min_income),
    pref_max_income: numStr(pref?.max_income),
    pref_religions: [...(pref?.religions ?? [])],
    pref_communities: [...(pref?.communities ?? [])],
    pref_mother_tongues: [...(pref?.mother_tongues ?? [])],
    pref_educations: [...(pref?.educations ?? [])],
    pref_occupations: [...(pref?.occupations ?? [])],
    pref_marital_statuses: [...(pref?.marital_statuses ?? [])],
    pref_states: [...(pref?.states ?? [])],
    pref_cities: [...(pref?.cities ?? [])],
  }
}

export function toPartnerProfilePayload(values: ProfileFormValues): PartnerProfileWrite {
  return {
    full_name: cleanText(values.full_name),
    profile_for: profileForValue(values.profile_for),
    gender: values.gender || null,
    date_of_birth: values.date_of_birth || null,
    height_cm: intOrNull(values.height_cm),
    marital_status: values.marital_status || null,
    mother_tongue: cleanText(values.mother_tongue),
    about: cleanText(values.about),
    visibility: values.visibility === 'hidden' ? 'hidden' : 'public',
    photos_private: Boolean(values.photos_private),
    show_income: Boolean(values.show_income),
    location: {
      country: cleanText(values.loc_country) || 'India',
      state: cleanText(values.loc_state),
      city: cleanText(values.loc_city),
    },
    religion: {
      religion: cleanText(values.rel_religion),
      community: cleanText(values.rel_community),
      sub_community: cleanText(values.rel_sub_community),
      gothram: cleanText(values.rel_gothram),
      raasi: cleanText(values.rel_raasi),
      star: cleanText(values.rel_star),
      manglik_status: cleanText(values.rel_manglik_status),
    },
    education: {
      highest_education: cleanText(values.edu_highest_education),
      field_of_study: cleanText(values.edu_field_of_study),
      institution: cleanText(values.edu_institution),
    },
    occupation: {
      occupation: cleanText(values.occ_occupation),
      employer: cleanText(values.occ_employer),
      employment_type: cleanText(values.occ_employment_type),
      annual_income_min: intOrNull(values.occ_income_min),
      annual_income_max: intOrNull(values.occ_income_max),
      currency: 'INR',
    },
    family: {
      family_type: cleanText(values.fam_family_type),
      family_status: cleanText(values.fam_family_status),
      father_occupation: cleanText(values.fam_father_occupation),
      mother_occupation: cleanText(values.fam_mother_occupation),
      brothers: intOrNull(values.fam_brothers) ?? 0,
      sisters: intOrNull(values.fam_sisters) ?? 0,
    },
    preferences: {
      min_age: intOrNull(values.pref_min_age) ?? 21,
      max_age: intOrNull(values.pref_max_age) ?? 40,
      min_height_cm: intOrNull(values.pref_min_height_cm),
      max_height_cm: intOrNull(values.pref_max_height_cm),
      min_income: intOrNull(values.pref_min_income),
      max_income: intOrNull(values.pref_max_income),
      religions: cleanList(values.pref_religions),
      communities: cleanList(values.pref_communities),
      mother_tongues: cleanList(values.pref_mother_tongues),
      educations: cleanList(values.pref_educations),
      occupations: cleanList(values.pref_occupations),
      marital_statuses: cleanList(values.pref_marital_statuses),
      states: cleanList(values.pref_states),
      cities: cleanList(values.pref_cities),
    },
    contact_number: cleanText(values.contact_number),
    whatsapp_number: cleanText(values.whatsapp_number),
    hide_contact: Boolean(values.hide_contact),
    family_location: cleanText(values.family_location),
    horoscope_notes: cleanText(values.horoscope_notes),
  }
}

// ----------------------------------------------------------------------------- validation
function phoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits
}

function validOptionalPhone(raw: string): boolean {
  const value = raw.trim()
  if (!value) return true
  const digits = phoneDigits(value)
  return digits.length >= 10 && digits.length <= 15
}

export function validateProfile(values: ProfileFormValues): Record<string, string> {
  const errors: Record<string, string> = {}

  if (values.full_name.trim().length > 120) errors.full_name = 'Keep the name under 120 characters.'

  if (values.date_of_birth) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date_of_birth)) {
      errors.date_of_birth = 'Enter a valid date of birth.'
    } else {
      const age = calculateAge(values.date_of_birth)
      if (age == null) errors.date_of_birth = 'Enter a valid date of birth.'
      else if (age < 18) errors.date_of_birth = 'Profile must be at least 18 years old.'
      else if (age > 100) errors.date_of_birth = 'Date of birth must be within the last 100 years.'
    }
  }

  if (values.height_cm.trim()) {
    const height = parseOptionalInt(values.height_cm)
    if (height == null || height < 100 || height > 250) errors.height_cm = 'Select a valid height.'
  }

  if (values.about.trim().length > 2000) errors.about = 'Keep the about section under 2,000 characters.'

  const incomeMin = parseOptionalInt(values.occ_income_min)
  const incomeMax = parseOptionalInt(values.occ_income_max)
  if (values.occ_income_min.trim() && (incomeMin == null || incomeMin < 0)) errors.occ_income_min = 'Enter a valid annual income (0 or more).'
  if (values.occ_income_max.trim() && (incomeMax == null || incomeMax < 0)) errors.occ_income_max = 'Enter a valid annual income (0 or more).'
  if (!errors.occ_income_min && !errors.occ_income_max && incomeMin != null && incomeMax != null && incomeMin > incomeMax) {
    errors.occ_income_max = 'Maximum income cannot be less than minimum income.'
  }

  const brothers = parseOptionalInt(values.fam_brothers)
  const sisters = parseOptionalInt(values.fam_sisters)
  if (values.fam_brothers.trim() && (brothers == null || brothers < 0)) errors.fam_brothers = 'Enter a whole number (0 or more).'
  if (values.fam_sisters.trim() && (sisters == null || sisters < 0)) errors.fam_sisters = 'Enter a whole number (0 or more).'
  if (values.family_location.trim().length > 160) errors.family_location = 'Keep family location under 160 characters.'

  if (values.mother_tongue.trim().length > 64) errors.mother_tongue = 'Keep mother tongue under 64 characters.'
  if (values.horoscope_notes.trim().length > 1000) errors.horoscope_notes = 'Keep horoscope details under 1,000 characters.'

  const minAge = values.pref_min_age.trim() ? parseOptionalInt(values.pref_min_age) : 21
  const maxAge = values.pref_max_age.trim() ? parseOptionalInt(values.pref_max_age) : 40
  if (minAge == null || minAge < 18 || minAge > 80) errors.pref_min_age = 'Minimum age must be between 18 and 80.'
  if (maxAge == null || maxAge < 18 || maxAge > 80) errors.pref_max_age = 'Maximum age must be between 18 and 80.'
  if (!errors.pref_min_age && !errors.pref_max_age && minAge != null && maxAge != null && minAge > maxAge) {
    errors.pref_max_age = 'Maximum age cannot be less than minimum age.'
  }

  const minHeight = parseOptionalInt(values.pref_min_height_cm)
  const maxHeight = parseOptionalInt(values.pref_max_height_cm)
  if (values.pref_min_height_cm.trim() && (minHeight == null || minHeight < 100 || minHeight > 250)) {
    errors.pref_min_height_cm = 'Select a valid minimum height.'
  }
  if (values.pref_max_height_cm.trim() && (maxHeight == null || maxHeight < 100 || maxHeight > 250)) {
    errors.pref_max_height_cm = 'Select a valid maximum height.'
  }
  if (!errors.pref_min_height_cm && !errors.pref_max_height_cm && minHeight != null && maxHeight != null && minHeight > maxHeight) {
    errors.pref_max_height_cm = 'Maximum height cannot be less than minimum height.'
  }

  const prefIncomeMin = parseOptionalInt(values.pref_min_income)
  const prefIncomeMax = parseOptionalInt(values.pref_max_income)
  if (values.pref_min_income.trim() && (prefIncomeMin == null || prefIncomeMin < 0)) errors.pref_min_income = 'Enter a valid amount (0 or more).'
  if (values.pref_max_income.trim() && (prefIncomeMax == null || prefIncomeMax < 0)) errors.pref_max_income = 'Enter a valid amount (0 or more).'
  if (!errors.pref_min_income && !errors.pref_max_income && prefIncomeMin != null && prefIncomeMax != null && prefIncomeMin > prefIncomeMax) {
    errors.pref_max_income = 'Maximum income cannot be less than minimum income.'
  }

  const listLimits: [ListFieldName | 'pref_marital_statuses', string, number][] = [
    ['pref_religions', 'religions', 64],
    ['pref_communities', 'communities', 80],
    ['pref_mother_tongues', 'mother tongues', 64],
    ['pref_educations', 'education values', 96],
    ['pref_occupations', 'occupation values', 96],
    ['pref_marital_statuses', 'marital status values', 24],
    ['pref_states', 'states', 80],
    ['pref_cities', 'cities', 80],
  ]
  for (const [key, label, limit] of listLimits) {
    const items = values[key] as string[]
    if (items.length > 20) errors[key] = `Add up to 20 preferred ${label}.`
    else if (items.some((item) => item.length > limit)) errors[key] = `Each preferred ${label.replace(/ (values|values)$/, '')} entry must be under ${limit} characters.`
  }

  if (!validOptionalPhone(values.contact_number)) errors.contact_number = 'Enter a valid phone number (10–15 digits).'
  if (!validOptionalPhone(values.whatsapp_number)) errors.whatsapp_number = 'Enter a valid phone number (10–15 digits).'

  return errors
}

export function errorsForStep(errors: Record<string, string>, step: number): Record<string, string> {
  const filtered: Record<string, string> = {}
  for (const [key, message] of Object.entries(errors)) {
    if ((FIELD_STEP[key] ?? 0) === step) filtered[key] = message
  }
  return filtered
}

export function missingForPublish(values: ProfileFormValues): MissingItem[] {
  const missing: MissingItem[] = []
  if (!values.full_name.trim()) missing.push({ key: 'full_name', label: 'Full name', step: 0 })
  if (values.gender !== 'male' && values.gender !== 'female') missing.push({ key: 'gender', label: 'Gender', step: 0 })
  const age = calculateAge(values.date_of_birth)
  if (!values.date_of_birth || age == null || age < 18) missing.push({ key: 'date_of_birth', label: 'Date of birth (18+)', step: 0 })
  if (!values.height_cm.trim()) missing.push({ key: 'height_cm', label: 'Height', step: 0 })
  if (!values.marital_status) missing.push({ key: 'marital_status', label: 'Marital status', step: 0 })
  if (!values.loc_state.trim() || !values.loc_city.trim()) missing.push({ key: 'loc_state', label: 'Location (state and city)', step: 0 })
  if (!values.rel_religion.trim()) missing.push({ key: 'rel_religion', label: 'Religion', step: 3 })
  if (!values.edu_highest_education.trim()) missing.push({ key: 'edu_highest_education', label: 'Education', step: 1 })
  return missing
}

export function readinessChecks(values: ProfileFormValues) {
  const age = calculateAge(values.date_of_birth)
  const location = [values.loc_city.trim(), values.loc_state.trim()].filter(Boolean).join(', ')
  return [
    { label: 'Full name', ok: Boolean(values.full_name.trim()), step: 0, value: values.full_name.trim() },
    { label: 'Gender', ok: values.gender === 'male' || values.gender === 'female', step: 0, value: values.gender === 'male' ? 'Male' : values.gender === 'female' ? 'Female' : '' },
    { label: 'Date of birth (18+)', ok: age != null && age >= 18, step: 0, value: values.date_of_birth ? `${values.date_of_birth}${age != null ? ` (${age} yrs)` : ''}` : '' },
    { label: 'Height', ok: Boolean(values.height_cm.trim()), step: 0, value: values.height_cm ? `${values.height_cm} cm` : '' },
    { label: 'Marital status', ok: Boolean(values.marital_status), step: 0, value: MARITAL_STATUS_LABELS[values.marital_status] || values.marital_status || '' },
    { label: 'State & city', ok: Boolean(values.loc_state.trim() && values.loc_city.trim()), step: 0, value: location },
    { label: 'Religion', ok: Boolean(values.rel_religion.trim()), step: 3, value: values.rel_religion.trim() },
    { label: 'Education', ok: Boolean(values.edu_highest_education.trim()), step: 1, value: values.edu_highest_education.trim() },
  ]
}

// ----------------------------------------------------------------------------- small form helpers
function parseListText(text: string): string[] {
  const result: string[] = []
  for (const raw of text.split(',')) {
    const item = raw.trim()
    if (item && !result.includes(item)) result.push(item)
  }
  return result.slice(0, 20)
}

function ListField({
  name,
  label,
  hint,
  placeholder,
  error,
  value,
  onChange,
}: {
  name: ListFieldName
  label: string
  hint?: string
  placeholder?: string
  error?: string
  value: string[]
  onChange: (next: string[]) => void
}) {
  const [text, setText] = useState(() => value.join(', '))
  const display = value.join(', ')

  useEffect(() => {
    setText((previous) => (parseListText(previous).join(', ') === display ? previous : display))
  }, [display])

  return (
    <Field label={label} htmlFor={`pf-${name}`} hint={hint} error={error}>
      <input
        id={`pf-${name}`}
        type="text"
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          onChange(parseListText(event.target.value))
        }}
        placeholder={placeholder}
        className={inputClass}
        autoComplete="off"
      />
    </Field>
  )
}

function ChipMultiSelect({
  name,
  label,
  hint,
  error,
  value,
  options,
  onChange,
}: {
  name: string
  label: string
  hint?: string
  error?: string
  value: string[]
  options: { value: string; label: string }[]
  onChange: (next: string[]) => void
}) {
  return (
    <Field label={label} htmlFor={`pf-${name}`} hint={hint} error={error}>
      <div id={`pf-${name}`} role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value.includes(option.value)
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? value.filter((item) => item !== option.value) : [...value, option.value])}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition',
                active
                  ? 'border-primary bg-primary text-white shadow-sm shadow-primary/20'
                  : 'border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-primary'
              )}
            >
              {active ? <Check className="h-3.5 w-3.5" /> : null}
              {option.label}
            </button>
          )
        })}
      </div>
    </Field>
  )
}

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message
  return fallback
}
// ----------------------------------------------------------------------------- page component
export default function PartnerProfileWizardPage() {
  const { id: editId } = useParams<{ id: string }>()
  const isEdit = Boolean(editId)
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const partner = usePartnerStore((state) => state.partner)

  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [action, setAction] = useState<'save' | 'publish' | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([])
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [autosaveError, setAutosaveError] = useState<string | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const [importText, setImportText] = useState('')
  const [importImage, setImportImage] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importMessage, setImportMessage] = useState<string | null>(null)
  const [importedFields, setImportedFields] = useState<ImportedFieldEntry[]>([])
  const [importDetailsOpen, setImportDetailsOpen] = useState(false)
  const [popupRequiredFields, setPopupRequiredFields] = useState<(keyof ProfileFormValues)[]>([])

  const busyRef = useRef(false)
  const loadedIdRef = useRef<string | null>(null)
  const lastSavedRef = useRef('')
  const autosaveTimerRef = useRef<number | null>(null)
  const autosavePromiseRef = useRef<Promise<void> | null>(null)
  const pendingRef = useRef<PendingPhoto[]>([])
  const pendingInputRef = useRef<HTMLInputElement>(null)
  const stepperRef = useRef<HTMLDivElement>(null)

  const { register, watch, getValues, setValue, reset } = useForm<ProfileFormValues>({
    defaultValues: emptyProfileValues(),
    mode: 'onChange',
  })

  const values = watch() as ProfileFormValues

  const profileQuery = useQuery({
    queryKey: ['partner', 'profile', editId],
    queryFn: () => getPartnerProfile(editId as string),
    enabled: isEdit,
    staleTime: 0,
    retry: 1,
  })

  const editReady = !editId || (profileQuery.data != null && loadedIdRef.current === editId)
  const maxDob = useMemo(() => {
    const date = new Date()
    date.setFullYear(date.getFullYear() - 18)
    return date.toISOString().slice(0, 10)
  }, [])

  // --------------------------------------------------------------------------- helpers
  function clearError(key: string) {
    setErrors((previous) => {
      if (!(key in previous)) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  const reg = (name: keyof ProfileFormValues) => register(name, { onChange: () => clearError(name) })

  function scrollToTop() {
    stepperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function focusField(key: string) {
    window.setTimeout(() => {
      const element = document.getElementById(`pf-${key}`)
      if (!element) return
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      if (element instanceof HTMLElement) element.focus({ preventScroll: true })
    }, 160)
  }

  function clearPendingImages() {
    for (const item of pendingRef.current) URL.revokeObjectURL(item.preview)
    pendingRef.current = []
    setPendingPhotos([])
  }

  function invalidatePartnerQueries(profileId?: string) {
    const tasks = [
      queryClient.invalidateQueries({ queryKey: ['partner', 'profiles'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'plans'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'activity'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'interests'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'business'] }),
    ]
    if (profileId) tasks.push(queryClient.invalidateQueries({ queryKey: ['partner', 'profile', profileId] }))
    return Promise.all(tasks)
  }

  // --------------------------------------------------------------------------- autosave (edit mode)
  function scheduleAutosave(delay = 1500) {
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current)
    autosaveTimerRef.current = window.setTimeout(() => {
      autosaveTimerRef.current = null
      void runAutosave()
    }, delay)
  }

  async function runAutosave() {
    if (!editId || busyRef.current) return
    if (autosavePromiseRef.current) {
      scheduleAutosave(500)
      return
    }
    const payload = toPartnerProfilePayload(getValues())
    const serialized = JSON.stringify(payload)
    if (serialized === lastSavedRef.current) {
      setUnsaved(false)
      return
    }
    const task = (async () => {
      setSaveState('saving')
      try {
        const updated = await updatePartnerProfile(editId, payload)
        queryClient.setQueryData(['partner', 'profile', editId], updated)
        lastSavedRef.current = serialized
        setSavedAt(new Date().toISOString())
        setAutosaveError(null)
        setSaveState('saved')
        const currentSerialized = JSON.stringify(toPartnerProfilePayload(getValues()))
        setUnsaved(currentSerialized !== lastSavedRef.current)
        if (currentSerialized !== lastSavedRef.current) scheduleAutosave(600)
        queryClient.invalidateQueries({ queryKey: ['partner', 'profiles'] })
        queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] })
      } catch (err) {
        setSaveState('error')
        setAutosaveError(errorMessage(err, 'Could not save changes.'))
      }
    })()
    autosavePromiseRef.current = task
    try {
      await task
    } finally {
      autosavePromiseRef.current = null
    }
  }

  async function stopAutosave() {
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current)
      autosaveTimerRef.current = null
    }
    const pending = autosavePromiseRef.current
    if (pending) {
      try {
        await pending
      } catch {
        // Autosave errors are surfaced through the save indicator.
      }
    }
  }

  // --------------------------------------------------------------------------- effects
  useEffect(() => {
    pendingRef.current = pendingPhotos
  }, [pendingPhotos])

  useEffect(() => {
    const subscription = watch((incoming) => {
      if (!editId || loadedIdRef.current !== editId) return
      const serialized = JSON.stringify(toPartnerProfilePayload(incoming as ProfileFormValues))
      const dirty = serialized !== lastSavedRef.current
      setUnsaved(dirty)
      if (busyRef.current) return
      if (!dirty) {
        if (autosaveTimerRef.current) {
          window.clearTimeout(autosaveTimerRef.current)
          autosaveTimerRef.current = null
        }
        return
      }
      scheduleAutosave(1500)
    })
    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, editId])

  useEffect(() => {
    if (editId) return
    if (loadedIdRef.current === 'new') return
    loadedIdRef.current = 'new'
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current)
      autosaveTimerRef.current = null
    }
    lastSavedRef.current = ''
    reset(emptyProfileValues())
    setStep(0)
    setErrors({})
    setUnsaved(false)
    setSavedAt(null)
    setSaveState('idle')
    setAutosaveError(null)
    clearPendingImages()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, reset])

  useEffect(() => {
    const data = profileQuery.data
    if (!editId || !data) return
    if (loadedIdRef.current === data.id) return
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current)
      autosaveTimerRef.current = null
    }
    const defaults = formFromDetail(data)
    loadedIdRef.current = data.id
    lastSavedRef.current = JSON.stringify(toPartnerProfilePayload(defaults))
    for (const item of pendingRef.current) URL.revokeObjectURL(item.preview)
    pendingRef.current = []
    setPendingPhotos([])
    setSavedAt(data.updated_at || null)
    setSaveState('saved')
    setUnsaved(false)
    setAutosaveError(null)
    setErrors({})
    setStep(0)
    reset(defaults)
  }, [profileQuery.data, editId, reset])

  useEffect(
    () => () => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current)
      for (const item of pendingRef.current) URL.revokeObjectURL(item.preview)
    },
    []
  )

  // --------------------------------------------------------------------------- biodata import
  const applyImportedFields = (raw: Record<string, unknown>): ImportedFieldEntry[] => {
    const entries: ImportedFieldEntry[] = []
    for (const [sourceKey, value] of Object.entries(raw)) {
      const field = BIODATA_FIELD_MAP[sourceKey]
      if (!field) continue
      // Keep some fields manual (user should choose).
      if (field === 'gender') continue
      const normalized = normalizeImportedValue(field, value)
      if (!normalized) continue

      // Respect constrained option fields.
      if (field === 'marital_status' && !(normalized in MARITAL_STATUS_LABELS)) continue
      if (field === 'rel_manglik_status' && !['yes', 'no', 'anshik', 'dont_know'].includes(normalized)) continue

      const current = (getValues(field) as string | undefined)?.trim?.() ?? ''
      if (current) continue

      setValue(field, normalized as never, { shouldDirty: true, shouldValidate: false })
      clearError(field)
      entries.push({
        field,
        label: BIODATA_FIELD_LABELS[field] || sourceKey.replace(/_/g, ' '),
        value: normalized,
      })
    }
    return entries
  }

  const updateImportedField = (field: keyof ProfileFormValues, nextValue: string) => {
    setValue(field, nextValue as never, { shouldDirty: true, shouldValidate: false })
    clearError(field)
    setImportedFields((prev) =>
      prev.map((item) => (item.field === field ? { ...item, value: nextValue } : item))
    )
  }

  const renderPopupFieldInput = (field: keyof ProfileFormValues, value: string, onChange: (val: string) => void) => {
    const id = `biodata-modal-${field}`
    if (field === 'gender') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select gender</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
      )
    }
    if (field === 'marital_status') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select marital status</option>
          {Object.entries(MARITAL_STATUS_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {lbl}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'rel_manglik_status') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select manglik status</option>
          {Object.entries(MANGLIK_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {lbl}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'date_of_birth') {
      return <input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
    }
    if (field === 'about' || field === 'horoscope_notes') {
      return (
        <textarea
          id={id}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(textareaClass, 'min-h-[84px]')}
        />
      )
    }
    if (field === 'height_cm') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select height</option>
          {heightOptions(value).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'rel_religion') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select religion</option>
          {withCurrentOption(RELIGION_SUGGESTIONS, value).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'mother_tongue') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select mother tongue</option>
          {withCurrentOption(LANGUAGE_SUGGESTIONS, value).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'rel_community') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select community</option>
          {withCurrentOption(COMMUNITY_SUGGESTIONS, value).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'rel_raasi') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select raasi</option>
          {withCurrentOption(RAASI_SUGGESTIONS, value).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'rel_star') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select star</option>
          {withCurrentOption(STAR_SUGGESTIONS, value).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }
    if (field === 'edu_highest_education') {
      return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
          <option value="">Select highest education</option>
          {withCurrentOption(EDUCATION_SUGGESTIONS, value).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }
    if (
      field === 'occ_income_min' ||
      field === 'occ_income_max' ||
      field === 'fam_brothers' ||
      field === 'fam_sisters'
    ) {
      return (
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )
    }
    return <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
  }

  const openImportDetailsModal = (entries: ImportedFieldEntry[] = importedFields) => {
    const importedKeySet = new Set(entries.map((item) => item.field))
    const current = getValues()
    const missingKeys = REQUIRED_PUBLISH_KEYS.filter((key) => !importedKeySet.has(key)).filter((key) => {
      const v = (current[key] as string | undefined)?.trim?.() ?? ''
      if (key === 'date_of_birth') {
        const age = calculateAge(v)
        return !v || age == null || age < 18
      }
      if (key === 'gender') return v !== 'male' && v !== 'female'
      return !v
    })
    setPopupRequiredFields(missingKeys)
    setImportDetailsOpen(true)
  }

  const handlePublishFromPopup = () => {
    const currentValues = getValues()
    const validationErrors = validateProfile(currentValues)
    if (Object.keys(validationErrors).length) {
      const firstKey = Object.keys(validationErrors)[0]
      setErrors(validationErrors)
      toast.error(validationErrors[firstKey])
      return
    }
    const missing = missingForPublish(currentValues)
    if (missing.length) {
      toast.error(`Please fill before publishing: ${missing.map((item) => item.label).join(', ')}.`)
      return
    }
    setImportDetailsOpen(false)
    void handlePublish()
  }

  const handleImportBiodata = async () => {
    const text = importText.trim()
    if (!text && !importImage) {
      toast.error('Upload a biodata photo or paste biodata text first.')
      return
    }
    setImporting(true)
    setImportMessage(null)
    try {
      let extractedText = text
      if (importImage) {
        setImportMessage('Reading photo text in your browser…')
        const { createWorker } = await import('tesseract.js')
        const worker = await createWorker('eng', 1, {
          logger: (m: any) => {
            if (m?.status === 'recognizing text' && typeof m.progress === 'number') {
              setImportMessage(`Reading photo text… ${Math.round(m.progress * 100)}%`)
            }
          },
        })
        try {
          const { data } = await worker.recognize(importImage)
          const ocrText = (data?.text || '').trim()
          extractedText = [text, ocrText].filter(Boolean).join('\n').trim()
        } finally {
          await worker.terminate().catch(() => {})
        }
        if (!extractedText) {
          const message = 'No text was detected in the photo. Try a clearer image or paste the biodata text.'
          setImportMessage(message)
          setImportedFields([])
          toast.info(message)
          return
        }
      }

      const result = await importPartnerBiodata({ text: extractedText })
      const entries = applyImportedFields((result.fields || {}) as Record<string, unknown>)
      const applied = entries.length
      setImportedFields(entries)
      const message =
        applied > 0
          ? `Filled ${applied} field${applied === 1 ? '' : 's'} from the biodata. Please review before saving.`
          : result.message || 'No matching fields were detected. You can still fill the form manually.'
      setImportMessage(message)
      // Clear noisy input after extraction.
      setImportText('')
      setImportImage(null)
      if (applied > 0) {
        openImportDetailsModal(entries)
        toast.success(`Imported ${applied} field${applied === 1 ? '' : 's'} from biodata.`)
      } else {
        toast.info(message)
      }
    } catch (err) {
      const message = errorMessage(err, 'Could not extract biodata details.')
      setImportMessage(message)
      setImportedFields([])
      toast.error(message)
    } finally {
      setImporting(false)
    }
  }

  // --------------------------------------------------------------------------- step navigation
  function goNext() {
    if (step >= STEPS.length - 1) return
    const stepErrors = errorsForStep(validateProfile(getValues()), step)
    if (Object.keys(stepErrors).length) {
      setErrors(stepErrors)
      const firstKey = Object.keys(stepErrors)[0]
      toast.error(stepErrors[firstKey])
      focusField(firstKey)
      return
    }
    setErrors({})
    setStep((current) => Math.min(STEPS.length - 1, current + 1))
    scrollToTop()
  }

  function goBack() {
    if (step === 0) return
    setErrors({})
    setStep((current) => Math.max(0, current - 1))
    scrollToTop()
  }

  function jumpToStep(target: number) {
    if (target === step) return
    if (target < step) {
      setErrors({})
      setStep(target)
      scrollToTop()
      return
    }
    const allErrors = validateProfile(getValues())
    for (let index = step; index < target; index += 1) {
      const stepErrors = errorsForStep(allErrors, index)
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors)
        if (index !== step) {
          setStep(index)
          scrollToTop()
        }
        toast.error(Object.values(stepErrors)[0])
        focusField(Object.keys(stepErrors)[0])
        return
      }
    }
    setErrors({})
    setStep(target)
    scrollToTop()
  }

  // --------------------------------------------------------------------------- pending photos (new profiles)
  function handlePendingFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    if (pendingPhotos.length >= MAX_PHOTOS) {
      toast.error(`You can add up to ${MAX_PHOTOS} photos.`)
      return
    }
    const accepted: PendingPhoto[] = []
    for (const file of files) {
      if (pendingPhotos.length + accepted.length >= MAX_PHOTOS) {
        toast.error(`You can add up to ${MAX_PHOTOS} photos.`)
        break
      }
      if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
        toast.error(`${file.name} is not supported. Upload a JPG, PNG or WebP image.`)
        continue
      }
      if (file.size > MAX_PHOTO_BYTES) {
        toast.error(`${file.name} is larger than 5 MB. Choose a smaller image.`)
        continue
      }
      accepted.push({
        key: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        preview: URL.createObjectURL(file),
        isPrimary: false,
        isPrivate: false,
      })
    }
    if (!accepted.length) return
    setPendingPhotos((current) => {
      const combined = [...current, ...accepted]
      if (combined.some((item) => item.isPrimary)) return combined
      return combined.map((item, index) => (index === 0 ? { ...item, isPrimary: true } : item))
    })
  }

  function setPrimaryPending(key: string) {
    setPendingPhotos((current) => current.map((item) => ({ ...item, isPrimary: item.key === key })))
  }

  function togglePendingPrivate(key: string) {
    setPendingPhotos((current) => current.map((item) => (item.key === key ? { ...item, isPrivate: !item.isPrivate } : item)))
  }

  function removePending(key: string) {
    setPendingPhotos((current) => {
      const target = current.find((item) => item.key === key)
      if (target) URL.revokeObjectURL(target.preview)
      const rest = current.filter((item) => item.key !== key)
      if (rest.length && !rest.some((item) => item.isPrimary)) {
        return rest.map((item, index) => (index === 0 ? { ...item, isPrimary: true } : item))
      }
      return rest
    })
  }

  async function uploadPendingImages(profileId: string, items: PendingPhoto[]): Promise<string[]> {
    const failures: string[] = []
    let primaryId: string | null = null
    for (const item of items) {
      try {
        const uploaded = await uploadPartnerProfilePhoto(profileId, item.file)
        if (item.isPrimary) primaryId = uploaded.id
        if (item.isPrivate) await updatePartnerProfilePhoto(profileId, uploaded.id, { is_private: true })
      } catch (err) {
        failures.push(`${item.file.name}: ${errorMessage(err, 'upload failed')}`)
      }
    }
    if (primaryId) {
      try {
        await updatePartnerProfilePhoto(profileId, primaryId, { is_primary: true })
      } catch (err) {
        failures.push(`Primary photo selection: ${errorMessage(err, 'could not be set')}`)
      }
    }
    return failures
  }

  const handlePhotosChanged = async () => {
    if (!editId) return
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['partner', 'profile', editId] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'profiles'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
    ])
  }

  // --------------------------------------------------------------------------- explicit save / publish
  async function handleSaveDraft() {
    if (busyRef.current) return
    busyRef.current = true
    setAction('save')
    try {
      if (editId) {
        await stopAutosave()
        setSaveState('saving')
        const payload = toPartnerProfilePayload(getValues())
        let updated: PartnerProfileDetail
        try {
          updated = await updatePartnerProfile(editId, payload)
        } catch (err) {
          const message = errorMessage(err, 'Could not save changes. Please try again.')
          setSaveState('error')
          setAutosaveError(message)
          toast.error(message)
          return
        }
        queryClient.setQueryData(['partner', 'profile', editId], updated)
        const defaults = formFromDetail(updated)
        lastSavedRef.current = JSON.stringify(toPartnerProfilePayload(defaults))
        reset(defaults)
        setSavedAt(updated.updated_at || new Date().toISOString())
        setSaveState('saved')
        setAutosaveError(null)
        setUnsaved(false)
        setErrors({})
        await invalidatePartnerQueries(editId)
        toast.success('Changes saved.')
        return
      }

      const payload = toPartnerProfilePayload(getValues())
      let created: PartnerProfileDetail
      try {
        created = await createPartnerProfile(payload)
      } catch (err) {
        toast.error(errorMessage(err, 'Could not save the draft. Please try again.'))
        return
      }
      queryClient.setQueryData(['partner', 'profile', created.id], created)
      const photosToUpload = pendingPhotos
      const failures = photosToUpload.length ? await uploadPendingImages(created.id, photosToUpload) : []
      clearPendingImages()
      await invalidatePartnerQueries(created.id)
      if (failures.length) {
        toast.error(`Draft saved, but ${failures.length} photo${failures.length === 1 ? '' : 's'} could not be uploaded: ${failures[0]}`)
      } else {
        toast.success('Draft saved. You can keep editing — changes are saved automatically from now on.')
      }
      navigate(`/partner/profiles/${created.id}/edit`, { replace: true })
    } finally {
      busyRef.current = false
      setAction(null)
    }
  }

  async function handlePublish() {
    if (busyRef.current) return
    const currentValues = getValues()
    const validationErrors = validateProfile(currentValues)
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      const firstKey = Object.keys(validationErrors)[0]
      setStep(FIELD_STEP[firstKey] ?? 0)
      toast.error(validationErrors[firstKey])
      focusField(firstKey)
      return
    }
    const missing = missingForPublish(currentValues)
    if (missing.length) {
      const missingErrors: Record<string, string> = {}
      for (const item of missing) {
        missingErrors[item.key] = 'Required before publishing'
        if (item.key === 'loc_state') missingErrors.loc_city = 'Required before publishing'
      }
      setErrors(missingErrors)
      setStep(missing[0].step)
      toast.error(`Complete these before publishing: ${missing.map((item) => item.label).join(', ')}.`)
      focusField(missing[0].key)
      return
    }

    busyRef.current = true
    setAction('publish')
    try {
      if (editId) {
        await stopAutosave()
        setSaveState('saving')
        const payload = toPartnerProfilePayload(getValues())
        let updated: PartnerProfileDetail
        try {
          updated = await updatePartnerProfile(editId, payload)
        } catch (err) {
          const message = errorMessage(err, 'Could not save changes before publishing.')
          setSaveState('error')
          setAutosaveError(message)
          toast.error(message)
          return
        }
        queryClient.setQueryData(['partner', 'profile', editId], updated)
        lastSavedRef.current = JSON.stringify(payload)
        setUnsaved(false)
        setSavedAt(updated.updated_at || new Date().toISOString())
        setSaveState('saved')
        setAutosaveError(null)
        try {
          await publishPartnerProfile(editId)
          await invalidatePartnerQueries(editId)
          toast.success('Profile published and live in public discovery.')
          navigate('/partner/profiles')
        } catch (err) {
          await invalidatePartnerQueries(editId)
          toast.error(errorMessage(err, 'Could not publish this profile. Please try again.'))
        }
        return
      }

      const payload = toPartnerProfilePayload(getValues())
      let created: PartnerProfileDetail
      try {
        created = await createPartnerProfile(payload)
      } catch (err) {
        toast.error(errorMessage(err, 'Could not create the profile. Please try again.'))
        return
      }
      queryClient.setQueryData(['partner', 'profile', created.id], created)
      const photosToUpload = pendingPhotos
      const failures = photosToUpload.length ? await uploadPendingImages(created.id, photosToUpload) : []
      clearPendingImages()
      try {
        await publishPartnerProfile(created.id)
        await invalidatePartnerQueries(created.id)
        if (failures.length) {
          toast.error(`Profile published, but ${failures.length} photo${failures.length === 1 ? '' : 's'} could not be uploaded. Add them from My Profiles.`)
        } else {
          toast.success('Profile published and live in public discovery.')
        }
        navigate('/partner/profiles')
      } catch (err) {
        await invalidatePartnerQueries(created.id)
        toast.error(`Draft saved, but it could not be published yet: ${errorMessage(err, 'Please try again.')}`)
        navigate(`/partner/profiles/${created.id}/edit`, { replace: true })
      }
    } finally {
      busyRef.current = false
      setAction(null)
    }
  }

  // --------------------------------------------------------------------------- derived state
  const StepIcon = STEPS[step].icon
  const serverPhotos: PartnerProfilePhoto[] = profileQuery.data?.photos ?? []
  const photoCount = isEdit ? serverPhotos.length : pendingPhotos.length
  const busy = action !== null

  const errorsCountOnStep = Object.keys(errors).length

  if (editId && !editReady) {
    if (profileQuery.isError && !profileQuery.data) {
      return (
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-serif text-xl font-bold text-foreground">We couldn't open this profile</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {errorMessage(profileQuery.error, 'This profile may have been deleted or does not belong to your business.')}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={() => profileQuery.refetch()} disabled={profileQuery.isFetching}>
              <RefreshCw className={cn('h-4 w-4', profileQuery.isFetching && 'animate-spin')} /> Retry
            </Button>
            <Link to="/partner/profiles">
              <Button type="button" variant="outline" className="border-border text-foreground">
                <ArrowLeft className="h-4 w-4" /> Back to My Profiles
              </Button>
            </Link>
          </div>
        </div>
      )
    }
    return (
      <div className="mx-auto max-w-[1300px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <Skeleton className="h-40 w-full rounded-3xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <Skeleton className="h-[520px] w-full rounded-3xl" />
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      </div>
    )
  }

  const age = calculateAge(values.date_of_birth)
  const readiness = readinessChecks(values)
  const missingCount = readiness.filter((item) => !item.ok).length
  const previewMissing = missingForPublish(values)
  const previewPhotos = isEdit
    ? [...serverPhotos]
        .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
        .map((photo) => ({ url: photo.thumbnail_url || photo.url, is_primary: photo.is_primary }))
    : [...pendingPhotos]
        .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
        .map((photo) => ({ url: photo.preview, is_primary: photo.isPrimary }))

  const previewModel: PreviewProfileModel = {
    full_name: values.full_name.trim(),
    age,
    date_of_birth: values.date_of_birth || null,
    gender: values.gender,
    height_cm: intOrNull(values.height_cm),
    marital_status: values.marital_status,
    profile_for: profileForValue(values.profile_for),
    mother_tongue: values.mother_tongue.trim(),
    about: values.about.trim(),
    country: values.loc_country.trim() || 'India',
    state: values.loc_state.trim(),
    city: values.loc_city.trim(),
    religion: values.rel_religion.trim(),
    community: values.rel_community.trim(),
    sub_community: values.rel_sub_community.trim(),
    gothram: values.rel_gothram.trim(),
    raasi: values.rel_raasi.trim(),
    star: values.rel_star.trim(),
    manglik_status: values.rel_manglik_status,
    highest_education: values.edu_highest_education.trim(),
    field_of_study: values.edu_field_of_study.trim(),
    institution: values.edu_institution.trim(),
    occupation: values.occ_occupation.trim(),
    employer: values.occ_employer.trim(),
    employment_type: values.occ_employment_type.trim(),
    annual_income_min: intOrNull(values.occ_income_min),
    annual_income_max: intOrNull(values.occ_income_max),
    family_type: values.fam_family_type,
    family_status: values.fam_family_status,
    father_occupation: values.fam_father_occupation.trim(),
    mother_occupation: values.fam_mother_occupation.trim(),
    brothers: intOrNull(values.fam_brothers) ?? 0,
    sisters: intOrNull(values.fam_sisters) ?? 0,
    family_location: values.family_location.trim(),
    horoscope_notes: values.horoscope_notes.trim(),
    contact_number: values.contact_number.trim(),
    whatsapp_number: values.whatsapp_number.trim() || values.contact_number.trim(),
    hide_contact: values.hide_contact,
    photos: previewPhotos,
    business_name: partner?.business_name || profileQuery.data?.business_name,
    business_logo_url: partner?.logo_url || profileQuery.data?.logo_url,
    business_verified: partner?.verified ?? profileQuery.data?.verified,
    status: profileQuery.data?.status ?? 'draft',
    is_locked: Boolean(profileQuery.data?.is_locked),
    visibility: values.visibility,
    verified: Boolean(profileQuery.data?.verified),
  }

  const savedLabel = saveState === 'saving'
    ? 'Saving changes…'
    : saveState === 'error'
      ? 'Autosave paused'
      : unsaved
        ? 'Unsaved changes — autosaving shortly'
        : savedAt
          ? `All changes saved ${timeAgo(savedAt)}`
          : 'Changes save automatically'

  return (
    <div className="mx-auto max-w-[1300px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      {/* Header */}
      <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <Link
              to="/partner/profiles"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> My Profiles
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
                {isEdit ? 'Edit profile' : 'Add new profile'}
              </h1>
              {isEdit && profileQuery.data ? <StatusPill status={profileQuery.data.status} /> : null}
              {isEdit && profileQuery.data?.is_locked ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  <Lock className="h-3 w-3" /> Locked
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {isEdit
                ? 'Edit any section and move between steps freely. Your changes are saved automatically, and publishing validates every required detail.'
                : 'Build the profile in six guided steps. Save it as a draft at any point, preview it as members will see it, then publish when the key details are complete.'}
            </p>
            {isEdit ? (
              <div className="mt-2.5 flex items-center gap-2 text-xs">
                {saveState === 'saving' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                ) : saveState === 'error' ? (
                  <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                ) : unsaved ? (
                  <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                )}
                <span
                  className={cn(
                    'font-medium',
                    saveState === 'error' ? 'text-destructive' : unsaved ? 'text-amber-700' : 'text-muted-foreground'
                  )}
                >
                  {savedLabel}
                </span>
              </div>
            ) : null}
          </div>

          <div className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-3 xl:flex xl:flex-wrap xl:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 border-border px-4 text-foreground"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye className="h-4 w-4" /> Preview Profile
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 border-primary/25 px-4"
              onClick={handleSaveDraft}
              disabled={busy}
            >
              {action === 'save' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save as Draft
            </Button>
            <Button type="button" size="sm" className="h-10 px-4" onClick={handlePublish} disabled={busy}>
              {action === 'publish' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Publish Profile
            </Button>
          </div>
        </div>

        {/* Import from biodata (inline) */}
        <div className="mt-5">
          <div className="rounded-[20px] border border-border/70 bg-white shadow-sm transition focus-within:border-primary/35 focus-within:ring-4 focus-within:ring-primary/5">
            {importImage ? (
              <div className="px-3 pt-2.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-2.5 py-1 text-xs text-foreground">
                  <ImagePlus className="h-3.5 w-3.5 text-primary" />
                  <span className="max-w-[260px] truncate">{importImage.name}</span>
                  <button
                    type="button"
                    onClick={() => setImportImage(null)}
                    className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Remove image"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : null}

            <textarea
              id="biodata-text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={2}
              className="max-h-[180px] min-h-[64px] w-full resize-y bg-transparent px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/80"
              placeholder="Paste biodata text or upload a photo to auto-fill details…"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-2.5 py-1.5">
              <div className="flex items-center gap-1.5">
                <label
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  title="Upload biodata photo"
                >
                  <ImagePlus className="h-4 w-4 text-primary" />
                  <span>Upload photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/bmp,image/tiff,.jpg,.jpeg,.png,.webp,.bmp,.tiff"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null
                      setImportImage(file)
                      e.target.value = ''
                    }}
                  />
                </label>
                <span className="hidden items-center gap-1 text-[11px] text-muted-foreground sm:inline-flex">
                  <Sparkles className="h-3 w-3 text-primary/70" /> Import from biodata
                </span>
              </div>

              <button
                type="button"
                onClick={handleImportBiodata}
                disabled={importing || (!importText.trim() && !importImage)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
                {importing ? 'Extracting…' : 'Extract'}
              </button>
            </div>
          </div>

          {importMessage ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-xs leading-relaxed text-muted-foreground">{importMessage}</p>
              {importedFields.length > 0 ? (
                <button
                  type="button"
                  onClick={() => openImportDetailsModal()}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                >
                  <Eye className="h-3.5 w-3.5" /> View / edit details ({importedFields.length})
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Progress + stepper */}
        <div ref={stepperRef} className="mt-6 scroll-mt-24 border-t border-border/60 pt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-foreground">
              Step {step + 1} of {STEPS.length} · <span className="text-primary">{STEPS[step].label}</span>
            </p>
            <p className="text-[11px] font-medium text-muted-foreground">{Math.round(((step + 1) / STEPS.length) * 100)}% complete</p>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="Profile setup progress">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-[#8B5CF6] transition-all duration-500"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
          <ol className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {STEPS.map((item, index) => {
              const Icon = item.icon
              const active = index === step
              const complete = index < step
              return (
                <li key={item.label} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => jumpToStep(index)}
                    aria-current={active ? 'step' : undefined}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition',
                      active
                        ? 'border-primary bg-primary text-white shadow-md shadow-primary/20'
                        : complete
                          ? 'border-primary/25 bg-secondary text-primary hover:border-primary/50'
                          : 'border-border/70 bg-white text-muted-foreground hover:border-primary/35 hover:text-primary'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                        active ? 'bg-white/20 text-white' : complete ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {complete ? <Check className="h-3 w-3" /> : index + 1}
                    </span>
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {saveState === 'error' && autosaveError ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Autosave paused: {autosaveError} Your edits are still here — fix the highlighted details, or use{' '}
            <button type="button" className="font-semibold underline" onClick={handleSaveDraft}>
              Save as Draft
            </button>{' '}
            to retry.
          </span>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (step < STEPS.length - 1) goNext()
          }}
          noValidate
          className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-start gap-3 border-b border-border/60 pb-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <StepIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif text-lg font-bold text-foreground sm:text-xl">{STEPS[step].label}</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">{STEPS[step].description}</p>
            </div>
          </div>

          {errorsCountOnStep > 0 ? (
            <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-xs leading-relaxed text-destructive sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Please fix the highlighted {errorsCountOnStep === 1 ? 'field' : 'fields'} before continuing.</span>
            </div>
          ) : null}

          {/* STEP 0 — BASIC INFO */}
          {step === 0 ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="pf-full_name" required error={errors.full_name} hint="As it should appear on the profile.">
                  <input id="pf-full_name" type="text" {...reg('full_name')} className={inputClass} placeholder="e.g. Sai Priya" autoComplete="off" maxLength={120} />
                </Field>
                <Field label="Profile created by" htmlFor="pf-profile_for" error={errors.profile_for}>
                  <select id="pf-profile_for" {...reg('profile_for')} className={selectClass}>
                    {Object.entries(PROFILE_FOR_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Gender" htmlFor="pf-gender" required error={errors.gender}>
                  <select id="pf-gender" {...reg('gender')} className={selectClass}>
                    <option value="">Select gender</option>
                    {GENDER_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Date of birth"
                  htmlFor="pf-date_of_birth"
                  required
                  error={errors.date_of_birth}
                  hint={
                    age != null
                      ? age >= 18
                        ? `Age is calculated automatically: ${age} years.`
                        : `Calculated age: ${age} — profiles must be 18 or older.`
                      : 'Age is calculated automatically from the date of birth.'
                  }
                >
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input id="pf-date_of_birth" type="date" {...reg('date_of_birth')} max={maxDob} min="1900-01-01" className={inputClass + ' pl-10'} />
                  </div>
                </Field>
                <Field label="Height (feet)" htmlFor="pf-height_cm" required error={errors.height_cm}>
                  <select id="pf-height_cm" {...reg('height_cm')} className={selectClass}>
                    <option value="">Select height</option>
                    {heightOptions(values.height_cm).map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Marital status" htmlFor="pf-marital_status" required error={errors.marital_status}>
                  <select id="pf-marital_status" {...reg('marital_status')} className={selectClass}>
                    <option value="">Select marital status</option>
                    {MARITAL_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="border-t border-border/60 pt-5">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-bold text-foreground">Location</h3>
                    <p className="text-xs text-muted-foreground">State and city are required before publishing.</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Country" htmlFor="pf-loc_country" error={errors.loc_country}>
                    <input id="pf-loc_country" type="text" {...reg('loc_country')} className={inputClass} placeholder="India" maxLength={64} />
                  </Field>
                  <Field label="State" htmlFor="pf-loc_state" required error={errors.loc_state}>
                    <input id="pf-loc_state" type="text" {...reg('loc_state')} className={inputClass} placeholder="e.g. Telangana" maxLength={80} />
                  </Field>
                  <Field label="City" htmlFor="pf-loc_city" required error={errors.loc_city}>
                    <input id="pf-loc_city" type="text" {...reg('loc_city')} className={inputClass} placeholder="e.g. Hyderabad" maxLength={80} />
                  </Field>
                </div>
              </div>

              <div className="border-t border-border/60 pt-5">
                <Field
                  label="About the profile"
                  htmlFor="pf-about"
                  error={errors.about}
                  hint="Optional — a short introduction that helps families understand the candidate. Up to 2,000 characters."
                >
                  <textarea
                    id="pf-about"
                    {...reg('about')}
                    rows={4}
                    className={textareaClass}
                    maxLength={2000}
                    placeholder="e.g. Warm, family-oriented software professional who enjoys music, cooking and travel."
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {/* STEP 1 — EDUCATION & CAREER */}
          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-bold text-foreground">Education</h3>
                    <p className="text-xs text-muted-foreground">Highest education is required before publishing.</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Highest education" htmlFor="pf-edu_highest_education" required error={errors.edu_highest_education}>
                    <select id="pf-edu_highest_education" {...reg('edu_highest_education')} className={selectClass}>
                      <option value="">Select highest education</option>
                      {withCurrentOption(EDUCATION_SUGGESTIONS, values.edu_highest_education).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Field of study" htmlFor="pf-edu_field_of_study" error={errors.edu_field_of_study}>
                    <input id="pf-edu_field_of_study" type="text" {...reg('edu_field_of_study')} className={inputClass} placeholder="e.g. Computer Science" maxLength={96} />
                  </Field>
                  <Field label="Institution / college" htmlFor="pf-edu_institution" error={errors.edu_institution} className="sm:col-span-2">
                    <input id="pf-edu_institution" type="text" {...reg('edu_institution')} className={inputClass} placeholder="e.g. JNTU Hyderabad" maxLength={120} />
                  </Field>
                </div>
              </div>

              <div className="border-t border-border/60 pt-5">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-bold text-foreground">Career</h3>
                    <p className="text-xs text-muted-foreground">Work details help match the profile with suitable candidates.</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Occupation" htmlFor="pf-occ_occupation" error={errors.occ_occupation}>
                    <input id="pf-occ_occupation" type="text" {...reg('occ_occupation')} className={inputClass} placeholder="e.g. Software Engineer" maxLength={96} />
                  </Field>
                  <Field label="Employer / company" htmlFor="pf-occ_employer" error={errors.occ_employer}>
                    <input id="pf-occ_employer" type="text" {...reg('occ_employer')} className={inputClass} placeholder="e.g. Infosys" maxLength={120} />
                  </Field>
                  <Field label="Employment type" htmlFor="pf-occ_employment_type" error={errors.occ_employment_type}>
                    <select id="pf-occ_employment_type" {...reg('occ_employment_type')} className={selectClass}>
                      {EMPLOYMENT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </Field>
                  <div className="hidden sm:block" />
                  <Field
                    label="Annual income — minimum (₹)"
                    htmlFor="pf-occ_income_min"
                    error={errors.occ_income_min}
                    hint="Optional. Enter the gross annual income in INR."
                  >
                    <div className="relative">
                      <Wallet className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input id="pf-occ_income_min" type="number" inputMode="numeric" min={0} step={1000} {...reg('occ_income_min')} className={inputClass + ' pl-10'} placeholder="e.g. 600000" />
                    </div>
                  </Field>
                  <Field label="Annual income — maximum (₹)" htmlFor="pf-occ_income_max" error={errors.occ_income_max}>
                    <div className="relative">
                      <Wallet className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input id="pf-occ_income_max" type="number" inputMode="numeric" min={0} step={1000} {...reg('occ_income_max')} className={inputClass + ' pl-10'} placeholder="e.g. 1200000" />
                    </div>
                  </Field>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-[#FBF8FC] p-3.5 sm:col-span-2">
                    <input type="checkbox" {...reg('show_income')} className="mt-0.5 h-4 w-4 accent-[#49264F]" />
                    <span>
                      <span className="block text-sm font-semibold text-foreground">Show annual income on the profile</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                        When hidden, the income range is stored for matching but not shown on the profile.
                      </span>
                    </span>
                  </label>
                </div>
              </div>
            </div>
          ) : null}

          {/* STEP 2 — FAMILY DETAILS */}
          {step === 2 ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Family type" htmlFor="pf-fam_family_type" error={errors.fam_family_type}>
                  <select id="pf-fam_family_type" {...reg('fam_family_type')} className={selectClass}>
                    {FAMILY_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Family status" htmlFor="pf-fam_family_status" error={errors.fam_family_status}>
                  <select id="pf-fam_family_status" {...reg('fam_family_status')} className={selectClass}>
                    {FAMILY_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Father's occupation" htmlFor="pf-fam_father_occupation" error={errors.fam_father_occupation}>
                  <input id="pf-fam_father_occupation" type="text" {...reg('fam_father_occupation')} className={inputClass} placeholder="e.g. Retired Bank Manager" maxLength={96} />
                </Field>
                <Field label="Mother's occupation" htmlFor="pf-fam_mother_occupation" error={errors.fam_mother_occupation}>
                  <input id="pf-fam_mother_occupation" type="text" {...reg('fam_mother_occupation')} className={inputClass} placeholder="e.g. Homemaker / Teacher" maxLength={96} />
                </Field>
                <Field label="Brothers" htmlFor="pf-fam_brothers" error={errors.fam_brothers} hint="Number of brothers — enter 0 if none.">
                  <input id="pf-fam_brothers" type="number" inputMode="numeric" min={0} step={1} {...reg('fam_brothers')} className={inputClass} placeholder="0" />
                </Field>
                <Field label="Sisters" htmlFor="pf-fam_sisters" error={errors.fam_sisters} hint="Number of sisters — enter 0 if none.">
                  <input id="pf-fam_sisters" type="number" inputMode="numeric" min={0} step={1} {...reg('fam_sisters')} className={inputClass} placeholder="0" />
                </Field>
                <Field
                  label="Family location"
                  htmlFor="pf-family_location"
                  error={errors.family_location}
                  hint="Optional — where the family currently lives, e.g. Hyderabad, Telangana."
                  className="sm:col-span-2"
                >
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input id="pf-family_location" type="text" {...reg('family_location')} className={inputClass + ' pl-10'} placeholder="e.g. Vijayawada, Andhra Pradesh" maxLength={160} />
                  </div>
                </Field>
              </div>
            </div>
          ) : null}

          {/* STEP 3 — COMMUNITY & HOROSCOPE */}
          {step === 3 ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Religion" htmlFor="pf-rel_religion" required error={errors.rel_religion}>
                  <select id="pf-rel_religion" {...reg('rel_religion')} className={selectClass}>
                    <option value="">Select religion</option>
                    {withCurrentOption(RELIGION_SUGGESTIONS, values.rel_religion).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Mother tongue" htmlFor="pf-mother_tongue" error={errors.mother_tongue}>
                  <select id="pf-mother_tongue" {...reg('mother_tongue')} className={selectClass}>
                    <option value="">Select mother tongue</option>
                    {withCurrentOption(LANGUAGE_SUGGESTIONS, values.mother_tongue).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Caste / Community" htmlFor="pf-rel_community" error={errors.rel_community}>
                  <select id="pf-rel_community" {...reg('rel_community')} className={selectClass}>
                    <option value="">Select community</option>
                    {withCurrentOption(COMMUNITY_SUGGESTIONS, values.rel_community).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Sub-caste" htmlFor="pf-rel_sub_community" error={errors.rel_sub_community}>
                  <input id="pf-rel_sub_community" type="text" {...reg('rel_sub_community')} className={inputClass} placeholder="Optional" maxLength={80} autoComplete="off" />
                </Field>
                <Field label="Raasi (Moon sign)" htmlFor="pf-rel_raasi" error={errors.rel_raasi}>
                  <select id="pf-rel_raasi" {...reg('rel_raasi')} className={selectClass}>
                    <option value="">Select raasi</option>
                    {withCurrentOption(RAASI_SUGGESTIONS, values.rel_raasi).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Nakshatram (Star)" htmlFor="pf-rel_star" error={errors.rel_star}>
                  <select id="pf-rel_star" {...reg('rel_star')} className={selectClass}>
                    <option value="">Select star</option>
                    {withCurrentOption(STAR_SUGGESTIONS, values.rel_star).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Gothram" htmlFor="pf-rel_gothram" error={errors.rel_gothram}>
                  <input id="pf-rel_gothram" type="text" {...reg('rel_gothram')} className={inputClass} placeholder="Optional" maxLength={64} autoComplete="off" />
                </Field>
                <Field label="Manglik status" htmlFor="pf-rel_manglik_status" error={errors.rel_manglik_status}>
                  <select id="pf-rel_manglik_status" {...reg('rel_manglik_status')} className={selectClass}>
                    <option value="">Select Manglik status</option>
                    {MANGLIK_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Horoscope details"
                  htmlFor="pf-horoscope_notes"
                  error={errors.horoscope_notes}
                  hint="Optional — birth time, birth place, dosha notes or other horoscope details. Up to 1,000 characters."
                  className="sm:col-span-2"
                >
                  <textarea
                    id="pf-horoscope_notes"
                    {...reg('horoscope_notes')}
                    rows={3}
                    className={textareaClass}
                    maxLength={1000}
                    placeholder="e.g. Born at 6:40 AM in Hyderabad. Jathakam available on request."
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {/* STEP 4 — PARTNER PREFERENCES */}
          {step === 4 ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Minimum age" htmlFor="pf-pref_min_age" error={errors.pref_min_age}>
                  <input id="pf-pref_min_age" type="number" inputMode="numeric" min={18} max={80} step={1} {...reg('pref_min_age')} className={inputClass} placeholder="21" />
                </Field>
                <Field label="Maximum age" htmlFor="pf-pref_max_age" error={errors.pref_max_age}>
                  <input id="pf-pref_max_age" type="number" inputMode="numeric" min={18} max={80} step={1} {...reg('pref_max_age')} className={inputClass} placeholder="40" />
                </Field>
                <div className="hidden lg:block" aria-hidden="true" />
                <Field label="Minimum height (feet)" htmlFor="pf-pref_min_height_cm" error={errors.pref_min_height_cm} hint="Optional — leave blank for no minimum.">
                  <select id="pf-pref_min_height_cm" {...reg('pref_min_height_cm')} className={selectClass}>
                    <option value="">No minimum</option>
                    {heightOptions(values.pref_min_height_cm).map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Maximum height (feet)" htmlFor="pf-pref_max_height_cm" error={errors.pref_max_height_cm} hint="Optional — leave blank for no maximum.">
                  <select id="pf-pref_max_height_cm" {...reg('pref_max_height_cm')} className={selectClass}>
                    <option value="">No maximum</option>
                    {heightOptions(values.pref_max_height_cm).map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </Field>
                <div className="hidden lg:block" aria-hidden="true" />
                <Field label="Minimum annual income (₹)" htmlFor="pf-pref_min_income" error={errors.pref_min_income} hint="Optional.">
                  <input id="pf-pref_min_income" type="number" inputMode="numeric" min={0} step={1000} {...reg('pref_min_income')} className={inputClass} placeholder="e.g. 400000" />
                </Field>
                <Field label="Maximum annual income (₹)" htmlFor="pf-pref_max_income" error={errors.pref_max_income} hint="Optional.">
                  <input id="pf-pref_max_income" type="number" inputMode="numeric" min={0} step={1000} {...reg('pref_max_income')} className={inputClass} placeholder="e.g. 2000000" />
                </Field>
              </div>

              <div className="border-t border-border/60 pt-5">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Heart className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-bold text-foreground">Preferred partner details</h3>
                    <p className="text-xs text-muted-foreground">Optional. Separate multiple values with a comma.</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <ListField name="pref_religions" label="Preferred religions" value={values.pref_religions} error={errors.pref_religions} placeholder="e.g. Hindu, Sikh" onChange={(next) => { setValue('pref_religions', next, { shouldDirty: true }); clearError('pref_religions') }} />
                  <ListField name="pref_communities" label="Preferred communities / castes" value={values.pref_communities} error={errors.pref_communities} placeholder="e.g. Kamma, Reddy" onChange={(next) => { setValue('pref_communities', next, { shouldDirty: true }); clearError('pref_communities') }} />
                  <ListField name="pref_mother_tongues" label="Preferred mother tongues" value={values.pref_mother_tongues} error={errors.pref_mother_tongues} placeholder="e.g. Telugu, English" onChange={(next) => { setValue('pref_mother_tongues', next, { shouldDirty: true }); clearError('pref_mother_tongues') }} />
                  <ListField name="pref_educations" label="Preferred education" value={values.pref_educations} error={errors.pref_educations} placeholder="e.g. B.Tech, MBA" onChange={(next) => { setValue('pref_educations', next, { shouldDirty: true }); clearError('pref_educations') }} />
                  <ListField name="pref_occupations" label="Preferred occupations" value={values.pref_occupations} error={errors.pref_occupations} placeholder="e.g. Software Engineer, Doctor" onChange={(next) => { setValue('pref_occupations', next, { shouldDirty: true }); clearError('pref_occupations') }} />
                  <ListField name="pref_cities" label="Preferred cities" value={values.pref_cities} error={errors.pref_cities} placeholder="e.g. Hyderabad, Bengaluru" onChange={(next) => { setValue('pref_cities', next, { shouldDirty: true }); clearError('pref_cities') }} />
                  <ListField name="pref_states" label="Preferred states" value={values.pref_states} error={errors.pref_states} placeholder="e.g. Telangana, Andhra Pradesh" onChange={(next) => { setValue('pref_states', next, { shouldDirty: true }); clearError('pref_states') }} />
                  <ChipMultiSelect
                    name="pref_marital_statuses"
                    label="Acceptable marital statuses"
                    hint="Leave blank to accept any marital status."
                    value={values.pref_marital_statuses}
                    error={errors.pref_marital_statuses}
                    options={MARITAL_OPTIONS}
                    onChange={(next) => { setValue('pref_marital_statuses', next, { shouldDirty: true }); clearError('pref_marital_statuses') }}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* STEP 5 — PHOTOS & CONTACT */}
          {step === 5 ? (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                      <Images className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-bold text-foreground">Profile photos</h3>
                      <p className="text-xs text-muted-foreground">Up to {MAX_PHOTOS} photos · JPG, PNG or WebP · max 5 MB each</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-border/60 bg-[#FBF8FC] px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                    {photoCount}/{MAX_PHOTOS} added
                  </span>
                </div>

                {isEdit ? (
                  <PhotoManager profileId={editId as string} photos={serverPhotos} onChanged={handlePhotosChanged} />
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {pendingPhotos.map((item) => (
                        <div
                          key={item.key}
                          className={cn(
                            'group relative overflow-hidden rounded-2xl border bg-muted',
                            item.isPrimary ? 'border-primary ring-2 ring-primary/20' : 'border-border/70'
                          )}
                        >
                          <div className="aspect-[4/5]">
                            <img src={item.preview} alt={item.file.name} className="h-full w-full object-cover object-top" />
                          </div>
                          {item.isPrimary ? (
                            <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                              Primary
                            </span>
                          ) : null}
                          {item.isPrivate ? (
                            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#2A1733]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                              <EyeOff className="h-3 w-3" /> Private
                            </span>
                          ) : null}
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-gradient-to-t from-[#1d1424]/90 via-[#1d1424]/50 to-transparent p-2 pt-8">
                            {!item.isPrimary ? (
                              <button
                                type="button"
                                onClick={() => setPrimaryPending(item.key)}
                                title="Make primary photo"
                                aria-label={`Make ${item.file.name} the primary photo`}
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-primary shadow transition hover:bg-white"
                              >
                                <Star className="h-4 w-4" />
                              </button>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => togglePendingPrivate(item.key)}
                              title={item.isPrivate ? 'Make visible in discovery' : 'Hide photo as private'}
                              aria-label={item.isPrivate ? `Make ${item.file.name} visible` : `Mark ${item.file.name} private`}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-foreground shadow transition hover:bg-white"
                            >
                              {item.isPrivate ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => removePending(item.key)}
                              title="Remove photo"
                              aria-label={`Remove ${item.file.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-destructive shadow transition hover:bg-white"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {pendingPhotos.length < MAX_PHOTOS ? (
                        <button
                          type="button"
                          onClick={() => pendingInputRef.current?.click()}
                          className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-[#FBF8FC] p-3 text-center text-muted-foreground transition hover:border-primary/50 hover:bg-secondary/30 hover:text-primary"
                        >
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary shadow-sm">
                            <ImagePlus className="h-5 w-5" />
                          </span>
                          <span className="text-xs font-semibold">Add photos</span>
                          <span className="text-[10px] leading-snug">JPG, PNG, WebP · up to 5 MB each</span>
                        </button>
                      ) : null}
                    </div>
                    <input
                      ref={pendingInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      onChange={handlePendingFiles}
                    />
                    <p className="mt-3 flex items-start gap-2 rounded-2xl border border-border/60 bg-[#FBF8FC] px-3.5 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
                      Photos are uploaded when you save the draft or publish. The primary photo appears on profile cards and in
                      discovery; private photos stay hidden from public view.
                    </p>
                  </>
                )}
              </div>

              <div className="border-t border-border/60 pt-5">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-bold text-foreground">Contact & privacy</h3>
                    <p className="text-xs text-muted-foreground">Contact numbers are shown to members only when contact visibility is on.</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Contact number" htmlFor="pf-contact_number" error={errors.contact_number} hint="Recommended. The number members use to reach this profile.">
                    <input id="pf-contact_number" type="tel" inputMode="tel" {...reg('contact_number')} className={inputClass} placeholder="e.g. 9876543210" maxLength={20} autoComplete="off" />
                  </Field>
                  <Field label="WhatsApp number" htmlFor="pf-whatsapp_number" error={errors.whatsapp_number} hint="Optional — leave blank if WhatsApp is the same as the contact number.">
                    <input id="pf-whatsapp_number" type="tel" inputMode="tel" {...reg('whatsapp_number')} className={inputClass} placeholder="e.g. 9876543210" maxLength={20} autoComplete="off" />
                  </Field>
                </div>

                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-[#FBF8FC] p-4">
                  <input type="checkbox" {...reg('hide_contact')} className="mt-0.5 h-4 w-4 accent-[#49264F]" />
                  <span>
                    <span className="block text-sm font-semibold text-foreground">Hide contact number from public discovery</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      Recommended. Members can still send an interest for this profile, and you always see the contact details
                      here in the partner portal.
                    </span>
                  </span>
                </label>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Profile visibility"
                    htmlFor="pf-visibility"
                    error={errors.visibility}
                    hint="Hidden profiles are never shown in discovery but stay in your catalogue and can be made public anytime."
                  >
                    <select id="pf-visibility" {...reg('visibility')} className={selectClass}>
                      <option value="public">Public — discoverable by members</option>
                      <option value="hidden">Hidden — removed from discovery</option>
                    </select>
                  </Field>
                </div>

                <p className="mt-4 flex items-start gap-2 rounded-2xl border border-border/60 bg-[#FBF8FC] px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
                  Publishing makes the profile eligible for public discovery and business stories, subject to your plan's
                  active-profile limit. Locking or unpublishing is managed anytime from My Profiles.
                </p>
              </div>
            </div>
          ) : null}

          {/* Step footer navigation */}
          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border/60 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              className="h-11 justify-center text-muted-foreground sm:justify-start"
              onClick={goBack}
              disabled={step === 0 || busy}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <div className="flex flex-col gap-2 sm:flex-row">
              {step < STEPS.length - 1 ? (
                <Button type="button" className="h-11 px-5" onClick={goNext} disabled={busy}>
                  Next: {STEPS[step + 1].short} <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 border-border px-4 text-foreground"
                    onClick={() => setPreviewOpen(true)}
                    disabled={busy}
                  >
                    <Eye className="h-4 w-4" /> Preview Profile
                  </Button>
                  <Button type="button" className="h-11 px-5" onClick={handlePublish} disabled={busy}>
                    {action === 'publish' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Publish Profile
                  </Button>
                </>
              )}
            </div>
          </div>
        </form>

        {/* Right rail */}
        <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
          <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base font-bold text-foreground">Publish readiness</h3>
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-bold',
                  missingCount === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                )}
              >
                {missingCount === 0 ? 'Ready' : `${missingCount} to go`}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Drafts can be saved incomplete. All items below are required before publishing.
            </p>
            <ul className="mt-4 space-y-1.5">
              {readiness.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setErrors({})
                      setStep(item.step)
                      if (item.step !== step) scrollToTop()
                      else focusField(item.label === 'State & city' ? 'loc_state' : item.label === 'Religion' ? 'rel_religion' : item.label === 'Education' ? 'edu_highest_education' : item.label === 'Full name' ? 'full_name' : item.label === 'Gender' ? 'gender' : item.label === 'Date of birth (18+)' ? 'date_of_birth' : item.label === 'Height' ? 'height_cm' : 'marital_status')
                    }}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition',
                      item.ok ? 'text-foreground/80 hover:bg-[#FBF8FC]' : 'text-amber-800 hover:bg-amber-50'
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {item.ok ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                      )}
                      <span className="min-w-0">
                        <span className="block">{item.label}</span>
                        {item.ok && item.value ? (
                          <span className="block truncate text-[11px] font-normal text-muted-foreground">{item.value}</span>
                        ) : null}
                      </span>
                    </span>
                    {!item.ok ? <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-amber-700">Add</span> : null}
                  </button>
                </li>
              ))}
            </ul>
            {missingCount === 0 ? (
              <Button type="button" className="mt-4 h-10 w-full" onClick={() => void handlePublish()} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {isEdit ? 'Publish profile' : 'Create profile'}
              </Button>
            ) : null}
            <p className="mt-3 flex items-start gap-1.5 border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
              <Images className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
              {photoCount === 0
                ? 'No photos added yet — profiles with a clear primary photo get more genuine enquiries.'
                : `${photoCount} of ${MAX_PHOTOS} photos added. ${isEdit ? 'Manage them in the Photos step.' : 'They upload when you save.'}`}
            </p>
          </section>

          <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-foreground">
              <Sparkles className="h-4 w-4 text-[#B8860B]" /> Publishing tips
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Only active, unlocked, public profiles appear in member discovery and business stories.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Active profiles use a slot from your plan. If the limit is reached, unpublish one of your active profiles.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Your business logo and name are co-branded on the public profile, always with “Powered by PelliJodi”.
              </li>
            </ul>
          </section>
        </aside>
      </div>

      {/* Prefilled biodata details modal (auto-opens after import) */}
      <Modal
        open={importDetailsOpen}
        onOpenChange={setImportDetailsOpen}
        title="Review & edit extracted details"
        description={`${importedFields.length} field${importedFields.length === 1 ? '' : 's'} prefilled from biodata. Edit anything below, then publish or continue editing the full form.`}
        size="xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className="border-border text-foreground"
              onClick={() => setImportDetailsOpen(false)}
              disabled={busy}
            >
              Continue editing
            </Button>
            <Button type="button" onClick={handlePublishFromPopup} disabled={busy}>
              {action === 'publish' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Publish Profile
            </Button>
          </>
        }
      >
        {(() => {
          const extraRequiredKeys = popupRequiredFields
          const missingList = missingForPublish(values)

          return (
            <div className="space-y-5">
              {missingList.length === 0 ? (
                <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  All required details are filled — ready to publish!
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    Still needed to publish:{' '}
                    <span className="font-semibold">{missingList.map((m) => m.label).join(', ')}</span>.
                  </span>
                </div>
              )}

              {extraRequiredKeys.length > 0 ? (
                <section>
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-amber-800">
                    Required to publish
                  </h3>
                  <div className="grid gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/35 p-3.5 sm:grid-cols-2">
                    {extraRequiredKeys.map((field) => {
                      const val = (values[field] as string | undefined) ?? ''
                      return (
                        <div key={field}>
                          <label
                            htmlFor={`biodata-modal-${field}`}
                            className="mb-1 block text-xs font-semibold text-foreground"
                          >
                            {BIODATA_FIELD_LABELS[field]} <span className="text-destructive">*</span>
                          </label>
                          {renderPopupFieldInput(field, val, (next) => {
                            setValue(field, next as never, { shouldDirty: true, shouldValidate: false })
                            clearError(field)
                          })}
                        </div>
                      )
                    })}
                  </div>
                </section>
              ) : null}

              <section>
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Extracted details ({importedFields.length})
                </h3>
                {importedFields.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No fields were prefilled from biodata.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {importedFields.map((item) => {
                      const val = (values[item.field] as string | undefined) ?? item.value
                      return (
                        <div
                          key={item.field}
                          className={cn(
                            (item.field === 'about' || item.field === 'horoscope_notes') && 'sm:col-span-2'
                          )}
                        >
                          <label
                            htmlFor={`biodata-modal-${item.field}`}
                            className="mb-1 block text-xs font-semibold text-foreground"
                          >
                            {item.label}
                          </label>
                          {renderPopupFieldInput(item.field, val, (next) => updateImportedField(item.field, next))}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            </div>
          )
        })()}
      </Modal>

      <Modal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title="Profile preview"
        description="This is how the profile is represented, with your business branding and privacy settings applied."
        size="xl"
        footer={
          <>
            <Button type="button" variant="outline" className="border-border text-foreground" onClick={() => setPreviewOpen(false)}>
              Back to editing
            </Button>
            <Button
              type="button"
              onClick={() => {
                setPreviewOpen(false)
                void handlePublish()
              }}
              disabled={busy}
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Publish Profile
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {previewMissing.length ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Still needed before publishing: <span className="font-semibold">{previewMissing.map((item) => item.label).join(', ')}</span>. You can keep editing and save as draft anytime.
              </span>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs leading-relaxed text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>All required details are complete. This profile is ready to publish, subject to your plan's active profile limit.</span>
            </div>
          )}
          <ProfilePreview profile={previewModel} showCoBrand />
        </div>
      </Modal>
    </div>
  )
}
