import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  ExternalLink,
  GraduationCap,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Ruler,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react'
import { BusinessLogo, VerificationBadge } from '@/components/partner/BusinessIdentity'
import { MARITAL_STATUS_LABELS } from '@/components/partner/ProfilePreview'
import { NoPhotoGlass } from '@/components/profile/NoPhotoGlass'
import { Button } from '@/components/ui/button'
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton'
import { getBusiness, getBusinessProfiles, type BusinessProfile } from '@/services/api/businesses'
import { formatHeightFeet } from '@/lib/height'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 12

function whatsappHref(value?: string | null): string {
  const digits = (value || '').replace(/\D/g, '')
  if (!digits) return ''
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`
}

function BusinessProfileTile({ profile }: { profile: BusinessProfile }) {
  const photo = profile.primary_photo?.thumbnail_url || profile.primary_photo?.url
  const location = [profile.city, profile.state].filter(Boolean).join(', ')
  const education = [profile.highest_education, profile.field_of_study].filter(Boolean).join(' · ')
  const community = [profile.religion, profile.community].filter(Boolean).join(' · ')
  const contact = profile.contact

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-primary/10 bg-white shadow-[0_8px_28px_-12px_rgba(42,23,51,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_20px_44px_-16px_rgba(42,23,51,0.22)]">
      <Link
        to={`/profiles/${profile.id}`}
        className="relative block aspect-[1/1] overflow-hidden"
      >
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
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/80 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#8A6100] shadow-sm backdrop-blur-md">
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
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={`/profiles/${profile.id}`} className="block min-w-0">
          <div className="flex items-baseline gap-1.5">
            <h2 className="truncate font-serif text-[17px] font-bold leading-snug tracking-tight text-[#1F1226] transition group-hover:text-primary">
              {profile.full_name || 'Unnamed profile'}
            </h2>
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
        </Link>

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
            <div className="flex items-center gap-2.5">
              <dt className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFF8E6] text-[#9A7010]">
                <Sparkles className="h-3.5 w-3.5" />
              </dt>
              <dd className="min-w-0 truncate text-foreground/85">
                {[community, profile.mother_tongue].filter(Boolean).join(' · ')}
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

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-3">
            {contact ? (
              <div className="flex items-center gap-1.5">
                {contact.contact_number ? (
                  <a
                    href={`tel:${contact.contact_number}`}
                    aria-label={`Call ${profile.full_name}`}
                    title={contact.contact_number}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50 text-primary transition hover:bg-emerald-100"
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>
                ) : null}
                {contact.whatsapp_number ? (
                  <a
                    href={whatsappHref(contact.whatsapp_number)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`WhatsApp ${profile.full_name}`}
                    title="WhatsApp"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground/90">
                <Lock className="h-3 w-3" /> Contact private
              </span>
            )}
            <Link
              to={`/profiles/${profile.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2A1733] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#49264F]"
            >
              View profile <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function BusinessProfilesPage() {
  const { businessId = '' } = useParams<{ businessId: string }>()
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [gender, setGender] = useState('')

  const businessQuery = useQuery({
    queryKey: ['business', businessId],
    queryFn: () => getBusiness(businessId),
    enabled: Boolean(businessId),
    staleTime: 60_000,
  })

  const business = businessQuery.data

  const params: Record<string, unknown> = { page, page_size: PAGE_SIZE, sort: 'recent' }
  if (query.trim()) params.query = query.trim()
  if (gender) params.gender = gender

  const profilesQuery = useQuery({
    queryKey: ['business', businessId, 'profiles', 'direct', page, query.trim(), gender],
    queryFn: () => getBusinessProfiles(businessId, params),
    enabled: Boolean(businessId && business),
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  })

  if (!businessId || (businessQuery.isError && !businessQuery.isLoading)) {
    return (
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg rounded-3xl border border-border/60 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-xl font-bold text-foreground">Business not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {(businessQuery.error as Error | null)?.message ||
              'This business may have been removed or is no longer active.'}
          </p>
          <Link to="/dashboard" className="mt-5 inline-block">
            <Button size="sm">
              <ArrowLeft className="h-4 w-4" /> Back to dashboard
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const verified = Boolean(business && (business.verified || business.verification_status === 'verified'))
  const profiles = profilesQuery.data?.data ?? []
  const meta = profilesQuery.data?.meta
  const totalPages = meta?.total_pages ?? 0
  const hasFilter = Boolean(query.trim() || gender)
  const showFilters = Boolean(
    business && (hasFilter || business.total_active_profiles > 4 || (meta?.total ?? 0) > 4)
  )

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white px-4 py-3 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/dashboard"
            aria-label="Back to dashboard"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition hover:border-primary/40 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          {businessQuery.isLoading || !business ? (
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          ) : (
            <>
              <span
                className={cn(
                  'shrink-0 rounded-full p-[2px]',
                  verified
                    ? 'bg-[conic-gradient(from_210deg,#D0A840,#F1DB9B,#B8860B,#F1DB9B,#D0A840)]'
                    : 'bg-[conic-gradient(from_210deg,#E9E3F2,#CFC7DC,#E9E3F2)]'
                )}
              >
                <BusinessLogo
                  name={business.business_name}
                  logoUrl={business.logo_url}
                  size="sm"
                  className="h-10 w-10 rounded-full border-2 border-white shadow-none"
                  imgClassName="p-1"
                />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate font-serif text-base font-bold text-foreground sm:text-lg">
                    {business.business_name}
                  </h1>
                  <VerificationBadge verified={verified} status={business.verification_status} size="sm" />
                </div>
                <p className="text-xs text-muted-foreground">
                  {business.total_active_profiles} active profile{business.total_active_profiles === 1 ? '' : 's'}
                  {business.business_location ? ` · ${business.business_location}` : ''}
                </p>
              </div>
            </>
          )}
        </div>

        {business ? (
          <Link
            to={`/businesses/${business.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
          >
            Business page <ExternalLink className="h-3 w-3" />
          </Link>
        ) : null}
      </div>

      {showFilters && business ? (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="relative min-w-[180px] flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1) }}
              placeholder={`Search profiles in ${business.business_name}…`}
              className="h-9 w-full rounded-full border border-border/80 bg-[#FBF8FC] pl-9 pr-3 text-xs outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <div className="flex items-center gap-1">
            {[
              { value: '', label: 'All' },
              { value: 'female', label: 'Female' },
              { value: 'male', label: 'Male' },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => { setGender(opt.value); setPage(1) }}
                className={cn(
                  'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                  gender === opt.value
                    ? 'bg-primary text-white'
                    : 'bg-[#FBF8FC] text-muted-foreground ring-1 ring-border/70 hover:text-primary'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {hasFilter ? (
            <button
              type="button"
              onClick={() => { setQuery(''); setGender(''); setPage(1) }}
              className="px-1 text-xs font-semibold text-primary hover:underline"
            >
              Clear
            </button>
          ) : null}
        </div>
      ) : null}

      {businessQuery.isLoading || profilesQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : profilesQuery.isError ? (
        <div className="rounded-3xl border border-border/60 bg-white px-6 py-12 text-center shadow-sm">
          <RefreshCw className="mx-auto h-8 w-8 text-destructive/70" />
          <h2 className="mt-3 font-serif text-lg font-bold text-foreground">Profiles couldn't be loaded</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {(profilesQuery.error as Error)?.message || 'Please try again.'}
          </p>
          <Button className="mt-4" onClick={() => profilesQuery.refetch()} disabled={profilesQuery.isFetching}>
            <RefreshCw className={cn('h-4 w-4', profilesQuery.isFetching && 'animate-spin')} /> Retry
          </Button>
        </div>
      ) : profiles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-12 text-center">
          <Users className="mx-auto h-9 w-9 text-muted-foreground/70" />
          <h2 className="mt-3 font-serif text-lg font-bold text-foreground">
            {hasFilter ? 'No matching profiles' : 'No active profiles yet'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {hasFilter
              ? 'Try clearing your search or changing the gender filter.'
              : `${business?.business_name || 'This business'} hasn't published any active profiles yet.`}
          </p>
          {hasFilter ? (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => { setQuery(''); setGender(''); setPage(1) }}
            >
              Clear filters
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
              <BusinessProfileTile key={profile.id} profile={profile} />
            ))}
          </div>

          {totalPages > 1 && meta ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white px-4 py-3 shadow-sm">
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
                  className="h-8 px-3 text-xs"
                  disabled={page <= 1 || profilesQuery.isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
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
                  className="h-8 px-3 text-xs"
                  disabled={page >= totalPages || profilesQuery.isFetching}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
