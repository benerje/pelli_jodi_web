import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, Check, X, FileText, Loader2, Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { profileSchema, STEPS, TOTAL_STEPS, type ProfileFormValues } from '@/schemas/profile'
import { createProfile, uploadPhoto } from '@/services/api/profiles'
import { useSessionStore } from '@/store/sessionStore'
import { formatHeightFeet, heightOptions } from '@/lib/height'

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
    </div>
  )
}

const inputClass = 'h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'

export default function CreateProfilePage() {
  const navigate = useNavigate()
  const setSession = useSessionStore((s) => s.setSession)
  const session = useSessionStore()
  const [step, setStep] = useState(0)
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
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

  const { register, handleSubmit, trigger, watch, formState: { errors } } = form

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
    const ok = await trigger()
    if (ok) setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1))
  }
  const prev = () => setStep((s) => Math.max(s - 1, 0))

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
      const profile = await createProfile(payload)
      // upload photos
      for (const photo of photos) {
        try { await uploadPhoto(photo) } catch { /* ignore */ }
      }
      setSuccess(profile.id)
      setSession({ userId: session.userId!, profileId: profile.id, profileComplete: profile.status === 'active' })
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-3xl border border-border/60 bg-card p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
            <Check className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-foreground">Profile created!</h1>
          <p className="mt-2 text-muted-foreground">Your profile ID: <span className="font-mono font-semibold text-primary">{success}</span></p>
          <Button className="mt-6 w-full" onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </div>
      </div>
    )
  }

  const progress = ((step + 1) / TOTAL_STEPS) * 100

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" aria-label="Go to dashboard" className="inline-flex items-center">
            <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-9 w-auto" />
          </Link>
          <div className="text-sm text-muted-foreground">Step {step + 1} of {TOTAL_STEPS}</div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Progress */}
        <div className="mb-6">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-2 text-xs text-muted-foreground">{STEPS[step]}</div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit as any)} className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm sm:p-8">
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
                  <Field label="Full name" required><input {...register('full_name')} className={inputClass} placeholder="As per government ID" /></Field>
                  {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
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
                    <Field label="Gender" required>
                      <select {...register('gender')} className={inputClass}>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Date of birth" required><input {...register('date_of_birth')} type="date" className={inputClass} /></Field>
                    <Field label="Height (feet)" required>
                      <select {...register('height_cm')} className={inputClass}>
                        <option value="">Select height</option>
                        {heightOptions(watch('height_cm')).map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  {errors.date_of_birth && <p className="text-xs text-destructive">{errors.date_of_birth.message}</p>}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Marital status" required>
                      <select {...register('marital_status')} className={inputClass}>
                        <option value="never_married">Never Married</option>
                        <option value="divorced">Divorced</option>
                        <option value="widowed">Widowed</option>
                        <option value="awaiting_divorce">Awaiting Divorce</option>
                      </select>
                    </Field>
                    <Field label="Mother tongue" required><input {...register('mother_tongue')} className={inputClass} placeholder="e.g. Telugu" /></Field>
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
                    <Field label="Country"><input {...register('loc_country')} className={inputClass} /></Field>
                    <Field label="State"><input {...register('loc_state')} className={inputClass} /></Field>
                    <Field label="City"><input {...register('loc_city')} className={inputClass} /></Field>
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
