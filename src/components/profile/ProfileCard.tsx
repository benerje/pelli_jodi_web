import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Check, GraduationCap, Heart, MapPin, MoreVertical, Trash2, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/Modal'
import { BusinessLogo } from '@/components/partner/BusinessIdentity'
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
    <div className="group overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/profiles/${profile.id}`} className="relative block aspect-[3/4] overflow-hidden">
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

        {isSuperAdmin ? (
          <div className="absolute right-3 top-12 z-20">
            <button
              type="button"
              aria-label="Profile actions"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen((v) => !v) }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-foreground shadow-sm backdrop-blur hover:bg-white"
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
          <label className="absolute left-3 top-12 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur">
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
      </Link>
      <div className="p-4">
        <Link to={`/profiles/${profile.id}`} className="block">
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
        </Link>
        <div className="mt-3 flex gap-2">
          {interestSent ? (
            <Button size="sm" variant="outline" className="flex-1 border-green-200 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800" onClick={onRevokeInterest}>
              <Check className="h-4 w-4" /> Sent · Revoke
            </Button>
          ) : (
            <Button size="sm" className="flex-1" onClick={onInterest}>
              Send Interest
            </Button>
          )}
          <Button size="sm" variant={shortlisted ? 'secondary' : 'outline'} className="px-3" onClick={onShortlist} aria-label={shortlisted ? 'Remove from shortlist' : 'Shortlist profile'} title={shortlisted ? 'Remove from shortlist' : 'Shortlist'}>
            <Heart className={cn('h-4 w-4', shortlisted && 'fill-accent text-accent')} />
          </Button>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onOpenChange={(open) => { if (!deleting) { setDeleteOpen(open); if (!open) setDeleteReason('') } }}
        title="Delete profile"
        description={`This will hide ${profile.full_name || 'this profile'} from discovery. Please provide a reason.`}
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
