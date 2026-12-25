import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowRight,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, inputClass, selectClass } from '@/components/ui/form'
import { PartnerAuthShell } from '@/components/partner/PartnerAuthShell'
import { useToast } from '@/components/ui/Toast'
import { BUSINESS_TYPES, registerPartner, uploadPartnerLogo } from '@/services/api/partner'
import { savePartnerTokens } from '@/services/storage/partnerTokenStorage'
import { usePartnerStore } from '@/store/partnerStore'

const LICENSE_ACCEPTED = 'You must accept the Terms of Service and Privacy Policy.'

const digitsOnly = (value: string) => value.replace(/\D/g, '')
const validMobile = (value: string) => {
  const digits = digitsOnly(value)
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
  return /^[6-9]\d{9}$/.test(local)
}

const schema = z
  .object({
    business_name: z.string().trim().min(2, 'Enter your registered business name').max(160),
    owner_name: z.string().trim().min(2, 'Enter the owner or contact person name').max(120),
    business_type: z.enum(['marriage_bureau', 'matrimony_broker', 'matchmaking_agency', 'independent_matchmaker']),
    business_location: z.string().trim().min(2, 'Enter your primary service location').max(160),
    email: z.string().trim().email('Enter a valid business email').max(254),
    mobile: z.string().trim().refine(validMobile, 'Enter a valid 10-digit Indian mobile number'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirm_password: z.string().min(1, 'Re-enter your password'),
    terms_accepted: z.boolean().refine((value) => value, LICENSE_ACCEPTED),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })

type FormValues = z.infer<typeof schema>

const ACCEPTED_LOGO = ['image/jpeg', 'image/png', 'image/webp']
const MAX_LOGO_BYTES = 5 * 1024 * 1024

export default function PartnerRegisterPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const setPartner = usePartnerStore((s) => s.setPartner)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview)
    }
  }, [logoPreview])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      business_name: '',
      owner_name: '',
      business_type: 'marriage_bureau',
      business_location: '',
      email: '',
      mobile: '',
      password: '',
      confirm_password: '',
      terms_accepted: false,
    },
  })

  const onLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!ACCEPTED_LOGO.includes(file.type)) {
      toast.error('Upload a JPG, PNG or WebP logo image.')
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      toast.error('Logo must be smaller than 5 MB.')
      return
    }
    if (logoPreview) URL.revokeObjectURL(logoPreview)
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const clearLogo = () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview)
    setLogoFile(null)
    setLogoPreview(null)
  }

  const onSubmit = async (values: FormValues) => {
    setError(null)
    try {
      const result = await registerPartner({
        ...values,
        business_type: values.business_type,
        confirm_password: values.confirm_password,
      })
      await savePartnerTokens({ access: result.access, refresh: result.refresh })
      setPartner(result.partner)
      let partner = result.partner
      let logoWarning = ''
      if (logoFile) {
        try {
          partner = await uploadPartnerLogo(logoFile)
          setPartner(partner)
        } catch (logoError) {
          logoWarning = (logoError as Error).message
        }
      }
      toast.success('Your partner account is ready. The Free plan is active.')
      if (logoWarning) {
        toast.info(`Account created, but the logo upload failed: ${logoWarning}. You can upload it from Business Profile.`)
      }
      navigate('/partner/dashboard', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <PartnerAuthShell
      eyebrow="Become a partner"
      heading="Put your matrimony business in front of the right families."
      subheading="Create a verified business identity, publish curated profiles and manage every enquiry from one premium partner dashboard."
    >
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full border border-[#D9B65A]/40 bg-[#FFF8E6] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A6100]">
          Free to start
        </span>
        <h2 className="mt-4 font-serif text-3xl font-bold text-foreground">Register your business</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Start with the Free plan — 3 profiles, 2 active listings and 100 profile views every month.
        </p>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-xl shadow-[#49264F]/5 sm:p-7">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-4">
            <Field label="Business name" htmlFor="business_name" required error={errors.business_name?.message}>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input id="business_name" {...register('business_name')} className={inputClass + ' pl-10'} placeholder="e.g. Sri Lakshmi Matrimony" autoComplete="organization" />
              </div>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Owner / contact name" htmlFor="owner_name" required error={errors.owner_name?.message}>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input id="owner_name" {...register('owner_name')} className={inputClass + ' pl-10'} placeholder="Full name" autoComplete="name" />
                </div>
              </Field>
              <Field label="Business type" htmlFor="business_type" required error={errors.business_type?.message}>
                <div className="relative">
                  <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <select id="business_type" {...register('business_type')} className={selectClass + ' pl-10'}>
                    {BUSINESS_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>
            </div>

            <Field label="Business location" htmlFor="business_location" required error={errors.business_location?.message}>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input id="business_location" {...register('business_location')} className={inputClass + ' pl-10'} placeholder="City, State (e.g. Hyderabad, Telangana)" />
              </div>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business email" htmlFor="email" required error={errors.email?.message}>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input id="email" {...register('email')} type="email" autoComplete="email" className={inputClass + ' pl-10'} placeholder="bureau@example.com" />
                </div>
              </Field>
              <Field label="Mobile number" htmlFor="mobile" required error={errors.mobile?.message}>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input id="mobile" {...register('mobile')} type="tel" inputMode="numeric" autoComplete="tel" className={inputClass + ' pl-10'} placeholder="9876543210" />
                </div>
              </Field>
            </div>

            <Field label="Business logo" htmlFor="logo-upload" hint="Optional — JPG, PNG or WebP up to 5 MB. A default avatar is used until you upload a logo.">
              {logoPreview ? (
                <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-[#FBF8FC] p-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-white p-1.5">
                    <img src={logoPreview} alt="Business logo preview" className="h-full w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{logoFile?.name}</p>
                    <p className="text-xs text-muted-foreground">Will be uploaded when your account is created.</p>
                  </div>
                  <button
                    type="button"
                    onClick={clearLogo}
                    aria-label="Remove selected logo"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="logo-upload"
                  className="flex cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-[#FBF8FC] px-4 py-4 text-center transition hover:border-primary/50 hover:bg-secondary/30"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary shadow-sm">
                    <ImagePlus className="h-5 w-5" />
                  </span>
                  <span className="text-left">
                    <span className="block text-sm font-semibold text-foreground">Upload business logo</span>
                    <span className="block text-xs text-muted-foreground">Shown on your dashboard, stories and public page</span>
                  </span>
                </label>
              )}
              <input id="logo-upload" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onLogoChange} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Password" htmlFor="password" required error={errors.password?.message}>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="password"
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={inputClass + ' pl-10 pr-11'}
                    placeholder="Minimum 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>
              <Field label="Confirm password" htmlFor="confirm_password" required error={errors.confirm_password?.message}>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="confirm_password"
                    {...register('confirm_password')}
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={inputClass + ' pl-10 pr-11'}
                    placeholder="Re-enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((value) => !value)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-[#FBF8FC] p-3.5 text-sm leading-relaxed text-muted-foreground">
                <input
                  type="checkbox"
                  {...register('terms_accepted')}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-[#6D28D9]"
                />
                <span>
                  I agree to the PelliJodi{' '}
                  <Link to="/" className="font-semibold text-primary hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and consent to publishing my business details and approved profiles on PelliJodi.
                </span>
              </label>
              {errors.terms_accepted ? (
                <p className="mt-1 text-xs font-medium text-destructive" role="alert">
                  {errors.terms_accepted.message}
                </p>
              ) : null}
            </div>
          </div>

          {error ? (
            <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                Create Partner Account <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Already registered?{' '}
          <Link to="/partner/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </PartnerAuthShell>
  )
}
