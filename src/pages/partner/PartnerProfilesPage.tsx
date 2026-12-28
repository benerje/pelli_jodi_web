import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Archive,
  BadgeCheck,
  Eye,
  EyeOff,
  Globe2,
  Heart,
  ImagePlus,
  Images,
  Lock,
  LockOpen,
  MoreHorizontal,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { NoPhotoGlass } from '@/components/profile/NoPhotoGlass'
import { RangeSlider } from '@/components/ui/RangeSlider'
import { formatHeightFeet } from '@/lib/height'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown'
import { inputClass, selectClass } from '@/components/ui/form'
import { StatusPill } from '@/components/partner/BusinessIdentity'
import { PhotoManager } from '@/components/partner/PhotoManager'
import { ProfilePreview, modelFromDetail } from '@/components/partner/ProfilePreview'
import {
  deletePartnerProfile,
  getPartnerProfile,
  listPartnerProfiles,
  lockPartnerProfile,
  publishPartnerProfile,
  unlockPartnerProfile,
  unpublishPartnerProfile,
  updatePartnerProfile,
  type PartnerProfileCard,
} from '@/services/api/partner'
import { formatNumber, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'

const AGE_MIN = 18
const AGE_MAX = 60
const HEIGHT_MIN_CM = 122
const HEIGHT_MAX_CM = 213

const EMPTY_ADV_FILTERS = {
  gender: '',
  marital_status: '',
  min_age: '',
  max_age: '',
  min_height_cm: '',
  max_height_cm: '',
  religion: '',
  community: '',
  mother_tongue: '',
  education: '',
  occupation: '',
  city: '',
  state: '',
  locked: '',
  hide_contact: '',
  has_photo: '',
  verified: '',
  has_views: '',
  has_interests: '',
}

type AdvFilters = typeof EMPTY_ADV_FILTERS

const RELIGION_OPTIONS = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Parsi', 'Jewish', 'Spiritual', 'Other']
const COMMUNITY_OPTIONS = [
  'Kamma', 'Reddy', 'Kapu', 'Brahmin', 'Vysya', 'Arya Vysya', 'Velama', 'Raju', 'Padmasali', 'Goud',
  'Yadav', 'Balija', 'Naidu', 'Banjara', 'Mala', 'Madiga', 'Telaga', 'Ontari', 'Kshatriya',
  'Nair', 'Ezhava', 'Vokkaliga', 'Lingayat', 'Mudaliar', 'Pillai', 'Chettiar', 'Gounder', 'Vanniyar', 'Nadar', 'Thevar',
  'Maratha', 'Patel', 'Agarwal', 'Bania', 'Kayastha', 'Rajput', 'Jat', 'Khatri', 'Arora',
  'Sunni', 'Shia', 'Syrian Christian', 'Roman Catholic', 'Protestant', 'Other',
]
const LANGUAGE_OPTIONS = ['Telugu', 'Hindi', 'English', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Gujarati', 'Bengali', 'Odia', 'Punjabi', 'Urdu', 'Other']
const EDUCATION_OPTIONS = [
  'High School / SSC', 'Intermediate / 12th', 'Diploma',
  'B.Tech', 'B.E', 'B.Sc', 'B.Com', 'B.A', 'BBA', 'BCA', 'B.Arch', 'B.Pharm',
  'MBBS', 'BDS', 'BAMS', 'BHMS', 'LLB',
  'M.Tech', 'M.E', 'M.Sc', 'M.Com', 'M.A', 'MBA', 'MCA', 'M.Arch', 'M.Pharm',
  'MD', 'MS', 'MDS', 'LLM',
  'CA', 'CS', 'ICWA / CMA', 'Ph.D', 'Other',
]
const MARITAL_OPTIONS = [
  { value: 'never_married', label: 'Never married' },
  { value: 'divorced', label: 'Divorced' },
  { value: 'widowed', label: 'Widowed' },
  { value: 'awaiting_divorce', label: 'Awaiting divorce' },
]

const ADV_FILTER_LABELS: Record<keyof AdvFilters, string> = {
  gender: 'Gender',
  marital_status: 'Marital',
  min_age: 'Min age',
  max_age: 'Max age',
  min_height_cm: 'Min height',
  max_height_cm: 'Max height',
  religion: 'Religion',
  community: 'Caste / Community',
  mother_tongue: 'Language',
  education: 'Education',
  occupation: 'Occupation',
  city: 'City',
  state: 'State',
  locked: 'Lock',
  hide_contact: 'Contact',
  has_photo: 'Photo',
  verified: 'Verified',
  has_views: 'Views',
  has_interests: 'Interests',
}

function formatFilterChipValue(key: keyof AdvFilters, value: string): string {
  if (key === 'gender') return value === 'female' ? 'Female' : 'Male'
  if (key === 'marital_status') return MARITAL_OPTIONS.find((o) => o.value === value)?.label || value
  if (key === 'min_height_cm' || key === 'max_height_cm') return formatHeightFeet(Number(value)) || value
  if (key === 'locked') return value === 'true' ? 'Locked' : 'Unlocked'
  if (key === 'hide_contact') return value === 'true' ? 'Hidden' : 'Visible'
  if (key === 'has_photo') return value === 'true' ? 'With photo' : 'No photo'
  if (key === 'verified') return value === 'true' ? 'Verified' : 'Unverified'
  if (key === 'has_views') return 'With views'
  if (key === 'has_interests') return 'With interests'
  return value
}

function ProfileCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-white shadow-sm">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
        </div>
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-8 flex-1 rounded-full" />
          <Skeleton className="h-8 flex-1 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
    </div>
  )
}

function PartnerProfileCardView({
  profile,
  busy,
  onView,
  onEdit,
  onPublish,
  onUnpublish,
  onLock,
  onUnlock,
  onToggleContact,
  onManagePhotos,
  onDelete,
}: {
  profile: PartnerProfileCard
  busy: boolean
  onView: () => void
  onEdit: () => void
  onPublish: () => void
  onUnpublish: () => void
  onLock: () => void
  onUnlock: () => void
  onToggleContact: () => void
  onManagePhotos: () => void
  onDelete: () => void
}) {
  const photo = profile.primary_photo?.thumbnail_url || profile.primary_photo?.url
  const location = [profile.city, profile.state].filter(Boolean).join(', ')
  const canPublish = profile.status === 'draft' || profile.status === 'unpublished'
  const isPublished = profile.status === 'active'

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-[0_4px_18px_-8px_rgba(42,23,51,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_14px_30px_-14px_rgba(42,23,51,0.2)]">
      <div className="relative h-48 overflow-hidden">
        {photo ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F7F3FA]">
            <img
              src={photo}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
            />
            <div className="pointer-events-none absolute inset-0 bg-white/20 backdrop-blur-sm" aria-hidden="true" />
            <img
              src={photo}
              alt={`${profile.full_name || 'Profile'} primary photo`}
              loading="lazy"
              className="relative z-10 h-full w-auto max-w-full object-contain drop-shadow-[0_6px_16px_rgba(31,18,38,0.18)] transition duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <NoPhotoGlass name={profile.full_name} label="No photo" size="sm" showLabel={false} />
        )}

        <div className="absolute left-2.5 top-2.5 z-20 flex flex-wrap items-center gap-1">
          <StatusPill status={profile.status} />
          {profile.is_locked ? (
            <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-200 bg-amber-50/90 px-2 py-0.5 text-[10px] font-semibold text-amber-800 backdrop-blur-md">
              <Lock className="h-2.5 w-2.5" /> Locked
            </span>
          ) : null}
          {profile.visibility === 'hidden' && isPublished ? (
            <span className="inline-flex items-center rounded-full border border-white/75 bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-slate-600 backdrop-blur-md">
              Hidden
            </span>
          ) : null}
        </div>

        {profile.photo_count > 0 ? (
          <span className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-[#2A1733] shadow-sm backdrop-blur-md">
            <Images className="h-3 w-3" /> {profile.photo_count}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <h3 className="truncate font-serif text-[15px] font-bold leading-snug tracking-tight text-[#1F1226]">
              {profile.full_name || 'Unnamed profile'}
            </h3>
            {profile.age != null ? (
              <span className="shrink-0 font-serif text-[13px] font-medium text-muted-foreground">
                {profile.age}
              </span>
            ) : null}
            {profile.verified ? (
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#B8860B]" aria-label="Verified profile" />
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {[profile.highest_education, profile.occupation, location].filter(Boolean).join(' · ') ||
              'Complete the profile details'}
          </p>
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
              profile.is_publicly_visible
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-border bg-muted/70 text-muted-foreground'
            )}
          >
            <Globe2 className="h-2.5 w-2.5" />
            {profile.is_publicly_visible ? 'In discovery' : 'Hidden'}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
              profile.hide_contact
                ? 'border-border bg-muted/70 text-muted-foreground'
                : 'border-sky-200 bg-sky-50 text-sky-700'
            )}
          >
            {profile.hide_contact ? <EyeOff className="h-2.5 w-2.5" /> : <Eye className="h-2.5 w-2.5" />}
            {profile.hide_contact ? 'Contact hidden' : 'Contact visible'}
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-3 divide-x divide-border/60 rounded-xl border border-border/50 bg-[#FBF8FC] py-1.5 text-center">
          <div>
            <p className="font-serif text-sm font-bold leading-tight text-foreground">{formatNumber(profile.profile_views)}</p>
            <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">Views</p>
          </div>
          <div>
            <p className="font-serif text-sm font-bold leading-tight text-foreground">{formatNumber(profile.interests_received)}</p>
            <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">Interests</p>
          </div>
          <div>
            <p
              className={cn(
                'font-serif text-sm font-bold leading-tight',
                profile.pending_interests > 0 ? 'text-primary' : 'text-foreground'
              )}
            >
              {formatNumber(profile.pending_interests)}
            </p>
            <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">Pending</p>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Heart className="h-2.5 w-2.5" /> {timeAgo(profile.created_at)}
          </span>
          <span>Updated {timeAgo(profile.updated_at)}</span>
        </div>

        <div className="mt-auto pt-2.5">
          <div className="flex items-center gap-1.5 border-t border-border/50 pt-2.5">
            <Button type="button" size="sm" variant="outline" className="h-8 flex-1 border-border px-2.5 text-xs text-foreground" onClick={onView}>
              <Eye className="h-3 w-3" /> View
            </Button>
            <Button type="button" size="sm" className="h-8 flex-1 px-2.5 text-xs" onClick={onEdit}>
              <Pencil className="h-3 w-3" /> Edit
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`More actions for ${profile.full_name || 'profile'}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-white text-muted-foreground transition hover:border-primary/40 hover:text-primary disabled:opacity-50"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[232px]">
              <DropdownMenuLabel>Profile actions</DropdownMenuLabel>
              {canPublish ? (
                <DropdownMenuItem onSelect={onPublish} disabled={busy}>
                  <Send className="h-4 w-4 text-primary" /> Publish profile
                </DropdownMenuItem>
              ) : null}
              {isPublished ? (
                <DropdownMenuItem onSelect={onUnpublish} disabled={busy}>
                  <Archive className="h-4 w-4 text-muted-foreground" /> Unpublish profile
                </DropdownMenuItem>
              ) : null}
              {profile.is_locked ? (
                <DropdownMenuItem onSelect={onUnlock} disabled={busy}>
                  <LockOpen className="h-4 w-4 text-emerald-600" /> Unlock profile
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={onLock} disabled={busy}>
                  <Lock className="h-4 w-4 text-amber-600" /> Lock profile
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={onToggleContact} disabled={busy}>
                {profile.hide_contact ? (
                  <>
                    <Eye className="h-4 w-4 text-sky-600" /> Show contact number
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4 text-muted-foreground" /> Hide contact number
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onManagePhotos} disabled={busy}>
                <Images className="h-4 w-4 text-primary" /> Manage photos
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem danger onSelect={onDelete} disabled={busy}>
                <Trash2 className="h-4 w-4" /> Delete profile
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function PartnerProfilesPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const toast = useToast()

  const [searchInput, setSearchInput] = useState('')
  const [status, setStatus] = useState(() => searchParams.get('status') || '')
  const [sort, setSort] = useState('recent')
  const [advOpen, setAdvOpen] = useState(false)
  const [adv, setAdv] = useState<AdvFilters>(() => ({
    ...EMPTY_ADV_FILTERS,
    locked: searchParams.get('locked') || '',
    has_views: searchParams.get('has_views') || '',
    has_interests: searchParams.get('has_interests') || '',
  }))
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [photosId, setPhotosId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PartnerProfileCard | null>(null)

  const updateAdv = <K extends keyof AdvFilters>(key: K, value: AdvFilters[K]) => {
    setAdv((prev) => ({ ...prev, [key]: value }))
  }

  const activeAdvEntries = (Object.keys(EMPTY_ADV_FILTERS) as (keyof AdvFilters)[])
    .map((key) => ({ key, value: adv[key].trim() }))
    .filter((entry) => entry.value !== '')

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['partner', 'profiles', 'all'],
    queryFn: () => listPartnerProfiles({ all: 'true' }),
    placeholderData: (previous) => previous,
    staleTime: 15_000,
  })

  const invalidatePartner = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['partner', 'profiles'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'plans'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'profile'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'activity'] }),
    ])
  }

  const runAction = async (
    profile: PartnerProfileCard,
    action: string,
    fn: () => Promise<unknown>,
    successMessage: string
  ) => {
    const key = `${profile.id}:${action}`
    setPendingAction(key)
    try {
      await fn()
      await invalidatePartner()
      toast.success(successMessage)
    } catch (err) {
      toast.error((err as Error).message || 'Could not update the profile. Please try again.')
    } finally {
      setPendingAction(null)
    }
  }

  const viewQuery = useQuery({
    queryKey: ['partner', 'profile', viewId],
    queryFn: () => getPartnerProfile(viewId as string),
    enabled: Boolean(viewId),
  })

  const photosQuery = useQuery({
    queryKey: ['partner', 'profile', photosId],
    queryFn: () => getPartnerProfile(photosId as string),
    enabled: Boolean(photosId),
  })

  const allProfiles = data?.data ?? []
  const educationChoices = useMemo(() => {
    const seen = new Set(EDUCATION_OPTIONS.map((o) => o.toLowerCase()))
    const extra: string[] = []
    for (const p of allProfiles) {
      const edu = (p.highest_education || '').trim()
      if (edu && !seen.has(edu.toLowerCase())) {
        seen.add(edu.toLowerCase())
        extra.push(edu)
      }
    }
    return [...extra, ...EDUCATION_OPTIONS]
  }, [allProfiles])
  const communityChoices = useMemo(() => {
    const seen = new Set(COMMUNITY_OPTIONS.map((o) => o.toLowerCase()))
    const extra: string[] = []
    for (const p of allProfiles) {
      const comm = (p.community || '').trim()
      if (comm && !seen.has(comm.toLowerCase())) {
        seen.add(comm.toLowerCase())
        extra.push(comm)
      }
    }
    return [...extra, ...COMMUNITY_OPTIONS]
  }, [allProfiles])
  const queryText = searchInput.trim().toLowerCase()

  const profiles = useMemo(() => {
    const minAge = adv.min_age.trim() ? Number(adv.min_age) : null
    const maxAge = adv.max_age.trim() ? Number(adv.max_age) : null
    const minHeight = adv.min_height_cm.trim() ? Number(adv.min_height_cm) : null
    const maxHeight = adv.max_height_cm.trim() ? Number(adv.max_height_cm) : null
    const communityFilter = adv.community.trim().toLowerCase()
    const educationFilter = adv.education.trim().toLowerCase()
    const occupationFilter = adv.occupation.trim().toLowerCase()
    const cityFilter = adv.city.trim().toLowerCase()
    const stateFilter = adv.state.trim().toLowerCase()
    const religionFilter = adv.religion.trim().toLowerCase()
    const tongueFilter = adv.mother_tongue.trim().toLowerCase()

    const filtered = allProfiles.filter((profile) => {
      if (status && profile.status !== status) return false
      if (adv.gender && profile.gender !== adv.gender) return false
      if (adv.marital_status && profile.marital_status !== adv.marital_status) return false
      if (minAge != null && (profile.age == null || profile.age < minAge)) return false
      if (maxAge != null && (profile.age == null || profile.age > maxAge)) return false
      if (minHeight != null && (profile.height_cm == null || profile.height_cm < minHeight)) return false
      if (maxHeight != null && (profile.height_cm == null || profile.height_cm > maxHeight)) return false
      if (religionFilter && (profile.religion || '').toLowerCase() !== religionFilter) return false
      if (communityFilter && !(profile.community || '').toLowerCase().includes(communityFilter)) return false
      if (tongueFilter && (profile.mother_tongue || '').toLowerCase() !== tongueFilter) return false
      if (educationFilter && !(profile.highest_education || '').toLowerCase().includes(educationFilter)) return false
      if (occupationFilter && !(profile.occupation || '').toLowerCase().includes(occupationFilter)) return false
      if (cityFilter && !(profile.city || '').toLowerCase().includes(cityFilter)) return false
      if (stateFilter && !(profile.state || '').toLowerCase().includes(stateFilter)) return false
      if (adv.locked === 'true' && !profile.is_locked) return false
      if (adv.locked === 'false' && profile.is_locked) return false
      if (adv.hide_contact === 'true' && !profile.hide_contact) return false
      if (adv.hide_contact === 'false' && profile.hide_contact) return false
      if (adv.has_photo === 'true' && profile.photo_count <= 0 && !profile.primary_photo) return false
      if (adv.has_photo === 'false' && (profile.photo_count > 0 || Boolean(profile.primary_photo))) return false
      if (adv.verified === 'true' && !profile.verified) return false
      if (adv.verified === 'false' && profile.verified) return false
      if (adv.has_views === 'true' && profile.profile_views <= 0) return false
      if (adv.has_interests === 'true' && profile.interests_received <= 0) return false

      if (queryText) {
        const haystack = [
          profile.full_name,
          profile.city,
          profile.state,
          profile.religion,
          profile.community,
          profile.highest_education,
          profile.occupation,
          profile.mother_tongue,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(queryText)) return false
      }
      return true
    })

    const sorted = [...filtered]
    sorted.sort((a, b) => {
      if (sort === 'name') {
        return (a.full_name || '').localeCompare(b.full_name || '')
      }
      if (sort === 'oldest') {
        return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
      }
      if (sort === 'age_asc') {
        return (a.age ?? Number.POSITIVE_INFINITY) - (b.age ?? Number.POSITIVE_INFINITY)
      }
      if (sort === 'age_desc') {
        return (b.age ?? Number.NEGATIVE_INFINITY) - (a.age ?? Number.NEGATIVE_INFINITY)
      }
      const bTime = new Date(b.updated_at || b.created_at || 0).getTime()
      const aTime = new Date(a.updated_at || a.created_at || 0).getTime()
      return bTime - aTime
    })
    return sorted
  }, [allProfiles, adv, queryText, sort, status])

  const hasFilters = Boolean(queryText || status || sort !== 'recent' || activeAdvEntries.length > 0)

  const applySearch = (event: React.FormEvent) => {
    event.preventDefault()
  }

  const clearFilters = () => {
    setSearchInput('')
    setStatus('')
    setSort('recent')
    setAdv(EMPTY_ADV_FILTERS)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    await deletePartnerProfile(deleteTarget.id)
    setDeleteTarget(null)
    await invalidatePartner()
    toast.success('Profile deleted. It is no longer visible anywhere on PelliJodi.')
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-4 px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      <section className="rounded-2xl border border-border/60 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/50 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
              <Users className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-serif text-base font-bold leading-tight text-foreground sm:text-lg">
                Your profile catalogue
              </h2>
              <p className="truncate text-xs text-muted-foreground">
                Drafts stay private until published. Locked profiles are hidden from discovery.
              </p>
            </div>
          </div>
          <Link to="/partner/profiles/new" className="shrink-0">
            <Button size="sm" className="h-9 px-3.5 text-xs">
              <PlusCircle className="h-3.5 w-3.5" /> Add New Profile
            </Button>
          </Link>
        </div>

        <form onSubmit={applySearch} className="grid items-center gap-2 pt-3 md:grid-cols-[1fr_150px_155px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, city, education, occupation…"
              aria-label="Search profiles"
              className={cn(inputClass, 'h-9 pl-9 text-xs')}
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
            }}
            aria-label="Filter by profile status"
            className={cn(selectClass, 'h-9 text-xs')}
          >
            <option value="">All statuses</option>
            <option value="active">Published</option>
            <option value="draft">Draft</option>
            <option value="unpublished">Unpublished</option>
            <option value="suspended">Suspended</option>
          </select>
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value)
            }}
            aria-label="Sort profiles"
            className={cn(selectClass, 'h-9 text-xs')}
          >
            <option value="recent">Recently updated</option>
            <option value="name">Name (A–Z)</option>
            <option value="oldest">Oldest first</option>
            <option value="age_asc">Age: low to high</option>
            <option value="age_desc">Age: high to low</option>
          </select>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAdvOpen((open) => !open)}
              className={cn(
                'h-9 gap-1.5 border-border px-3 py-0 text-xs leading-none',
                (advOpen || activeAdvEntries.length > 0) && 'border-primary/40 bg-primary/5 text-primary'
              )}
              aria-expanded={advOpen}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeAdvEntries.length > 0 ? (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {activeAdvEntries.length}
                </span>
              ) : null}
            </Button>
            <Button type="submit" size="sm" className="h-9 flex-1 px-3.5 py-0 text-xs leading-none md:flex-none">
              <Search className="h-3.5 w-3.5" /> <span>Search</span>
            </Button>
            {hasFilters || searchInput ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 px-2.5 py-0 text-xs leading-none text-muted-foreground"
                onClick={clearFilters}
              >
                Reset
              </Button>
            ) : null}
          </div>
        </form>

        {advOpen ? (
          <div className="mt-3 grid gap-2.5 border-t border-border/50 pt-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Gender</span>
              <select value={adv.gender} onChange={(e) => updateAdv('gender', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">Any</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Marital status</span>
              <select value={adv.marital_status} onChange={(e) => updateAdv('marital_status', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">Any</option>
                {MARITAL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            <RangeSlider
              label="Age range"
              min={AGE_MIN}
              max={AGE_MAX}
              value={[
                adv.min_age.trim() ? Number(adv.min_age) : AGE_MIN,
                adv.max_age.trim() ? Number(adv.max_age) : AGE_MAX,
              ]}
              formatValue={(v) => `${v} yrs`}
              onChange={([nextMin, nextMax]) => {
                setAdv((prev) => ({
                  ...prev,
                  min_age: nextMin <= AGE_MIN ? '' : String(nextMin),
                  max_age: nextMax >= AGE_MAX ? '' : String(nextMax),
                }))
              }}
              className="sm:col-span-2"
            />
            <RangeSlider
              label="Height range"
              min={HEIGHT_MIN_CM}
              max={HEIGHT_MAX_CM}
              value={[
                adv.min_height_cm.trim() ? Number(adv.min_height_cm) : HEIGHT_MIN_CM,
                adv.max_height_cm.trim() ? Number(adv.max_height_cm) : HEIGHT_MAX_CM,
              ]}
              formatValue={(v) => formatHeightFeet(v) || `${v} cm`}
              onChange={([nextMin, nextMax]) => {
                setAdv((prev) => ({
                  ...prev,
                  min_height_cm: nextMin <= HEIGHT_MIN_CM ? '' : String(nextMin),
                  max_height_cm: nextMax >= HEIGHT_MAX_CM ? '' : String(nextMax),
                }))
              }}
              className="sm:col-span-2"
            />
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Religion</span>
              <select value={adv.religion} onChange={(e) => updateAdv('religion', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">Any</option>
                {RELIGION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Caste / Community</span>
              <select value={adv.community} onChange={(e) => updateAdv('community', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">Any</option>
                {communityChoices.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Mother tongue</span>
              <select value={adv.mother_tongue} onChange={(e) => updateAdv('mother_tongue', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">Any</option>
                {LANGUAGE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Education</span>
              <select value={adv.education} onChange={(e) => updateAdv('education', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">Any</option>
                {educationChoices.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Occupation</span>
              <input type="text" value={adv.occupation} onChange={(e) => updateAdv('occupation', e.target.value)} placeholder="e.g. Engineer" className={cn(inputClass, 'h-8 text-xs')} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">City</span>
              <input type="text" value={adv.city} onChange={(e) => updateAdv('city', e.target.value)} placeholder="e.g. Hyderabad" className={cn(inputClass, 'h-8 text-xs')} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">State</span>
              <input type="text" value={adv.state} onChange={(e) => updateAdv('state', e.target.value)} placeholder="e.g. Telangana" className={cn(inputClass, 'h-8 text-xs')} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Lock status</span>
              <select value={adv.locked} onChange={(e) => updateAdv('locked', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">All</option>
                <option value="false">Unlocked</option>
                <option value="true">Locked</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Contact</span>
              <select value={adv.hide_contact} onChange={(e) => updateAdv('hide_contact', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">All</option>
                <option value="false">Visible</option>
                <option value="true">Hidden</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Photo</span>
              <select value={adv.has_photo} onChange={(e) => updateAdv('has_photo', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">All</option>
                <option value="true">With photo</option>
                <option value="false">No photo</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Verification</span>
              <select value={adv.verified} onChange={(e) => updateAdv('verified', e.target.value)} className={cn(selectClass, 'h-8 text-xs')}>
                <option value="">All</option>
                <option value="true">Verified</option>
                <option value="false">Unverified</option>
              </select>
            </label>
          </div>
        ) : null}

        {activeAdvEntries.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border/40 pt-2.5">
            {activeAdvEntries.map(({ key, value }) => (
              <button
                key={key}
                type="button"
                onClick={() => updateAdv(key, '')}
                className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-0.5 text-[11px] font-medium text-primary transition hover:bg-primary/10"
              >
                <span className="text-muted-foreground">{ADV_FILTER_LABELS[key]}:</span>{' '}
                <span>{formatFilterChipValue(key, value)}</span>
                <X className="h-3 w-3 opacity-70" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAdv(EMPTY_ADV_FILTERS)}
              className="px-1.5 text-[11px] font-semibold text-muted-foreground hover:text-primary"
            >
              Clear all
            </button>
          </div>
        ) : null}
      </section>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProfileCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-3xl border border-border/60 bg-white px-6 py-16 text-center shadow-sm">
          <RefreshCw className="mx-auto h-8 w-8 text-destructive/70" />
          <h3 className="mt-3 font-serif text-lg font-bold text-foreground">We couldn't load your profiles</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {(error as Error)?.message || 'Please try again.'}
          </p>
          <Button className="mt-5" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Retry
          </Button>
        </div>
      ) : profiles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-primary">
            {hasFilters ? <Search className="h-7 w-7" /> : <ImagePlus className="h-7 w-7" />}
          </div>
          <h3 className="mt-4 font-serif text-xl font-bold text-foreground">
            {hasFilters ? 'No profiles match these filters' : 'Your profile catalogue is empty'}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {hasFilters
              ? 'Try a different name, status or sort order. Your drafts and published profiles are all searchable here.'
              : 'Add your first candidate profile using the guided 6-step flow. Save it as a draft, add photos, then publish when ready.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
            <Link to="/partner/profiles/new">
              <Button>
                <PlusCircle className="h-4 w-4" /> Add New Profile
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
            <span>
              {profiles.length === allProfiles.length ? (
                <>
                  Showing <span className="font-semibold text-foreground">{profiles.length}</span> profile{profiles.length === 1 ? '' : 's'}
                </>
              ) : (
                <>
                  Showing <span className="font-semibold text-foreground">{profiles.length}</span> of{' '}
                  <span className="font-semibold text-foreground">{allProfiles.length}</span> profiles
                </>
              )}
            </span>
            {isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Updating…
              </span>
            ) : null}
          </div>

          <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', isFetching && !isLoading && 'opacity-80')}>
            {profiles.map((profile) => {
              const busy = pendingAction?.startsWith(`${profile.id}:`) ?? false
              return (
                <PartnerProfileCardView
                  key={profile.id}
                  profile={profile}
                  busy={busy}
                  onView={() => setViewId(profile.id)}
                  onEdit={() => navigate(`/partner/profiles/${profile.id}/edit`)}
                  onPublish={() =>
                    runAction(profile, 'publish', () => publishPartnerProfile(profile.id), 'Profile published and live in discovery.')
                  }
                  onUnpublish={() =>
                    runAction(
                      profile,
                      'unpublish',
                      () => unpublishPartnerProfile(profile.id),
                      'Profile unpublished and removed from public discovery.'
                    )
                  }
                  onLock={() =>
                    runAction(
                      profile,
                      'lock',
                      () => lockPartnerProfile(profile.id),
                      'Profile locked — hidden from discovery and new interest requests are blocked.'
                    )
                  }
                  onUnlock={() =>
                    runAction(profile, 'unlock', () => unlockPartnerProfile(profile.id), 'Profile unlocked and visible again where published.')
                  }
                  onToggleContact={() =>
                    runAction(
                      profile,
                      'contact',
                      () => updatePartnerProfile(profile.id, { hide_contact: !profile.hide_contact }),
                      profile.hide_contact
                        ? 'Contact number is now visible on public discovery.'
                        : 'Contact number hidden from public discovery.'
                    )
                  }
                  onManagePhotos={() => setPhotosId(profile.id)}
                  onDelete={() => setDeleteTarget(profile)}
                />
              )
            })}
          </div>
        </>
      )}

      {/* Preview modal */}
      <Modal
        open={Boolean(viewId)}
        onOpenChange={(open) => {
          if (!open) setViewId(null)
        }}
        title="Profile preview"
        description="This is how your profile details are represented. Contact details stay hidden publicly when you enable contact privacy."
        size="xl"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setViewId(null)}>
              Close
            </Button>
            {viewId ? (
              <Button
                type="button"
                onClick={() => {
                  const id = viewId
                  setViewId(null)
                  navigate(`/partner/profiles/${id}/edit`)
                }}
              >
                <Pencil className="h-4 w-4" /> Edit profile
              </Button>
            ) : null}
          </>
        }
      >
        {viewQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
              <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
              <div className="space-y-3">
                <Skeleton className="h-8 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-28 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        ) : viewQuery.isError || !viewQuery.data ? (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
            Could not load profile details. {(viewQuery.error as Error | null)?.message}
          </div>
        ) : (
          <ProfilePreview profile={modelFromDetail(viewQuery.data)} showCoBrand />
        )}
      </Modal>

      {/* Manage photos modal */}
      <Modal
        open={Boolean(photosId)}
        onOpenChange={(open) => {
          if (!open) setPhotosId(null)
        }}
        title="Manage photos"
        description="Set the primary photo, hide sensitive photos as private, or remove photos. Partner uploads are published immediately in public discovery unless marked private."
        size="xl"
        footer={
          <Button type="button" onClick={() => setPhotosId(null)}>
            Done
          </Button>
        }
      >
        {photosQuery.isLoading || !photosQuery.data ? (
          photosQuery.isError ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
              Could not load photos. {(photosQuery.error as Error | null)?.message}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/5] w-full rounded-2xl" />
              ))}
            </div>
          )
        ) : (
          <PhotoManager
            profileId={photosQuery.data.id}
            photos={photosQuery.data.photos}
            onChanged={async () => {
              await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['partner', 'profile', photosId] }),
                invalidatePartner(),
              ])
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete this profile?"
        description={
          deleteTarget
            ? `“${deleteTarget.full_name || 'Unnamed profile'}” and its photos will be permanently removed from your catalogue and from public discovery. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete profile"
        onConfirm={confirmDelete}
        onError={(err) => toast.error((err as Error).message || 'Could not delete the profile.')}
      />
    </div>
  )
}
