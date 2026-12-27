import { Link } from 'react-router-dom'
import { BadgeCheck, GraduationCap, Heart, MapPin, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BusinessLogo } from '@/components/partner/BusinessIdentity'
import { cn } from '@/lib/utils'

type CardPhoto = { url?: string; thumbnail_url?: string; is_primary?: boolean }

function pickPhoto(profile: any): CardPhoto | null {
  if (profile.primary_photo) return profile.primary_photo as CardPhoto
  const photos = (profile.photos ?? []) as CardPhoto[]
  if (!photos.length) return null
  return photos.find((photo) => photo.is_primary) ?? photos[0]
}

function asText(value: unknown): string {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>
    return String(record.occupation ?? record.highest_education ?? '')
  }
  return ''
}

export function ProfileCard({
  profile,
  onInterest,
  onShortlist,
}: {
  profile: any
  onInterest?: () => void
  onShortlist?: () => void
}) {
  const photoObj = pickPhoto(profile)
  const photo = photoObj?.thumbnail_url || photoObj?.url
  const occupation = asText(profile.occupation)
  const education = asText(profile.education)
  const city = profile.city || profile.location?.city || ''
  const state = profile.state || profile.location?.state || ''
  const business = profile.business as
    | { id?: string; business_name?: string; logo_url?: string; verified?: boolean }
    | undefined
  const shortlisted = Boolean(profile.is_shortlisted ?? profile.shortlisted)

  return (
    <div className="group overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[3/4] overflow-hidden">
        {photo ? (
          <img
            src={photo}
            alt={profile.full_name || 'Profile photo'}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/40 to-accent/10">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/80 shadow-md">
              <User className="h-12 w-12 text-primary/60" />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />

        {business?.business_name ? (
          <Link
            to={business.id ? `/businesses/${business.id}` : '#'}
            onClick={(event) => event.stopPropagation()}
            className="absolute left-3 top-3 inline-flex max-w-[70%] items-center gap-1.5 rounded-full bg-white/95 py-1 pl-1 pr-2.5 text-[10px] font-semibold text-foreground shadow-sm backdrop-blur transition hover:bg-white"
            title={`${business.business_name} — Powered by PelliJodi`}
          >
            <BusinessLogo
              name={business.business_name}
              logoUrl={business.logo_url}
              size="xs"
              className="h-6 w-6 rounded-full border-0 shadow-none"
              imgClassName="p-0.5"
            />
            <span className="truncate">{business.business_name}</span>
            {business.verified ? (
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#B8860B]" aria-label="Verified business" />
            ) : null}
          </Link>
        ) : null}

        {profile.match_score != null && (
          <div className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-primary backdrop-blur">
            {profile.match_score}% match
          </div>
        )}

        {profile.business && !business?.business_name ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-primary backdrop-blur">
            Business profile
          </span>
        ) : null}

        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <div className="flex items-center gap-1.5 font-serif text-xl font-bold">
            <span className="truncate">{profile.full_name}</span>
            {profile.age != null ? <span className="font-normal">, {profile.age}</span> : null}
            {profile.verified ? (
              <BadgeCheck className="h-4 w-4 shrink-0 text-[#F1DB9B]" aria-label="Verified profile" />
            ) : null}
          </div>
          <div className="truncate text-xs opacity-90">
            {[occupation, city].filter(Boolean).join(' · ') || 'Profile details'}
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{education || '—'}</span>
          </span>
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{[city, state].filter(Boolean).join(', ') || '—'}</span>
          </span>
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" className="flex-1" onClick={onInterest}>
            Send Interest
          </Button>
          <Button size="sm" variant="outline" className="px-3" onClick={onShortlist} aria-label="Shortlist profile">
            <Heart className={cn('h-4 w-4', shortlisted && 'fill-accent text-accent')} />
          </Button>
        </div>
      </div>
    </div>
  )
}
