import { useEffect, useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, X, FileText, Loader2, Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { profileSchema, STEPS, TOTAL_STEPS, type ProfileFormValues } from '@/schemas/profile'
import { createProfile, getMyProfile, updateProfile, uploadPhoto } from '@/services/api/profiles'
import { useSessionStore } from '@/store/sessionStore'
import { formatHeightFeet, heightOptions } from '@/lib/height'

function Field({ label, children, required, error }: { label: string; children: React.ReactNode; required?: boolean; error?: string }) {
  return (
    <div className="space-y-1.5" data-field-error={error ? 'true' : undefined}>
      <label className="block text-sm font-medium text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}

const inputClass = 'h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'

export default function CreateProfilePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const setSession = useSessionStore((s) => s.setSession)
  const session = useSessionStore()
  const initialStep = Math.min(Math.max(Number(searchParams.get('step') || 0), 0), TOTAL_STEPS - 1)
  const [step, setStep] = useState(initialStep)
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasExistingProfile, setHasExistingProfile] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema) as any,
    defaultValues: {
      full_name: '', profile_for: 'self', gender: 'male', date_of_birth: '', height_cm: 160,
      marital_status: 'never_married', mother_tongue: '', about: '', visibility: 'public',
      photos_private: false, show_income: true, loc_country: 'India', loc_state: '', loc_city: '',
      rel_religion: '', rel_community: '', rel_sub_community: '', rel_gothram: '', rel_star: '', rel_manglik_status: '',
      edu_highest_education: '', edu_field_of_study: '', edu_institution: '',
      occ_occupation: '', occ_employer: '', occ_employment_type: '', occ_income_min: null, occ_income_max: null, occ_currency: 'INR',
      fam_family_type: '', fam_family_status: '', fam_father_occupation: '', fam_mother_occupation: '', fam_brothers: 0, fam_sisters: 0,
      life_diet: '', life_smoking: '', life_drinking: '', life_exercise: '',
      pref_min_age: 21, pref_max_age: 40, pref_min_height_cm: null, pref_max_height_cm: null,
      pref_min_income: null, pref_max_income: null, pref_religions: [], pref_communities: [], pref_mother_tongues: [],
      pref_educations: [], pref_occupations: [], pref_marital_statuses: [], pref_states: [], pref_cities: [],
      horoscope_notes: '',
    },
  })

  const { register, handleSubmit, trigger, watch, reset, formState: { errors } } = form

  useEffect(() => {
    const current = searchParams.get('step')
    if (current !== String(step)) {
      setSearchParams({ step: String(step) }, { replace: true })
    }
  }, [step, searchParams, setSearchParams])

  // NOTE: `reset` from react-hook-form is NOT referentially stable, so it must never be an effect
  // dependency here — otherwise every render re-fetches the profile and wipes what the user typed.
  const prefillStartedRef = useRef(false)
  const resetRef = useRef(reset)
  resetRef.current = reset
  useEffect(() => {
    if (prefillStartedRef.current) return
    let cancelled = false
    ;(async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const p: any = await getMyProfile()
          if (cancelled) return
          if (!p) { prefillStartedRef.current = true; return }
          prefillStartedRef.current = true
          setHasExistingProfile(true)
          resetRef.current({
            full_name: p.full_name || '',
            profile_for: p.profile_for || 'self',
            gender: p.gender || 'male',
            date_of_birth: p.date_of_birth || '',
            height_cm: p.height_cm || 160,
            marital_status: p.marital_status || 'never_married',
            mother_tongue: p.mother_tongue || '',
            about: p.about || '',
            visibility: p.visibility || 'public',
            photos_private: Boolean(p.photos_private),
            show_income: p.show_income !== false,
            loc_country: p.location?.country || 'India',
            loc_state: p.location?.state || '',
            loc_city: p.location?.city || '',
            rel_religion: p.religion?.religion || '',
            rel_community: p.religion?.community || '',
            rel_sub_community: p.religion?.sub_community || '',
            rel_gothram: p.religion?.gothram || '',
            rel_star: p.religion?.star || '',
            rel_manglik_status: p.religion?.manglik_status || '',
            edu_highest_education: p.education?.highest_education || '',
            edu_field_of_study: p.education?.field_of_study || '',
            edu_institution: p.education?.institution || '',
            occ_occupation: p.occupation?.occupation || '',
            occ_employer: p.occupation?.employer || '',
            occ_employment_type: p.occupation?.employment_type || '',
            occ_income_min: p.occupation?.annual_income_min ?? null,
            occ_income_max: p.occupation?.annual_income_max ?? null,
            occ_currency: p.occupation?.currency || 'INR',
            fam_family_type: p.family?.family_type || '',
            fam_family_status: p.family?.family_status || '',
            fam_father_occupation: p.family?.father_occupation || '',
            fam_mother_occupation: p.family?.mother_occupation || '',
            fam_brothers: p.family?.brothers ?? 0,
            fam_sisters: p.family?.sisters ?? 0,
            life_diet: p.lifestyle?.diet || '',
            life_smoking: p.lifestyle?.smoking || '',
            life_drinking: p.lifestyle?.drinking || '',
            life_exercise: p.lifestyle?.exercise || '',
            pref_min_age: p.preferences?.min_age ?? 21,
            pref_max_age: p.preferences?.max_age ?? 40,
            pref_min_height_cm: p.preferences?.min_height_cm ?? null,
            pref_max_height_cm: p.preferences?.max_height_cm ?? null,
            pref_min_income: p.preferences?.min_income ?? null,
            pref_max_income: p.preferences?.max_income ?? null,
            pref_religions: p.preferences?.religions || [],
            pref_communities: p.preferences?.communities || [],
            pref_mother_tongues: p.preferences?.mother_tongues || [],
            pref_educations: p.preferences?.educations || [],
            pref_occupations: p.preferences?.occupations || [],
            pref_marital_statuses: p.preferences?.marital_statuses || [],
            pref_states: p.preferences?.states || [],
            pref_cities: p.preferences?.cities || [],
            horoscope_notes: '',
          })
          return
        } catch {
          if (attempt < 2) await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
        }
      }
      // leave prefillStartedRef false so a remount can retry
    })()
    return () => { cancelled = true }
  }, [])

  const STEP_FIELDS: (keyof ProfileFormValues)[][] = [
    ['full_name', 'profile_for', 'gender', 'date_of_birth', 'height_cm', 'marital_status', 'mother_tongue', 'about', 'visibility'],
    ['rel_religion', 'rel_community', 'rel_sub_community', 'rel_gothram', 'rel_star', 'rel_manglik_status'],
    ['edu_highest_education', 'edu_field_of_study', 'edu_institution', 'occ_occupation', 'occ_employer', 'occ_employment_type', 'occ_income_min', 'occ_income_max', 'occ_currency'],
    ['fam_family_type', 'fam_family_status', 'fam_father_occupation', 'fam_mother_occupation', 'fam_brothers', 'fam_sisters', 'loc_country', 'loc_state', 'loc_city'],
    ['horoscope_notes'],
    ['pref_min_age', 'pref_max_age', 'pref_min_height_cm', 'pref_max_height_cm', 'pref_min_income', 'pref_max_income', 'pref_religions', 'pref_communities', 'pref_mother_tongues', 'pref_educations', 'pref_occupations', 'pref_marital_statuses', 'pref_states', 'pref_cities'],
    [],
    [],
  ]

  const firstInvalidStep = (errs: Record<string, any>) => {
    const keys = Object.keys(errs)
    for (let i = 0; i < STEP_FIELDS.length; i++) {
      if (STEP_FIELDS[i].some((f) => keys.includes(f as string))) return i
    }
    return null
  }

  const scrollToFirstError = () => {
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-field-error="true"]') as HTMLElement | null
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      const input = el?.querySelector('input,select,textarea') as HTMLElement | null
      input?.focus?.()
    })
  }

  const handlePhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    const valid = files.filter((f) => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024)
    setPhotos((prev) => [...prev, ...valid])
    valid.forEach((f) => {
      const reader = new FileReader()
      reader.onload = () => setPhotoPreviews((prev) => [...prev, reader.result as string])
      reader.readAsDataURL(f)
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx))
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  const next = async () => {
    const fields = STEP_FIELDS[step]
    // Only validate the fields that belong to this step. Steps without inputs (e.g. Photos) pass
    // straight through; full validation happens on final submit, which jumps to the offending step.
    const ok = fields && fields.length > 0 ? await trigger(fields as any) : true
    if (ok) {
      setError(null)
      setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1))
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setError('Please fill the highlighted mandatory fields before continuing.')
    scrollToFirstError()
  }
  const prev = () => { setError(null); setStep((s) => Math.max(s - 1, 0)) }

  const onSubmit = async (values: ProfileFormValues) => {
    setSubmitting(true)
    setError(null)
    try {
      const payload: any = {
        full_name: values.full_name,
        profile_for: values.profile_for,
        gender: values.gender,
        date_of_birth: values.date_of_birth,
        height_cm: values.height_cm,
        marital_status: values.marital_status,
        mother_tongue: values.mother_tongue,
        about: values.about || values.horoscope_notes || undefined,
        visibility: values.visibility,
        photos_private: values.photos_private,
        show_income: values.show_income,
        location: { country: values.loc_country, state: values.loc_state, city: values.loc_city },
        religion: {
          religion: values.rel_religion,
          community: values.rel_community,
          sub_community: values.rel_sub_community,
          gothram: values.rel_gothram,
          star: values.rel_star,
          manglik_status: values.rel_manglik_status,
        },
        education: {
          highest_education: values.edu_highest_education,
          field_of_study: values.edu_field_of_study,
          institution: values.edu_institution,
        },
        occupation: {
          occupation: values.occ_occupation,
          employer: values.occ_employer,
          employment_type: values.occ_employment_type,
          annual_income_min: values.occ_income_min,
          annual_income_max: values.occ_income_max,
          currency: values.occ_currency,
        },
        family: {
          family_type: values.fam_family_type,
          family_status: values.fam_family_status,
          father_occupation: values.fam_father_occupation,
          mother_occupation: values.fam_mother_occupation,
          brothers: values.fam_brothers,
          sisters: values.fam_sisters,
        },
        lifestyle: {
          diet: values.life_diet,
          smoking: values.life_smoking,
          drinking: values.life_drinking,
          exercise: values.life_exercise,
        },
        preferences: {
          min_age: values.pref_min_age,
          max_age: values.pref_max_age,
          min_height_cm: values.pref_min_height_cm,
          max_height_cm: values.pref_max_height_cm,
          min_income: values.pref_min_income,
          max_income: values.pref_max_income,
          religions: values.pref_religions,
          communities: values.pref_communities,
          mother_tongues: values.pref_mother_tongues,
          educations: values.pref_educations,
          occupations: values.pref_occupations,
          marital_statuses: values.pref_marital_statuses,
          states: values.pref_states,
          cities: values.pref_cities,
        },
      }
      const profile = hasExistingProfile ? await updateProfile(payload) : await createProfile(payload)
      // upload photos
      for (const photo of photos) {
        try { await uploadPhoto(photo) } catch { /* ignore */ }
      }
      setSession({ userId: session.userId!, profileId: profile.id, profileComplete: profile.status === 'active' })
      navigate('/dashboard', { replace: true })
      return
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const progress = ((step + 1) / TOTAL_STEPS) * 100

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h1 className="font-serif text-xl font-bold text-foreground sm:text-2xl">{hasExistingProfile ? 'Complete your profile' : 'Create your profile'}</h1>
          <div className="shrink-0 text-xs font-medium text-muted-foreground">{Math.round(progress)}%</div>
        </div>

        {error && (
          <button type="button" onClick={scrollToFirstError} className="mb-4 w-full rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-left text-sm text-destructive">
            {error} <span className="underline">Show field</span>
          </button>
        )}

        <form onSubmit={handleSubmit(onSubmit as any, (errs) => {
          const targetStep = firstInvalidStep(errs as any)
          if (targetStep !== null) setStep(targetStep)
          setError('Please fill the highlighted mandatory fields before submitting.')
          setTimeout(scrollToFirstError, 50)
        })} className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {STEPS.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => { setError(null); setStep(i) }}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    i === step
                      ? 'border-primary bg-primary/10 text-primary'
                      : i < step
                        ? 'border-green-200 bg-green-50 text-green-700'
                        : 'border-border bg-white text-muted-foreground hover:border-primary/30 hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {step === 0 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Basic Information</h2>
                  <Field label="Full name" required error={errors.full_name?.message as string | undefined}><input {...register('full_name')} className={inputClass + (errors.full_name ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')} placeholder="As per government ID" /></Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Profile for" required>
                      <select {...register('profile_for')} className={inputClass}>
                        <option value="self">Myself</option>
                        <option value="son">Son</option>
                        <option value="daughter">Daughter</option>
                        <option value="sibling">Sibling</option>
                        <option value="relative">Relative</option>
                      </select>
                    </Field>
                    <Field label="Gender" required error={errors.gender?.message as string | undefined}>
                      <select {...register('gender')} className={inputClass + (errors.gender ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')}>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Date of birth" required error={errors.date_of_birth?.message as string | undefined}><input {...register('date_of_birth')} type="date" className={inputClass + (errors.date_of_birth ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')} /></Field>
                    <Field label="Height (feet)" required error={errors.height_cm?.message as string | undefined}>
                      <select {...register('height_cm')} className={inputClass + (errors.height_cm ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')}>
                        <option value="">Select height</option>
                        {heightOptions(watch('height_cm')).map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Marital status" required error={errors.marital_status?.message as string | undefined}>
                      <select {...register('marital_status')} className={inputClass + (errors.marital_status ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')}>
                        <option value="never_married">Never Married</option>
                        <option value="divorced">Divorced</option>
                        <option value="widowed">Widowed</option>
                        <option value="awaiting_divorce">Awaiting Divorce</option>
                      </select>
                    </Field>
                    <Field label="Mother tongue" required error={errors.mother_tongue?.message as string | undefined}><input {...register('mother_tongue')} className={inputClass + (errors.mother_tongue ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')} placeholder="e.g. Telugu" /></Field>
                  </div>
                  <Field label="About you"><textarea {...register('about')} className={inputClass + ' h-24 py-2'} placeholder="A short introduction..." /></Field>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Religious & Community Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Religion"><input {...register('rel_religion')} className={inputClass} placeholder="e.g. Hindu" /></Field>
                    <Field label="Community / Caste"><input {...register('rel_community')} className={inputClass} placeholder="e.g. Reddy" /></Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Sub-community"><input {...register('rel_sub_community')} className={inputClass} /></Field>
                    <Field label="Gothram"><input {...register('rel_gothram')} className={inputClass} /></Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Star (Nakshatram)"><input {...register('rel_star')} className={inputClass} placeholder="e.g. Rohini" /></Field>
                    <Field label="Manglik / Dosham status">
                      <select {...register('rel_manglik_status')} className={inputClass}>
                        <option value="">Not specified</option>
                        <option value="no">No</option>
                        <option value="yes">Yes</option>
                        <option value="dont_know">Don't know</option>
                      </select>
                    </Field>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Education & Professional Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Highest education"><input {...register('edu_highest_education')} className={inputClass} placeholder="e.g. B.Tech" /></Field>
                    <Field label="Field of study"><input {...register('edu_field_of_study')} className={inputClass} /></Field>
                  </div>
                  <Field label="Institution / University"><input {...register('edu_institution')} className={inputClass} /></Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Occupation"><input {...register('occ_occupation')} className={inputClass} placeholder="e.g. Software Engineer" /></Field>
                    <Field label="Employment type">
                      <select {...register('occ_employment_type')} className={inputClass}>
                        <option value="">Select</option>
                        <option value="private">Private</option>
                        <option value="government">Government</option>
                        <option value="business">Business</option>
                        <option value="self_employed">Self Employed</option>
                      </select>
                    </Field>
                  </div>
                  <Field label="Employer / Company"><input {...register('occ_employer')} className={inputClass} /></Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Annual income (min)"><input {...register('occ_income_min')} type="number" className={inputClass} /></Field>
                    <Field label="Annual income (max)"><input {...register('occ_income_max')} type="number" className={inputClass} /></Field>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" {...register('show_income')} id="show_income" className="h-4 w-4 rounded border-border text-primary" />
                    <label htmlFor="show_income" className="text-sm text-muted-foreground">Show income on profile</label>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Family Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Family type">
                      <select {...register('fam_family_type')} className={inputClass}>
                        <option value="">Select</option>
                        <option value="nuclear">Nuclear</option>
                        <option value="joint">Joint</option>
                      </select>
                    </Field>
                    <Field label="Family status">
                      <select {...register('fam_family_status')} className={inputClass}>
                        <option value="">Select</option>
                        <option value="middle_class">Middle Class</option>
                        <option value="upper_middle">Upper Middle</option>
                        <option value="rich">Rich</option>
                        <option value="affluent">Affluent</option>
                      </select>
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Father's occupation"><input {...register('fam_father_occupation')} className={inputClass} /></Field>
                    <Field label="Mother's occupation"><input {...register('fam_mother_occupation')} className={inputClass} /></Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Brothers"><input {...register('fam_brothers')} type="number" min={0} className={inputClass} /></Field>
                    <Field label="Sisters"><input {...register('fam_sisters')} type="number" min={0} className={inputClass} /></Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Country" error={errors.loc_country?.message as string | undefined}><input {...register('loc_country')} className={inputClass + (errors.loc_country ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')} /></Field>
                    <Field label="State" required error={errors.loc_state?.message as string | undefined}><input {...register('loc_state')} className={inputClass + (errors.loc_state ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')} placeholder="e.g. Telangana" /></Field>
                    <Field label="City" required error={errors.loc_city?.message as string | undefined}><input {...register('loc_city')} className={inputClass + (errors.loc_city ? ' border-destructive focus:border-destructive focus:ring-destructive/20' : '')} placeholder="e.g. Hyderabad" /></Field>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Horoscope Details</h2>
                  <p className="text-sm text-muted-foreground">Star and Manglik status were captured earlier. Add any additional horoscope notes here.</p>
                  <Field label="Birth time (optional)"><input className={inputClass} placeholder="e.g. 10:30 AM" /></Field>
                  <Field label="Birth place (optional)"><input className={inputClass} placeholder="e.g. Hyderabad" /></Field>
                  <Field label="Horoscope notes"><textarea {...register('horoscope_notes')} className={inputClass + ' h-24 py-2'} placeholder="Any additional horoscope details..." /></Field>
                  <div className="rounded-xl border border-dashed border-border/60 bg-muted/30 p-6 text-center">
                    <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">Horoscope PDF upload will be available after profile creation (My Profile → Verification).</p>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Partner Preferences</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Preferred min age"><input {...register('pref_min_age')} type="number" className={inputClass} /></Field>
                    <Field label="Preferred max age"><input {...register('pref_max_age')} type="number" className={inputClass} /></Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Preferred min height (feet)">
                      <select {...register('pref_min_height_cm', { setValueAs: (value) => (value === '' || value == null ? null : Number(value)) })} className={inputClass}>
                        <option value="">No minimum</option>
                        {heightOptions(watch('pref_min_height_cm')).map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Preferred max height (feet)">
                      <select {...register('pref_max_height_cm', { setValueAs: (value) => (value === '' || value == null ? null : Number(value)) })} className={inputClass}>
                        <option value="">No maximum</option>
                        {heightOptions(watch('pref_max_height_cm')).map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Preferred min income"><input {...register('pref_min_income')} type="number" className={inputClass} /></Field>
                    <Field label="Preferred max income"><input {...register('pref_max_income')} type="number" className={inputClass} /></Field>
                  </div>
                  <Field label="Other expectations"><textarea {...register('about')} className={inputClass + ' h-24 py-2'} placeholder="Describe your ideal partner..." /></Field>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Photos & Documents</h2>
                  <p className="text-sm text-muted-foreground">Upload profile photos. You can add more later from My Photographs.</p>
                  <div
                    className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/60 bg-muted/20 p-8 transition hover:border-primary/40"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-10 w-10 text-muted-foreground" />
                    <p className="mt-2 text-sm font-medium text-foreground">Click to select photos</p>
                    <p className="text-xs text-muted-foreground">JPG/PNG, up to 5MB each</p>
                    <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotos} />
                  </div>
                  {photoPreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                      {photoPreviews.map((src, i) => (
                        <div key={i} className="relative aspect-square overflow-hidden rounded-xl">
                          <img src={src} alt="" className="h-full w-full object-cover object-top" />
                          <button
                            type="button"
                            onClick={() => removePhoto(i)}
                            className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <input type="checkbox" {...register('photos_private')} id="photos_private" className="h-4 w-4 rounded border-border text-primary" />
                    <label htmlFor="photos_private" className="text-sm text-muted-foreground">Keep photos private (visible only to approved viewers)</label>
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-2xl font-bold text-foreground">Review & Submit</h2>
                  <p className="text-sm text-muted-foreground">Review your information. You can go back to edit any section.</p>
                  <div className="space-y-3">
                    {[
                      { label: 'Full name', value: watch('full_name') },
                      { label: 'Gender', value: watch('gender') },
                      { label: 'Date of birth', value: watch('date_of_birth') },
                      { label: 'Height', value: formatHeightFeet(watch('height_cm')) },
                      { label: 'Marital status', value: watch('marital_status') },
                      { label: 'Mother tongue', value: watch('mother_tongue') },
                      { label: 'Religion', value: watch('rel_religion') },
                      { label: 'Community', value: watch('rel_community') },
                      { label: 'Occupation', value: watch('occ_occupation') },
                      { label: 'Location', value: `${watch('loc_city')}, ${watch('loc_state')}` },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
                        <span className="text-sm text-muted-foreground">{row.label}</span>
                        <span className="text-sm font-medium text-foreground">{row.value || '—'}</span>
                      </div>
                    ))}
                  </div>
                  {photos.length > 0 && (
                    <p className="text-sm text-muted-foreground">{photos.length} photo(s) will be uploaded.</p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between gap-3">
            <Button type="button" variant="outline" onClick={prev} disabled={step === 0}>
              Previous
            </Button>
            {step < TOTAL_STEPS - 1 ? (
              <Button type="button" onClick={next}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Submit Profile'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
