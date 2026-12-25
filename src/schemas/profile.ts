import { z } from 'zod'

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name').max(120),
  profile_for: z.enum(['self', 'son', 'daughter', 'sibling', 'relative']),
  gender: z.enum(['male', 'female']),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  height_cm: z.coerce.number().min(100).max(250),
  marital_status: z.enum(['never_married', 'divorced', 'widowed', 'awaiting_divorce']),
  mother_tongue: z.string().trim().min(1, 'Required').max(64),
  about: z.string().trim().max(2000).optional().default(''),
  visibility: z.enum(['public', 'hidden']).default('public'),
  photos_private: z.boolean().default(false),
  show_income: z.boolean().default(true),
  // location
  loc_country: z.string().default('India'),
  loc_state: z.string().default(''),
  loc_city: z.string().default(''),
  // religion
  rel_religion: z.string().default(''),
  rel_community: z.string().default(''),
  rel_sub_community: z.string().default(''),
  rel_gothram: z.string().default(''),
  rel_star: z.string().default(''),
  rel_manglik_status: z.string().default(''),
  // education
  edu_highest_education: z.string().default(''),
  edu_field_of_study: z.string().default(''),
  edu_institution: z.string().default(''),
  // career
  occ_occupation: z.string().default(''),
  occ_employer: z.string().default(''),
  occ_employment_type: z.string().default(''),
  occ_income_min: z.coerce.number().nullable().optional(),
  occ_income_max: z.coerce.number().nullable().optional(),
  occ_currency: z.string().default('INR'),
  // family
  fam_family_type: z.string().default(''),
  fam_family_status: z.string().default(''),
  fam_father_occupation: z.string().default(''),
  fam_mother_occupation: z.string().default(''),
  fam_brothers: z.coerce.number().min(0).default(0),
  fam_sisters: z.coerce.number().min(0).default(0),
  // lifestyle
  life_diet: z.string().default(''),
  life_smoking: z.string().default(''),
  life_drinking: z.string().default(''),
  life_exercise: z.string().default(''),
  // preferences
  pref_min_age: z.coerce.number().min(18).max(80).default(21),
  pref_max_age: z.coerce.number().min(18).max(80).default(40),
  pref_min_height_cm: z.coerce.number().nullable().optional(),
  pref_max_height_cm: z.coerce.number().nullable().optional(),
  pref_min_income: z.coerce.number().nullable().optional(),
  pref_max_income: z.coerce.number().nullable().optional(),
  pref_religions: z.array(z.string()).default([]),
  pref_communities: z.array(z.string()).default([]),
  pref_mother_tongues: z.array(z.string()).default([]),
  pref_educations: z.array(z.string()).default([]),
  pref_occupations: z.array(z.string()).default([]),
  pref_marital_statuses: z.array(z.string()).default([]),
  pref_states: z.array(z.string()).default([]),
  pref_cities: z.array(z.string()).default([]),
  // horoscope notes
  horoscope_notes: z.string().max(500).optional().default(''),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
export const STEPS = [
  'Basic Information',
  'Religious & Community',
  'Education & Career',
  'Family Details',
  'Horoscope',
  'Partner Preferences',
  'Photos & Documents',
  'Review & Submit',
] as const
export const TOTAL_STEPS = STEPS.length
