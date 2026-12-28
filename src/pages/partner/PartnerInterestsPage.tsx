import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Heart,
  Inbox,
  MapPin,
  MessageCircle,
  RefreshCw,
  User,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { formatHeightFeet } from '@/lib/height'
import {
  listPartnerInterests,
  respondPartnerInterest,
  type PartnerInterestItem,
  type PartnerSender,
} from '@/services/api/partner'
import { formatDateTime, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

const TABS = [
  { value: '', label: 'All enquiries' },
  { value: 'pending', label: 'New / Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
] as const

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending response', className: 'border-amber-200 bg-amber-50 text-amber-800' },
  accepted: { label: 'Accepted', className: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  declined: { label: 'Declined', className: 'border-border bg-muted/70 text-muted-foreground' },
  withdrawn: { label: 'Withdrawn', className: 'border-border bg-muted/70 text-muted-foreground' },
}

function InterestSkeleton() {
  return (
    <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <Skeleton className="h-16 w-16 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

function SenderAvatar({ sender }: { sender: PartnerSender | null }) {
  const photo = sender?.primary_photo?.thumbnail_url || sender?.primary_photo?.url
  if (photo) {
    return (
      <img
        src={photo}
        alt={sender?.full_name || 'Member'}
        loading="lazy"
        className="h-16 w-16 shrink-0 rounded-2xl border border-border/60 object-cover object-top shadow-sm sm:h-20 sm:w-20"
      />
    )
  }
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3E8FF] to-[#FFF8E6] text-primary/60 sm:h-20 sm:w-20">
      <User className="h-8 w-8" />
    </div>
  )
}

function InterestCard({
  item,
  busy,
  onRespond,
}: {
  item: PartnerInterestItem
  busy: boolean
  onRespond: (action: 'accept' | 'decline') => void
}) {
  const sender = item.sender
  const receiverPhoto = item.profile.primary_photo?.thumbnail_url || item.profile.primary_photo?.url
  const status = STATUS_STYLES[item.status] ?? {
    label: item.status,
    className: 'border-border bg-muted/70 text-muted-foreground',
  }
  const senderLocation = [sender?.city, sender?.state].filter(Boolean).join(', ')
  const senderMeta = [
    sender?.age != null ? `${sender.age} yrs` : '',
    sender?.height_cm ? formatHeightFeet(sender.height_cm) : '',
    sender?.religion,
    sender?.community,
  ]
    .filter(Boolean)
    .join(' · ')
  const senderCareer = [sender?.highest_education, sender?.occupation].filter(Boolean).join(' · ')

  return (
    <article className="rounded-3xl border border-border/60 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3 sm:w-[72%]">
          <SenderAvatar sender={sender} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-lg font-bold text-foreground">
                {sender?.full_name || 'PelliJodi member'}
                {sender?.age != null ? <span className="font-normal text-muted-foreground">, {sender.age}</span> : null}
              </h3>
              {sender?.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  <BadgeCheck className="h-3 w-3" /> Verified
                </span>
              ) : null}
            </div>
            {senderMeta ? <p className="mt-0.5 text-xs text-muted-foreground">{senderMeta}</p> : null}
            {senderCareer ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{senderCareer}</p> : null}
            {senderLocation ? (
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" /> {senderLocation}
              </p>
            ) : null}
            {sender?.is_partner_profile ? (
              <p className="mt-1 text-[11px] text-muted-foreground">Enquiry from a partner-managed profile</p>
            ) : null}
            {!sender ? (
              <p className="mt-1 text-xs text-muted-foreground">
                The sender's profile is no longer publicly available. You can still see their message.
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-[#FBF8FC] p-3 sm:w-[28%] sm:shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Interest received for</p>
          <div className="flex items-center gap-2.5">
            <div className="h-11 w-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-white">
              {receiverPhoto ? (
                <img src={receiverPhoto} alt={item.profile.full_name || 'Profile'} className="h-full w-full object-cover object-top" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-primary/50">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {item.profile.full_name || 'Unnamed profile'}
              </p>
              <Link
                to={`/partner/profiles/${item.profile.id}/edit`}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                Open profile
              </Link>
            </div>
          </div>
        </div>
      </div>

      {item.message ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-border/60 bg-[#FBF8FC] p-3.5">
          <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Message from member</p>
            <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/85">
              {item.message}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold',
              status.className
            )}
          >
            {status.label}
          </span>
          <span title={formatDateTime(item.created_at)}>Received {timeAgo(item.created_at)}</span>
          {item.responded_at ? (
            <span title={formatDateTime(item.responded_at)}>Responded {timeAgo(item.responded_at)}</span>
          ) : null}
        </div>

        {item.status === 'pending' ? (
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 flex-1 border-border px-3.5 text-foreground sm:flex-none"
              disabled={busy}
              onClick={() => onRespond('decline')}
            >
              <X className="h-3.5 w-3.5" /> Decline
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-9 flex-1 px-4 sm:flex-none"
              disabled={busy}
              onClick={() => onRespond('accept')}
            >
              <Check className="h-3.5 w-3.5" /> Accept interest
            </Button>
          </div>
        ) : null}
      </div>
    </article>
  )
}

export default function PartnerInterestsPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('')
  const [page, setPage] = useState(1)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const params = { tab, page, page_size: PAGE_SIZE }

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['partner', 'interests', params],
    queryFn: () =>
      listPartnerInterests({
        page,
        page_size: PAGE_SIZE,
        status: tab || undefined,
      }),
    placeholderData: (previous) => previous,
    staleTime: 15_000,
  })

  const handleRespond = async (item: PartnerInterestItem, action: 'accept' | 'decline') => {
    setPendingId(item.id)
    try {
      await respondPartnerInterest(item.id, action)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['partner', 'interests'] }),
        queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['partner', 'profiles'] }),
      ])
      toast.success(
        action === 'accept'
          ? 'Interest accepted. The member can now connect with this profile.'
          : 'Interest declined. The member has been notified.'
      )
    } catch (err) {
      toast.error((err as Error).message || 'Could not respond to this enquiry. Please try again.')
    } finally {
      setPendingId(null)
    }
  }

  const items = data?.data ?? []
  const meta = data?.meta
  const totalPages = meta?.total_pages ?? 0

  return (
    <div className="mx-auto max-w-[1200px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <section className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Heart className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">Interests & enquiries</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Members who want to connect with a profile in your catalogue. Accept to let the conversation begin, or
              decline politely. Locked profiles cannot receive new interest requests.
            </p>
          </div>
        </div>
        <Link to="/partner/profiles" className="shrink-0">
          <Button size="sm" variant="outline" className="h-10 w-full border-primary/25 sm:w-auto">
            Go to My Profiles <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter enquiries by status">
        {TABS.map((item) => {
          const active = tab === item.value
          return (
            <button
              key={item.label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(item.value)
                setPage(1)
              }}
              className={cn(
                'rounded-full border px-4 py-2 text-xs font-semibold transition',
                active
                  ? 'border-primary bg-primary text-white shadow-md shadow-primary/20'
                  : 'border-border/70 bg-white text-muted-foreground hover:border-primary/30 hover:text-primary'
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <InterestSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-3xl border border-border/60 bg-white px-6 py-16 text-center shadow-sm">
          <RefreshCw className="mx-auto h-8 w-8 text-destructive/70" />
          <h3 className="mt-3 font-serif text-lg font-bold text-foreground">We couldn't load enquiries</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {(error as Error)?.message || 'Please try again.'}
          </p>
          <Button className="mt-5" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Inbox className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-serif text-xl font-bold text-foreground">
            {tab === 'pending'
              ? 'No pending enquiries'
              : tab === 'accepted'
                ? 'No accepted enquiries yet'
                : tab === 'declined'
                  ? 'No declined enquiries'
                  : 'No enquiries yet'}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {tab
              ? 'Try another status filter to see all enquiries received for your profiles.'
              : 'When a member sends an interest for one of your published profiles, it will appear here for you to accept or decline.'}
          </p>
          {tab ? (
            <Button variant="outline" className="mt-5" onClick={() => { setTab(''); setPage(1) }}>
              View all enquiries
            </Button>
          ) : (
            <Link to="/partner/profiles/new" className="mt-5 inline-block">
              <Button>Publish a profile</Button>
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
            <span>
              <span className="font-semibold text-foreground">{meta?.total ?? items.length}</span> enquir
              {(meta?.total ?? items.length) === 1 ? 'y' : 'ies'} found
            </span>
            {isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Updating…
              </span>
            ) : null}
          </div>

          <div className={cn('space-y-4', isFetching && !isLoading && 'opacity-80')}>
            {items.map((item) => (
              <InterestCard
                key={item.id}
                item={item}
                busy={pendingId === item.id}
                onRespond={(action) => handleRespond(item, action)}
              />
            ))}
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
    </div>
  )
}
