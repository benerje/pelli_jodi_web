import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Building2,
  ExternalLink,
  Globe,
  Link2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Field, inputClass, selectClass, textareaClass } from '@/components/ui/form'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import {
  BusinessLogo,
  CoBrand,
  VerificationBadge,
} from '@/components/partner/BusinessIdentity'
import {
  BUSINESS_TYPES,
  getPartnerBusiness,
  removePartnerLogo,
  updatePartnerBusiness,
  uploadPartnerLogo,
  type PartnerAccount,
} from '@/services/api/partner'
import { usePartnerStore } from '@/store/partnerStore'
import { cn } from '@/lib/utils'

const ACCEPTED_LOGO = ['image/jpeg', 'image/png', 'image/webp']
const MAX_LOGO_BYTES = 5 * 1024 * 1024

const phoneDigits = (value: string) => value.replace(/\D/g, '')
const optionalPhone = z
  .string()
  .trim()
  .refine((value) => {
    if (!value) return true
    const digits = phoneDigits(value)
    return digits.length >= 10 && digits.length <= 15
  }, 'Enter a valid phone number (10–15 digits)')
const optionalEmail = z
  .string()
  .trim()
  .refine((value) => !value || /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(value), 'Enter a valid email address')
const optionalUrl = z
  .string()
  .trim()
  .refine((value) => !value || /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}/i.test(value), 'Enter a valid URL')

const schema = z.object({
  business_name: z.string().trim().min(2, 'Enter your business name').max(160),
  owner_name: z.string().trim().max(120),
  business_type: z.enum(['marriage_bureau', 'matrimony_broker', 'matchmaking_agency', 'independent_matchmaker']),
  business_location: z.string().trim().max(160),
  business_address: z.string().trim().max(300),
  business_description: z.string().trim().max(2000),
  contact_email: optionalEmail,
  contact_phone: optionalPhone,
  whatsapp_number: optionalPhone,
  website: optionalUrl,
  social_links: z
    .array(
      z.object({
        label: z.string().trim().max(40),
        url: optionalUrl,
      })
    )
    .max(8),
})

type FormValues = z.infer<typeof schema>

function valuesFromBusiness(business: PartnerAccount): FormValues {
  const rawType = business.business_type
  const businessType = BUSINESS_TYPES.some((item) => item.value === rawType)
    ? (rawType as FormValues['business_type'])
    : 'marriage_bureau'
  return {
    business_name: business.business_name || '',
    owner_name: business.owner_name || '',
    business_type: businessType,
    business_location: business.business_location || '',
    business_address: business.business_address || '',
    business_description: business.business_description || '',
    contact_email: business.contact_email || '',
    contact_phone: business.contact_phone || '',
    whatsapp_number: business.whatsapp_number || '',
    website: business.website || '',
    social_links: (business.social_links ?? []).map((link) => ({
      label: link.label || '',
      url: link.url || '',
    })),
  }
}

function BusinessSkeleton() {
  return (
    <div className="mx-auto max-w-[1300px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Skeleton className="h-32 w-full rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Skeleton className="h-72 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    </div>
  )
}

export default function PartnerBusinessPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const partner = usePartnerStore((state) => state.partner)
  const updatePartner = usePartnerStore((state) => state.updatePartner)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [removingLogo, setRemovingLogo] = useState(false)
  const [confirmRemoveLogo, setConfirmRemoveLogo] = useState(false)

  const { data: business, isLoading, isError, error: queryError, refetch, isFetching } = useQuery({
    queryKey: ['partner', 'business'],
    queryFn: getPartnerBusiness,
    staleTime: 30_000,
  })

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      business_name: '',
      owner_name: '',
      business_type: 'marriage_bureau',
      business_location: '',
      business_address: '',
      business_description: '',
      contact_email: '',
      contact_phone: '',
      whatsapp_number: '',
      website: '',
      social_links: [],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'social_links' })

  useEffect(() => {
    if (business) reset(valuesFromBusiness(business))
  }, [business, reset])

  const refreshBusiness = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['partner', 'business'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
    ])
  }

  const onSubmit = async (values: FormValues) => {
    setError(null)
    try {
      const updated = await updatePartnerBusiness({
        ...values,
        social_links: values.social_links
          .filter((link) => link.url.trim())
          .map((link) => ({ label: link.label.trim(), url: link.url.trim() })),
      })
      updatePartner(updated)
      await refreshBusiness()
      reset(valuesFromBusiness(updated))
      toast.success('Business profile saved. Your public page and co-branded listings are updated.')
    } catch (err) {
      const message = (err as Error).message || 'Could not save business profile. Please try again.'
      setError(message)
      toast.error(message)
    }
  }

  const handleLogoFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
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
    setUploadingLogo(true)
    try {
      const updated = await uploadPartnerLogo(file)
      updatePartner(updated)
      await refreshBusiness()
      toast.success('Business logo updated everywhere your brand appears on PelliJodi.')
    } catch (err) {
      toast.error((err as Error).message || 'Could not upload logo. Please try again.')
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleRemoveLogo = async () => {
    setRemovingLogo(true)
    try {
      const updated = await removePartnerLogo()
      updatePartner(updated)
      await refreshBusiness()
      setConfirmRemoveLogo(false)
      toast.success('Logo removed. The default business avatar is now used.')
    } catch (err) {
      toast.error((err as Error).message || 'Could not remove logo. Please try again.')
    } finally {
      setRemovingLogo(false)
    }
  }

  if (isLoading) return <BusinessSkeleton />

  if (isError || !business) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-foreground">We couldn't load your business profile</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {(queryError as Error | null)?.message || 'Please try again.'}
        </p>
        <Button className="mt-5" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Retry
        </Button>
      </div>
    )
  }

  const watchedName = watch('business_name') || business.business_name
  const watchedType = watch('business_type')
  const watchedLocation = watch('business_location')
  const watchedDescription = watch('business_description')
  const watchedWebsite = watch('website')
  const logoUrl = business.logo_url || partner?.logo_url || ''
  const businessId = business.id || partner?.id

  return (
    <div className="mx-auto max-w-[1300px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      {/* Logo + identity banner */}
      <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <BusinessLogo
              name={business.business_name}
              logoUrl={logoUrl}
              size="xl"
              className="h-24 w-24 rounded-[1.75rem] shadow-lg ring-4 ring-[#FBF8FC] sm:h-28 sm:w-28"
              imgClassName="p-3"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-serif text-xl font-bold text-foreground sm:text-2xl">
                  {business.business_name}
                </h2>
                <VerificationBadge verified={business.verified} status={business.verification_status} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {business.business_type_label} · {business.business_location || 'Location not added'}
              </p>
              <div className="mt-2">
                <CoBrand
                  logoUrl={logoUrl}
                  businessName={business.business_name}
                  verified={business.verified}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Your logo appears on your partner dashboard, member business stories, public business page and co-branded
                profiles. A default avatar is used whenever no logo is uploaded.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleLogoFile}
            />
            <Button
              type="button"
              size="sm"
              className="h-10"
              onClick={() => logoInputRef.current?.click()}
              disabled={uploadingLogo}
            >
              {uploadingLogo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {logoUrl ? 'Replace logo' : 'Upload logo'}
            </Button>
            {logoUrl ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-10 border-border px-4 text-foreground"
                onClick={() => setConfirmRemoveLogo(true)}
                disabled={removingLogo || uploadingLogo}
              >
                <Trash2 className="h-4 w-4" /> Remove logo
              </Button>
            ) : null}
          </div>
        </div>
        <p className="mt-4 rounded-2xl border border-border/60 bg-[#FBF8FC] px-3.5 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          Logo tips: use a square JPG, PNG or WebP up to 5 MB with a clear mark on a light background. Business logo and
          brand identity never replace PelliJodi's parent identity — every public placement is co-branded “Powered by
          PelliJodi”.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">Brand identity</h3>
                <p className="text-xs text-muted-foreground">How members recognise and understand your business</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business name" htmlFor="business_name" required error={errors.business_name?.message}>
                <input id="business_name" {...register('business_name')} className={inputClass} autoComplete="organization" />
              </Field>
              <Field label="Owner / contact person" htmlFor="owner_name" error={errors.owner_name?.message}>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input id="owner_name" {...register('owner_name')} className={inputClass + ' pl-10'} autoComplete="name" />
                </div>
              </Field>
              <Field label="Business type" htmlFor="business_type" required error={errors.business_type?.message}>
                <select id="business_type" {...register('business_type')} className={selectClass}>
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Primary location" htmlFor="business_location" error={errors.business_location?.message}>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="business_location"
                    {...register('business_location')}
                    className={inputClass + ' pl-10'}
                    placeholder="City, State"
                  />
                </div>
              </Field>
              <Field
                label="Full address"
                htmlFor="business_address"
                error={errors.business_address?.message}
                className="sm:col-span-2"
              >
                <input
                  id="business_address"
                  {...register('business_address')}
                  className={inputClass}
                  placeholder="Street, area, landmark, city, pin code"
                  autoComplete="street-address"
                />
              </Field>
              <Field
                label="Business description"
                htmlFor="business_description"
                error={errors.business_description?.message}
                hint="Shown on your public business page. Tell families what makes your matchmaking service trusted."
                className="sm:col-span-2"
              >
                <textarea
                  id="business_description"
                  {...register('business_description')}
                  className={textareaClass}
                  rows={5}
                  placeholder="e.g. A family-run marriage bureau serving Hyderabad since 2008, with personalised matchmaking and verified profiles."
                />
              </Field>
            </div>
          </section>

          <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">Public contact details</h3>
                <p className="text-xs text-muted-foreground">Displayed on your public business page for enquiries</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact email" htmlFor="contact_email" error={errors.contact_email?.message}>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="contact_email"
                    {...register('contact_email')}
                    type="email"
                    className={inputClass + ' pl-10'}
                    placeholder="hello@yourbusiness.com"
                    autoComplete="email"
                  />
                </div>
              </Field>
              <Field label="Contact phone" htmlFor="contact_phone" error={errors.contact_phone?.message}>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="contact_phone"
                    {...register('contact_phone')}
                    type="tel"
                    inputMode="tel"
                    className={inputClass + ' pl-10'}
                    placeholder="9876543210"
                    autoComplete="tel"
                  />
                </div>
              </Field>
              <Field label="WhatsApp number" htmlFor="whatsapp_number" error={errors.whatsapp_number?.message}>
                <div className="relative">
                  <MessageCircle className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="whatsapp_number"
                    {...register('whatsapp_number')}
                    type="tel"
                    inputMode="tel"
                    className={inputClass + ' pl-10'}
                    placeholder="9876543210"
                  />
                </div>
              </Field>
              <Field label="Website" htmlFor="website" error={errors.website?.message} hint="Optional — https:// is added automatically if omitted.">
                <div className="relative">
                  <Globe className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="website"
                    {...register('website')}
                    className={inputClass + ' pl-10'}
                    placeholder="www.yourbusiness.com"
                    autoComplete="url"
                  />
                </div>
              </Field>
            </div>
          </section>

          <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Link2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground">Social links</h3>
                  <p className="text-xs text-muted-foreground">Up to 8 links — Instagram, Facebook, YouTube, etc.</p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-9 border-primary/25"
                onClick={() => append({ label: '', url: '' })}
                disabled={fields.length >= 8}
              >
                <Plus className="h-3.5 w-3.5" /> Add link
              </Button>
            </div>

            {fields.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-[#FBF8FC] px-4 py-6 text-center">
                <p className="text-sm font-medium text-foreground">No social links added</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add your Instagram or Facebook page so families can learn more about your work.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="grid gap-3 rounded-2xl border border-border/60 bg-[#FBF8FC] p-3 sm:grid-cols-[160px_1fr_auto]"
                  >
                    <div>
                      <label htmlFor={`social-label-${index}`} className="mb-1 block text-xs font-medium text-muted-foreground">
                        Label
                      </label>
                      <input
                        id={`social-label-${index}`}
                        {...register(`social_links.${index}.label`)}
                        className={inputClass + ' h-10 bg-white'}
                        placeholder="Instagram"
                      />
                      {errors.social_links?.[index]?.label ? (
                        <p className="mt-1 text-[11px] font-medium text-destructive">
                          {errors.social_links[index]?.label?.message}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor={`social-url-${index}`} className="mb-1 block text-xs font-medium text-muted-foreground">
                        URL
                      </label>
                      <input
                        id={`social-url-${index}`}
                        {...register(`social_links.${index}.url`)}
                        className={inputClass + ' h-10 bg-white'}
                        placeholder="https://instagram.com/yourbusiness"
                      />
                      {errors.social_links?.[index]?.url ? (
                        <p className="mt-1 text-[11px] font-medium text-destructive">
                          {errors.social_links[index]?.url?.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        aria-label={`Remove social link ${index + 1}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-muted-foreground transition hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {error ? (
            <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 rounded-3xl border border-border/60 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Changes go live on your public business page as soon as you save.
              {isDirty ? <span className="ml-1.5 font-semibold text-primary">You have unsaved changes.</span> : null}
            </p>
            <Button type="submit" className="h-11 shrink-0" disabled={isSubmitting || !isDirty}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save business profile
            </Button>
          </div>
        </form>

        {/* Live brand preview */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm">
            <div className="relative h-20 bg-[#2A1733]">
              <div
                className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#6D28D9]/40 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex h-full items-center justify-between px-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F1DB9B]">Public preview</span>
                <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-6 w-auto rounded-md bg-white/95 px-1.5 py-0.5" />
              </div>
            </div>
            <div className="px-5 pb-5 pt-4">
              <BusinessLogo
                name={watchedName || business.business_name}
                logoUrl={logoUrl}
                size="lg"
                className="h-16 w-16 rounded-2xl shadow-sm ring-1 ring-border/60"
                imgClassName="p-2"
              />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-lg font-bold text-foreground">{watchedName || business.business_name}</h3>
                <VerificationBadge verified={business.verified} status={business.verification_status} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {BUSINESS_TYPES.find((item) => item.value === watchedType)?.label || business.business_type_label}
                {watchedLocation ? ` · ${watchedLocation}` : ''}
              </p>
              <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-muted-foreground">
                {watchedDescription ||
                  'Your business description will appear here. Add a short introduction so families know what to expect.'}
              </p>
              {watchedWebsite ? (
                <p className="mt-3 inline-flex max-w-full items-center gap-1.5 truncate text-xs font-semibold text-primary">
                  <Globe className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{watchedWebsite}</span>
                </p>
              ) : null}
              <div className="mt-4 border-t border-border/60 pt-3">
                <CoBrand
                  logoUrl={logoUrl}
                  businessName={watchedName || business.business_name}
                  verified={business.verified}
                />
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Each public profile card is co-branded with your logo and business name, followed by “Powered by
                  PelliJodi”.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
            <h3 className="font-serif text-base font-bold text-foreground">Verification status</h3>
            <div className="mt-3">
              <VerificationBadge verified={business.verified} status={business.verification_status} size="md" />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {business.verified
                ? 'Your business is verified. The verified badge appears in business stories, your public page and co-branded profile cards.'
                : business.verification_status === 'pending'
                  ? 'Your verification request is in review. You can keep managing and publishing profiles while our team reviews it.'
                  : 'Verification is handled by the PelliJodi team. Unverified businesses can still publish profiles and appear in business discovery.'}
            </p>
            {businessId ? (
              <Link
                to={`/businesses/${businessId}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5"
              >
                View public business page <ExternalLink className="h-4 w-4" />
              </Link>
            ) : null}
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmRemoveLogo}
        onOpenChange={(open) => {
          if (!removingLogo) setConfirmRemoveLogo(open)
        }}
        title="Remove your business logo?"
        description="Your default business avatar will be used on the dashboard, business stories and public profile cards until you upload a new logo."
        confirmLabel="Remove logo"
        onConfirm={handleRemoveLogo}
        onError={(err) => toast.error((err as Error).message || 'Could not remove logo.')}
      />
    </div>
  )
}
