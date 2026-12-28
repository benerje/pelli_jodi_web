import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Globe,
  GraduationCap,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Ruler,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Users,
} from 'lucide-react'
import { BusinessLogo, CoBrand, VerificationBadge } from '@/components/partner/BusinessIdentity'
import { MARITAL_STATUS_LABELS } from '@/components/partner/ProfilePreview'
import { NoPhotoGlass } from '@/components/profile/NoPhotoGlass'
import { Button } from '@/components/ui/button'
import { Field, inputClass, selectClass } from '@/components/ui/form'
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton'
import { getBusiness, getBusinessProfiles, type BusinessProfile } from '@/services/api/businesses'
import { formatHeightFeet } from '@/lib/height'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 12

const EMPTY_FILTERS = {
  query: '',
  gender: '',
  min_age: '',
  max_age: '',
  state: '',
  city: '',
  education: '',
  marital_status: '',
  sort: 'recent',
}

type FilterState = typeof EMPTY_FILTERS

function buildParams(filters: FilterState, page: number): Record<string, unknown> {
  const params: Record<string, unknown> = { page, page_size: PAGE_SIZE }
  const keys: (keyof FilterState)[] = [
    'query',
    'gender',
    'min_age',
    'max_age',
    'state',
    'city',
    'education',
    'marital_status',
    'sort',
  ]
  for (const key of keys) {
    const value = filters[key].trim()
    if (value) params[key] = value
  }
  return params
}

function whatsappHref(value?: string | null): string {
  const digits = (value || '').replace(/\D/g, '')
  if (!digits) return ''
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`
}

function BusinessHeaderSkeleton() {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-border/60 bg-white shadow-sm">
      <Skeleton className="h-24 w-full rounded-none" />
      <div className="px-5 pb-6 pt-5 sm:px-8 sm:pt-6">
        <Skeleton className="h-20 w-20 rounded-[1.5rem] ring-4 ring-white sm:h-24 sm:w-24" />
        <div className="mt-4 space-y-3">
          <Skeleton className="h-8 w-2/3 max-w-sm" />
          <Skeleton className="h-4 w-1/2 max-w-xs" />
          <Skeleton className="h-20 w-full max-w-3xl" />
        </div>
      </div>
    </div>
  )
}

function BusinessProfileCard({ profile }: { profile: BusinessProfile }) {
  const photo = profile.primary_photo?.thumbnail_url || profile.primary_photo?.url
  const location = [profile.city, profile.state].filter(Boolean).join(', ')
  const education = [profile.highest_education, profile.field_of_study].filter(Boolean).join(' · ')
  const community = [profile.religion, profile.community].filter(Boolean).join(' · ')
  const contact = profile.contact

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-primary/10 bg-white shadow-[0_8px_28px_-12px_rgba(42,23,51,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_20px_44px_-16px_rgba(42,23,51,0.22)]">
      <div className="relative aspect-[1/1] overflow-hidden">
        {photo ? (
          <>
            <img
              src={photo}
              alt={profile.full_name || 'Profile photo'}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1f1226]/35 to-transparent" />
          </>
        ) : (
          <NoPhotoGlass name={profile.full_name} label="Photo on request" />
        )}
        {profile.verified ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/80 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#8A6100] shadow-sm backdrop-blur-md">
            <BadgeCheck className="h-3 w-3 text-[#B8860B]" /> Verified
          </span>
        ) : null}
        {profile.height_cm || profile.marital_status ? (
          <div className="absolute inset-x-3 bottom-3 z-10 flex flex-wrap gap-1.5">
            {profile.height_cm ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/75 px-2.5 py-0.5 text-[10px] font-semibold text-[#2A1733] shadow-sm backdrop-blur-md">
                <Ruler className="h-2.5 w-2.5 text-primary" /> {formatHeightFeet(profile.height_cm)}
              </span>
            ) : null}
            {profile.marital_status ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/75 px-2.5 py-0.5 text-[10px] font-semibold text-[#2A1733] shadow-sm backdrop-blur-md">
                <Heart className="h-2.5 w-2.5 text-primary" />
                {MARITAL_STATUS_LABELS[profile.marital_status] || profile.marital_status}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <h3 className="truncate font-serif text-[17px] font-bold leading-snug tracking-tight text-[#1F1226]">
              {profile.full_name || 'Unnamed profile'}
            </h3>
            {profile.age != null ? (
              <span className="shrink-0 font-serif text-[15px] font-medium text-muted-foreground">
                {profile.age}
              </span>
            ) : null}
          </div>
          {profile.occupation ? (
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-primary/85">
              <Briefcase className="h-3 w-3 shrink-0" />
              <span className="truncate">{profile.occupation}</span>
            </p>
          ) : null}
        </div>

        <dl className="mt-3 space-y-2 border-t border-border/50 pt-3 text-xs">
          {education ? (
            <div className="flex items-center gap-2.5">
              <dt className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5EFF9] text-primary">
                <GraduationCap className="h-3.5 w-3.5" />
              </dt>
              <dd className="min-w-0 truncate text-foreground/85">{education}</dd>
            </div>
          ) : null}
          {community || profile.mother_tongue ? (
            <div className="flex items-start gap-2.5">
              <dt className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFF8E6] text-[#9A7010]">
                <Sparkles className="h-3.5 w-3.5" />
              </dt>
              <dd className="min-w-0 text-foreground/85">
                {[community, profile.mother_tongue].filter(Boolean).join(' · ')}
                {profile.raasi || profile.star ? (
                  <span className="block text-[11px] text-muted-foreground">
                    {[profile.raasi && `Raasi: ${profile.raasi}`, profile.star && `Star: ${profile.star}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                ) : null}
              </dd>
            </div>
          ) : null}
          {location ? (
            <div className="flex items-center gap-2.5">
              <dt className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5EFF9] text-primary">
                <MapPin className="h-3.5 w-3.5" />
              </dt>
              <dd className="min-w-0 truncate text-foreground/85">{location}</dd>
            </div>
          ) : null}
        </dl>

        {profile.about ? (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{profile.about}</p>
        ) : null}

        <div className="mt-auto pt-4">
          {contact ? (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                Contact this profile
              </p>
              <div className="flex flex-wrap gap-2">
                {contact.contact_number ? (
                  <a
                    href={`tel:${contact.contact_number}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-sm ring-1 ring-emerald-100 transition hover:text-primary"
                  >
                    <Phone className="h-3.5 w-3.5 text-primary" /> {contact.contact_number}
                  </a>
                ) : null}
                {contact.whatsapp_number ? (
                  <a
                    href={whatsappHref(contact.whatsapp_number)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-sm ring-1 ring-emerald-100 transition hover:text-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-600" /> WhatsApp
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-2xl border border-border/60 bg-[#FBF8FC] p-3 text-[11px] leading-relaxed text-muted-foreground">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Contact details are hidden by this business. Sign in to PelliJodi to send an interest instead.
              </span>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/50 pt-3">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <BusinessLogo
                name={profile.business.business_name}
                logoUrl={profile.business.logo_url}
                size="xs"
                className="h-6 w-6 rounded-md shadow-none"
                imgClassName="p-0.5"
              />
              <span className="truncate text-[11px] font-semibold text-foreground">
                {profile.business.business_name}
              </span>
              {profile.business.verified ? (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#B8860B]" aria-label="Verified business" />
              ) : null}
            </span>
            <span className="shrink-0 text-[10px] text-muted-foreground">Powered by PelliJodi</span>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function BusinessDiscoveryPage() {
  const { businessId = '' } = useParams<{ businessId: string }>()
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS)
  const [page, setPage] = useState(1)

  const businessQuery = useQuery({
    queryKey: ['business', businessId],
    queryFn: () => getBusiness(businessId),
    enabled: Boolean(businessId),
    staleTime: 60_000,
  })

  const business = businessQuery.data

  const profilesQuery = useQuery({
    queryKey: ['business', businessId, 'profiles', filters, page],
    queryFn: () => getBusinessProfiles(businessId, buildParams(filters, page)),
    enabled: Boolean(businessId && business),
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  })

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS)
    setPage(1)
  }

  const activeFilterCount = (Object.keys(EMPTY_FILTERS) as (keyof FilterState)[]).filter(
    (key) => key !== 'sort' && filters[key].trim() !== ''
  ).length

  const profiles = profilesQuery.data?.data ?? []
  const meta = profilesQuery.data?.meta
  const totalPages = meta?.total_pages ?? 0
  const hasNext = page < totalPages

  if (!businessId || (businessQuery.isError && !businessQuery.isLoading)) {
    return (
      <div className="min-h-screen bg-[#FBF8FC] px-4 py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-border/60 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-foreground">Business not found</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {(businessQuery.error as Error | null)?.message ||
              'This business page may have been removed or is no longer active.'}
          </p>
          <Link to="/businesses" className="mt-6 inline-block">
            <Button>
              <ArrowLeft className="h-4 w-4" /> Back to all businesses
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const phone = business?.contact_phone || ''
  const whatsapp = whatsappHref(business?.whatsapp_number || business?.contact_phone)
  const email = business?.contact_email || ''
  const website = business?.website || ''
  const socialLinks = business?.social_links ?? []
  const hasContact = Boolean(phone || whatsapp || email || website)

  return (
    <div className="min-h-screen bg-[#FBF8FC]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <Link
            to="/businesses"
            className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> All businesses
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 font-semibold text-muted-foreground transition hover:text-primary"
          >
            Member dashboard <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {businessQuery.isLoading || !business ? (
          <>
            <BusinessHeaderSkeleton />
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          </>
        ) : (
          <>
            <section className="overflow-hidden rounded-[2rem] border border-border/60 bg-white shadow-sm">
              <div className="relative h-24 bg-[#2A1733] sm:h-28">
                <div
                  className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#6D28D9]/40 blur-3xl"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute bottom-0 left-1/4 h-32 w-32 rounded-full bg-[#D0A840]/20 blur-3xl"
                  aria-hidden="true"
                />
                <div className="relative flex h-full items-center justify-between px-5 sm:px-8">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F1DB9B]">
                    <Sparkles className="h-3.5 w-3.5" /> Business Story
                  </span>
                  <img
                    src="/brand/pellijodi-logo.png"
                    alt="PelliJodi"
                    className="hidden h-8 w-auto rounded-lg bg-white/95 px-2 py-1 sm:block"
                  />
                </div>
              </div>

              <div className="px-5 pb-6 pt-5 sm:px-8 sm:pt-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                    <BusinessLogo
                      name={business.business_name}
                      logoUrl={business.logo_url}
                      size="xl"
                      className="h-20 w-20 rounded-[1.5rem] shadow-md ring-1 ring-border/60 sm:h-24 sm:w-24"
                      imgClassName="p-2.5"
                    />
                    <div className="min-w-0 pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="font-serif text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                          {business.business_name}
                        </h1>
                        <VerificationBadge
                          verified={business.verified}
                          status={business.verification_status}
                          size="md"
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground sm:text-sm">
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary">
                          {business.business_type_label}
                        </span>
                        {business.business_location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {business.business_location}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-border/70 bg-[#FBF8FC] px-4 py-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                      <Users className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-serif text-2xl font-bold leading-none text-foreground">
                        {business.total_active_profiles}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                        Active profile{business.total_active_profiles === 1 ? '' : 's'} from this business
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
                  <div>
                    <p className="max-w-3xl text-sm leading-relaxed text-foreground/80">
                      {business.business_description ||
                        `${business.business_name} is a matrimony business on PelliJodi, publishing curated profiles for families looking for the right match.`}
                    </p>
                    {business.business_address ? (
                      <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
                        {business.business_address}
                      </p>
                    ) : null}
                    <div className="mt-4">
                      <CoBrand
                        logoUrl={business.logo_url}
                        businessName={business.business_name}
                        verified={business.verified}
                      />
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                      Verified and unverified badges reflect this business's verification status on PelliJodi. PelliJodi
                      remains the platform powering discovery and member safety.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/70 bg-[#FBF8FC] p-4">
                    <h2 className="mb-3 font-serif text-sm font-bold text-foreground">Business contact</h2>
                    {hasContact ? (
                      <div className="flex flex-wrap gap-2">
                        {phone ? (
                          <a
                            href={`tel:${phone}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm ring-1 ring-border/70 transition hover:text-primary"
                          >
                            <Phone className="h-3.5 w-3.5 text-primary" /> {phone}
                          </a>
                        ) : null}
                        {whatsapp ? (
                          <a
                            href={whatsapp}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm ring-1 ring-border/70 transition hover:text-emerald-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" /> WhatsApp
                          </a>
                        ) : null}
                        {email ? (
                          <a
                            href={`mailto:${email}`}
                            className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm ring-1 ring-border/70 transition hover:text-primary"
                          >
                            <Mail className="h-3.5 w-3.5 shrink-0 text-primary" />
                            <span className="truncate">{email}</span>
                          </a>
                        ) : null}
                        {website ? (
                          <a
                            href={website}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm ring-1 ring-border/70 transition hover:text-primary"
                          >
                            <Globe className="h-3.5 w-3.5 text-primary" /> Website
                          </a>
                        ) : null}
                        {socialLinks.map((link, index) => (
                          <a
                            key={`${link.url}-${index}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm ring-1 ring-border/70 transition hover:text-primary"
                          >
                            <Globe className="h-3.5 w-3.5 text-primary" /> {link.label || 'Social'}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        This business has not listed public contact details yet. You can still explore its active
                        profiles below.
                      </p>
                    )}
                    <div className="mt-4 flex items-start gap-2 border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        Always verify details directly with the business. Profile contact details appear only when the
                        business has chosen to make them public.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-8" aria-label={`Profiles from ${business.business_name}`}>
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">
                    Profiles from {business.business_name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Only active, unlocked profiles published by this business. Profiles from other businesses never
                    appear here.
                  </p>
                </div>
                {meta ? (
                  <span className="shrink-0 rounded-full border border-border/70 bg-white px-3.5 py-1.5 text-xs font-semibold text-muted-foreground">
                    {meta.total} profile{meta.total === 1 ? '' : 's'} found
                  </span>
                ) : null}
              </div>

              <div className="mb-5 rounded-3xl border border-border/60 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary">
                      <SlidersHorizontal className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-bold text-foreground">Search & filter profiles</h3>
                      <p className="text-[11px] text-muted-foreground">
                        Results stay within {business.business_name}'s catalogue.
                      </p>
                    </div>
                  </div>
                  {activeFilterCount > 0 ? (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="rounded-full px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/5"
                    >
                      Reset {activeFilterCount} filter{activeFilterCount === 1 ? '' : 's'}
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Search" htmlFor="business-profile-search" className="sm:col-span-2">
                    <div className="relative">
                      <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="business-profile-search"
                        type="search"
                        value={filters.query}
                        onChange={(event) => updateFilter('query', event.target.value)}
                        placeholder="Name, city, education, occupation…"
                        className={inputClass + ' pl-10'}
                      />
                    </div>
                  </Field>
                  <Field label="Gender" htmlFor="business-profile-gender">
                    <select
                      id="business-profile-gender"
                      value={filters.gender}
                      onChange={(event) => updateFilter('gender', event.target.value)}
                      className={selectClass}
                    >
                      <option value="">Any gender</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                    </select>
                  </Field>
                  <Field label="Sort by" htmlFor="business-profile-sort">
                    <select
                      id="business-profile-sort"
                      value={filters.sort}
                      onChange={(event) => updateFilter('sort', event.target.value)}
                      className={selectClass}
                    >
                      <option value="recent">Recently added</option>
                      <option value="age_asc">Age: low to high</option>
                      <option value="age_desc">Age: high to low</option>
                      <option value="income_desc">Income: high to low</option>
                    </select>
                  </Field>
                  <Field label="Min age" htmlFor="business-profile-min-age">
                    <input
                      id="business-profile-min-age"
                      type="number"
                      min={18}
                      max={80}
                      inputMode="numeric"
                      value={filters.min_age}
                      onChange={(event) => updateFilter('min_age', event.target.value)}
                      placeholder="18"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Max age" htmlFor="business-profile-max-age">
                    <input
                      id="business-profile-max-age"
                      type="number"
                      min={18}
                      max={80}
                      inputMode="numeric"
                      value={filters.max_age}
                      onChange={(event) => updateFilter('max_age', event.target.value)}
                      placeholder="60"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="State" htmlFor="business-profile-state">
                    <input
                      id="business-profile-state"
                      type="text"
                      value={filters.state}
                      onChange={(event) => updateFilter('state', event.target.value)}
                      placeholder="e.g. Telangana"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="City" htmlFor="business-profile-city">
                    <input
                      id="business-profile-city"
                      type="text"
                      value={filters.city}
                      onChange={(event) => updateFilter('city', event.target.value)}
                      placeholder="e.g. Hyderabad"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Education" htmlFor="business-profile-education">
                    <input
                      id="business-profile-education"
                      type="text"
                      value={filters.education}
                      onChange={(event) => updateFilter('education', event.target.value)}
                      placeholder="e.g. B.Tech"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Marital status" htmlFor="business-profile-marital">
                    <select
                      id="business-profile-marital"
                      value={filters.marital_status}
                      onChange={(event) => updateFilter('marital_status', event.target.value)}
                      className={selectClass}
                    >
                      <option value="">Any status</option>
                      <option value="never_married">Never married</option>
                      <option value="divorced">Divorced</option>
                      <option value="widowed">Widowed</option>
                      <option value="awaiting_divorce">Awaiting divorce</option>
                    </select>
                  </Field>
                </div>
              </div>

              {profilesQuery.isLoading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <SkeletonCard key={index} />
                  ))}
                </div>
              ) : profilesQuery.isError ? (
                <div className="rounded-3xl border border-border/60 bg-white px-6 py-14 text-center shadow-sm">
                  <RefreshCw className="mx-auto h-8 w-8 text-destructive/70" />
                  <h3 className="mt-3 font-serif text-lg font-bold text-foreground">Profiles couldn't be loaded</h3>
                  <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                    {(profilesQuery.error as Error)?.message || 'Please try again.'}
                  </p>
                  <Button className="mt-5" onClick={() => profilesQuery.refetch()} disabled={profilesQuery.isFetching}>
                    <RefreshCw className={cn('h-4 w-4', profilesQuery.isFetching && 'animate-spin')} /> Retry
                  </Button>
                </div>
              ) : profiles.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <Search className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-foreground">
                    {business.total_active_profiles === 0
                      ? `${business.business_name} has no active profiles yet`
                      : activeFilterCount > 0
                        ? 'No profiles match these filters'
                        : 'No active profiles to show yet'}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                    {business.total_active_profiles === 0
                      ? 'Published, unlocked profiles from this business will appear here automatically.'
                      : activeFilterCount > 0
                        ? 'Try widening the age range or clearing a filter. Only this business’s active profiles are searched.'
                        : 'Profiles appear here once this business publishes them.'}
                  </p>
                  {activeFilterCount > 0 && business.total_active_profiles > 0 ? (
                    <Button variant="outline" className="mt-5" onClick={resetFilters}>
                      Clear all filters
                    </Button>
                  ) : null}
                </div>
              ) : (
                <>
                  <div
                    className={cn(
                      'grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
                      profilesQuery.isFetching && 'opacity-70'
                    )}
                  >
                    {profiles.map((profile) => (
                      <BusinessProfileCard key={profile.id} profile={profile} />
                    ))}
                  </div>

                  {totalPages > 1 && meta ? (
                    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white px-4 py-3 shadow-sm">
                      <p className="text-xs text-muted-foreground">
                        Showing{' '}
                        <span className="font-semibold text-foreground">
                          {(meta.page - 1) * meta.page_size + 1}–{Math.min(meta.page * meta.page_size, meta.total)}
                        </span>{' '}
                        of <span className="font-semibold text-foreground">{meta.total}</span> profiles
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-9 border-border px-3 text-foreground"
                          onClick={() => setPage((current) => Math.max(1, current - 1))}
                          disabled={page <= 1 || profilesQuery.isFetching}
                        >
                          <ArrowLeft className="h-3.5 w-3.5" /> Previous
                        </Button>
                        <span className="px-1 text-xs font-semibold text-muted-foreground">
                          Page {meta.page} of {totalPages}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-9 border-border px-3 text-foreground"
                          onClick={() => setPage((current) => current + 1)}
                          disabled={!hasNext || profilesQuery.isFetching}
                        >
                          Next <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  )
}
