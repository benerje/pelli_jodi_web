import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Archive,
  ArrowLeft,
  ArrowRight,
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
  Trash2,
  User,
  Users,
} from 'lucide-react'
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

const PAGE_SIZE = 9

function ProfileCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-9 flex-1 rounded-full" />
          <Skeleton className="h-9 flex-1 rounded-full" />
          <Skeleton className="h-9 w-9 rounded-full" />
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
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#F3E8FF] via-[#FBF8FC] to-[#FFF8E6]">
        {photo ? (
          <img
            src={photo}
            alt={`${profile.full_name || 'Profile'} primary photo`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/55">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/80 shadow-sm">
              <User className="h-8 w-8" />
            </div>
            <span className="text-xs font-medium">No photo yet</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
          <StatusPill status={profile.status} />
          {profile.is_locked ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              <Lock className="h-3 w-3" /> Locked
            </span>
          ) : null}
          {profile.visibility === 'hidden' && isPublished ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              Hidden visibility
            </span>
          ) : null}
        </div>

        {profile.photo_count > 0 ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            <Images className="h-3.5 w-3.5" /> {profile.photo_count}
          </span>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <div className="flex items-center gap-1.5 font-serif text-xl font-bold">
            <span className="truncate">{profile.full_name || 'Unnamed profile'}</span>
            {profile.age != null ? <span className="font-normal">, {profile.age}</span> : null}
            {profile.verified ? (
              <BadgeCheck className="h-4 w-4 shrink-0 text-[#F1DB9B]" aria-label="Verified profile" />
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs text-white/85">
            {[profile.highest_education, profile.occupation, location].filter(Boolean).join(' · ') ||
              'Complete the profile details'}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap gap-1.5">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium',
              profile.is_publicly_visible
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-border bg-muted/70 text-muted-foreground'
            )}
          >
            <Globe2 className="h-3 w-3" />
            {profile.is_publicly_visible ? 'Visible in discovery' : 'Hidden from discovery'}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium',
              profile.hide_contact
                ? 'border-border bg-muted/70 text-muted-foreground'
                : 'border-sky-200 bg-sky-50 text-sky-700'
            )}
          >
            {profile.hide_contact ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {profile.hide_contact ? 'Contact hidden' : 'Contact visible'}
          </span>
          {profile.visibility === 'hidden' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              Hidden visibility
            </span>
          ) : null}
        </div>

        <div className="mt-3.5 grid grid-cols-3 divide-x divide-border/60 rounded-2xl border border-border/60 bg-[#FBF8FC] py-2.5 text-center">
          <div>
            <p className="font-serif text-base font-bold text-foreground">{formatNumber(profile.profile_views)}</p>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Views</p>
          </div>
          <div>
            <p className="font-serif text-base font-bold text-foreground">{formatNumber(profile.interests_received)}</p>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Interests</p>
          </div>
          <div>
            <p
              className={cn(
                'font-serif text-base font-bold',
                profile.pending_interests > 0 ? 'text-primary' : 'text-foreground'
              )}
            >
              {formatNumber(profile.pending_interests)}
            </p>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Pending</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Heart className="h-3 w-3" /> Added {timeAgo(profile.created_at)}
          </span>
          <span className="inline-flex items-center gap-1">Updated {timeAgo(profile.updated_at)}</span>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-4">
          <Button type="button" size="sm" variant="outline" className="h-9 flex-1 border-border px-3 text-foreground" onClick={onView}>
            <Eye className="h-3.5 w-3.5" /> View
          </Button>
          <Button type="button" size="sm" className="h-9 flex-1 px-3" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" /> Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                disabled={busy}
                aria-label={`More actions for ${profile.full_name || 'profile'}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-muted-foreground transition hover:border-primary/40 hover:text-primary disabled:opacity-50"
              >
                <MoreHorizontal className="h-4 w-4" />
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
    </article>
  )
}

export default function PartnerProfilesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast()

  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('recent')
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [photosId, setPhotosId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PartnerProfileCard | null>(null)

  const params = {
    page,
    page_size: PAGE_SIZE,
    query: query || undefined,
    status: status || undefined,
    sort,
  }

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['partner', 'profiles', params],
    queryFn: () => listPartnerProfiles(params),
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

  const profiles = data?.data ?? []
  const meta = data?.meta
  const totalPages = meta?.total_pages ?? 0
  const hasFilters = Boolean(query || status || sort !== 'recent')

  const applySearch = (event: React.FormEvent) => {
    event.preventDefault()
    setQuery(searchInput.trim())
    setPage(1)
  }

  const clearFilters = () => {
    setSearchInput('')
    setQuery('')
    setStatus('')
    setSort('recent')
    setPage(1)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    await deletePartnerProfile(deleteTarget.id)
    setDeleteTarget(null)
    if (profiles.length === 1 && page > 1) setPage((current) => current - 1)
    await invalidatePartner()
    toast.success('Profile deleted. It is no longer visible anywhere on PelliJodi.')
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <section className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Users className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">Your profile catalogue</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Drafts stay private until you publish them. Locked profiles are hidden from discovery and cannot receive
              new interest requests; unlock them anytime.
            </p>
          </div>
        </div>
        <Link to="/partner/profiles/new" className="shrink-0">
          <Button size="sm" className="h-10 w-full sm:w-auto">
            <PlusCircle className="h-4 w-4" /> Add New Profile
          </Button>
        </Link>
      </section>

      <section className="rounded-3xl border border-border/60 bg-white p-4 shadow-sm sm:p-5">
        <form onSubmit={applySearch} className="grid gap-3 md:grid-cols-[1fr_180px_180px_auto]">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search profiles by name"
              aria-label="Search profiles by name"
              className={inputClass + ' pl-10'}
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by profile status"
            className={selectClass}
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
              setPage(1)
            }}
            aria-label="Sort profiles"
            className={selectClass}
          >
            <option value="recent">Recently updated</option>
            <option value="name">Name (A–Z)</option>
            <option value="oldest">Oldest first</option>
          </select>
          <div className="flex gap-2">
            <Button type="submit" className="h-11 flex-1 md:flex-none">
              <Search className="h-4 w-4" /> Search
            </Button>
            {hasFilters || searchInput ? (
              <Button
                type="button"
                variant="ghost"
                className="h-11 px-4 text-muted-foreground"
                onClick={clearFilters}
              >
                Reset
              </Button>
            ) : null}
          </div>
        </form>
      </section>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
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
              Showing{' '}
              <span className="font-semibold text-foreground">
                {meta ? (meta.page - 1) * meta.page_size + 1 : 1}–{meta ? Math.min(meta.page * meta.page_size, meta.total) : profiles.length}
              </span>{' '}
              of <span className="font-semibold text-foreground">{meta?.total ?? profiles.length}</span> profiles
            </span>
            {isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Updating…
              </span>
            ) : null}
          </div>

          <div className={cn('grid gap-5 sm:grid-cols-2 xl:grid-cols-3', isFetching && !isLoading && 'opacity-80')}>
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

          {totalPages > 1 && meta ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs text-muted-foreground">
                Page <span className="font-semibold text-foreground">{meta.page}</span> of{' '}
                <span className="font-semibold text-foreground">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 border-border px-3 text-foreground"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || isFetching}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 border-border px-3 text-foreground"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= totalPages || isFetching}
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : null}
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
