import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Briefcase, Check, GraduationCap, Heart, MapPin, MoreVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/Modal'
import { BusinessLogo } from '@/components/partner/BusinessIdentity'
import { NoPhotoGlass } from '@/components/profile/NoPhotoGlass'
import { useToast } from '@/components/ui/Toast'
import { apiClient } from '@/services/api/client'
import { useSessionStore } from '@/store/sessionStore'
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
  onRevokeInterest,
  onShortlist,
  onDeleted,
  selectable = false,
  selected = false,
  onSelectToggle,
}: {
  profile: any
  onInterest?: () => void
  onRevokeInterest?: () => void
  onShortlist?: () => void
  onDeleted?: () => void
  selectable?: boolean
  selected?: boolean
  onSelectToggle?: () => void
}) {
  const role = useSessionStore((s) => s.role)
  const toast = useToast()
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteReason, setDeleteReason] = useState('')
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
  const rawInterest = profile.interest_status
  const interestStatus = typeof rawInterest === 'string' ? rawInterest : (rawInterest?.status || '')
  const interestDirection = typeof rawInterest === 'object' && rawInterest ? rawInterest.direction : ''
  const interestSent = Boolean(profile.interest_sent)
    || (typeof rawInterest === 'string' ? ['sent', 'pending', 'accepted'].includes(rawInterest) : false)
    || (interestDirection === 'sent' && ['pending', 'accepted'].includes(String(interestStatus)))
    || (interestDirection !== 'sent' && ['accepted'].includes(String(interestStatus)))
  const isSuperAdmin = role === 'super_admin'

  const handleDeleteProfile = async () => {
    const reason = deleteReason.trim()
    if (reason.length < 3) {
      toast.error('Enter a reason (at least 3 characters).')
      return
    }
    setDeleting(true)
    try {
      await apiClient.post(`/admin/profiles/${profile.id}/delete/`, { reason })
      toast.success('Profile deleted.')
      setDeleteOpen(false)
      setDeleteReason('')
      setMenuOpen(false)
      onDeleted?.()
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.message || e?.message || 'Could not delete profile.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-primary/10 bg-white shadow-[0_8px_28px_-12px_rgba(42,23,51,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_20px_44px_-16px_rgba(42,23,51,0.22)]">
      <Link to={`/profiles/${profile.id}`} className="relative block aspect-[1/1] overflow-hidden">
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

        {profile.match_score != null && (
          <div className="absolute right-3 top-3 rounded-full border border-white/75 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#49264F] shadow-sm backdrop-blur-md">
            {profile.match_score}% match
          </div>
        )}

        {profile.business && !business?.business_name ? (
          <span className="absolute left-3 top-3 rounded-full border border-white/75 bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-[#49264F] shadow-sm backdrop-blur-md">
            Business profile
          </span>
        ) : null}

        {isSuperAdmin ? (
          <div className="absolute right-3 top-12 z-20">
            <button
              type="button"
              aria-label="Profile actions"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen((v) => !v) }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/75 bg-white/85 text-foreground shadow-sm backdrop-blur-md hover:bg-white"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen ? (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-border/60 bg-white p-1.5 shadow-xl">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(false); setDeleteOpen(true) }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" /> Delete profile
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {isSuperAdmin && selectable ? (
          <label className="absolute left-3 top-12 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/75 bg-white/85 shadow-sm backdrop-blur-md">
            <input
              type="checkbox"
              checked={selected}
              onChange={(e) => { e.stopPropagation(); onSelectToggle?.() }}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Select ${profile.full_name || 'profile'}`}
              className="h-4 w-4 rounded border-border text-primary accent-[#5B2D6E]"
            />
          </label>
        ) : null}

        {profile.verified ? (
          <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#8A6100] shadow-sm backdrop-blur-md">
            <BadgeCheck className="h-3 w-3 text-[#B8860B]" aria-label="Verified profile" /> Verified
          </span>
        ) : null}
      </Link>
      {business?.business_name ? (
        <Link
          to={business.id ? `/businesses/${business.id}/profiles` : '#'}
          className="absolute left-3 top-3 z-10 inline-flex max-w-[68%] items-center gap-1.5 rounded-full border border-white/75 bg-white/85 py-0.5 pl-0.5 pr-2.5 text-[10px] font-semibold text-foreground shadow-sm backdrop-blur-md transition hover:bg-white"
          title={`${business.business_name} — Powered by PelliJodi`}
        >
          <BusinessLogo
            name={business.business_name}
            logoUrl={business.logo_url}
            size="xs"
            className="h-5 w-5 rounded-full border-0 shadow-none"
            imgClassName="p-0.5"
          />
          <span className="truncate">{business.business_name}</span>
          {business.verified ? (
            <BadgeCheck className="h-3 w-3 shrink-0 text-[#B8860B]" aria-label="Verified business" />
          ) : null}
        </Link>
      ) : null}
      <div className="flex flex-1 flex-col p-4">
        <Link to={`/profiles/${profile.id}`} className="block min-w-0">
          <div className="flex items-baseline gap-1.5">
            <h3 className="truncate font-serif text-[17px] font-bold leading-snug tracking-tight text-[#1F1226] transition group-hover:text-primary">
              {profile.full_name}
            </h3>
            {profile.age != null ? (
              <span className="shrink-0 font-serif text-[15px] font-medium text-muted-foreground">
                {profile.age}
              </span>
            ) : null}
          </div>
          {occupation ? (
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-primary/85">
              <Briefcase className="h-3 w-3 shrink-0" />
              <span className="truncate">{occupation}</span>
            </p>
          ) : null}
        </Link>

        <dl className="mt-3 space-y-2 border-t border-border/50 pt-3 text-xs">
          <div className="flex items-center gap-2.5">
            <dt className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5EFF9] text-primary">
              <GraduationCap className="h-3.5 w-3.5" />
            </dt>
            <dd className="min-w-0 truncate text-foreground/85">{education || '—'}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <dt className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5EFF9] text-primary">
              <MapPin className="h-3.5 w-3.5" />
            </dt>
            <dd className="min-w-0 truncate text-foreground/85">
              {[city, state].filter(Boolean).join(', ') || '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex gap-2 pt-4">
          {interestSent ? (
            <Button size="sm" variant="outline" className="flex-1 rounded-full border-green-200 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800" onClick={onRevokeInterest}>
              <Check className="h-4 w-4" /> Sent · Revoke
            </Button>
          ) : (
            <Button size="sm" className="flex-1 rounded-full bg-[#2A1733] text-white shadow-sm hover:bg-[#49264F]" onClick={onInterest}>
              Send Interest
            </Button>
          )}
          <Button size="sm" variant={shortlisted ? 'secondary' : 'outline'} className="rounded-full px-3" onClick={onShortlist} aria-label={shortlisted ? 'Remove from shortlist' : 'Shortlist profile'} title={shortlisted ? 'Remove from shortlist' : 'Shortlist'}>
            <Heart className={cn('h-4 w-4', shortlisted && 'fill-accent text-accent')} />
          </Button>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onOpenChange={(open) => { if (!deleting) { setDeleteOpen(open); if (!open) setDeleteReason('') } }}
        title="Delete profile"
        description={`This will permanently delete ${profile.full_name || 'this profile'} and remove it from discovery and matches. Please provide a reason.`}
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setDeleteOpen(false)} disabled={deleting}>Cancel</Button>
            <Button type="button" onClick={() => void handleDeleteProfile()} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              <Trash2 className="h-4 w-4" /> {deleting ? 'Deleting...' : 'Delete profile'}
            </Button>
          </>
        }
      >
        <div>
          <label htmlFor={`delete-reason-${profile.id}`} className="mb-1.5 block text-sm font-medium text-foreground">Reason</label>
          <textarea
            id={`delete-reason-${profile.id}`}
            value={deleteReason}
            onChange={(e) => setDeleteReason(e.target.value)}
            placeholder="Reason for deleting this profile"
            className="min-h-[110px] w-full rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </Modal>
    </div>
  )
}
