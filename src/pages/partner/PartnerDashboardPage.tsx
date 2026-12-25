import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  Heart,
  ImagePlus,
  Inbox,
  Lock,
  LockKeyhole,
  PlusCircle,
  RefreshCw,
  Sparkles,
  TrendingUp,
  User,
  UserPlus,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/Skeleton'
import {
  BusinessLogo,
  CoBrand,
  StatusPill,
  VerificationBadge,
} from '@/components/partner/BusinessIdentity'
import { getPartnerDashboard, type PartnerActivityItem, type PartnerDashboard, type UsageMeter } from '@/services/api/partner'
import { formatDateTime, formatNumber, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'

function DailyActivityChart({ daily }: { daily: PartnerDashboard['charts']['daily'] }) {
  const maxViews = Math.max(1, ...daily.map((day) => day.views))
  const maxInterests = Math.max(1, ...daily.map((day) => day.interests))
  const hasData = daily.some((day) => day.views > 0 || day.interests > 0)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Profile views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#D0A840]" /> Interests received
          </span>
        </div>
        <span className="text-xs text-muted-foreground">Last 7 days</span>
      </div>
      <div className="relative mt-5">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[132px] flex-col justify-between" aria-hidden="true">
          {[0, 1, 2, 3].map((line) => (
            <div key={line} className="border-t border-dashed border-border/60" />
          ))}
        </div>
        {!hasData ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs text-muted-foreground">Activity will appear as members discover your profiles</span>
          </div>
        ) : null}
        <div className="relative flex h-[132px] items-end gap-2 sm:gap-4" role="img" aria-label="Bar chart of profile views and interests received over the last 7 days">
          {daily.map((day) => {
            const viewsHeight = day.views > 0 ? Math.max(6, Math.round((day.views / maxViews) * 100)) : 0
            const interestsHeight = day.interests > 0 ? Math.max(6, Math.round((day.interests / maxInterests) * 100)) : 0
            const weekday = new Date(`${day.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })
            return (
              <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${day.date}: ${day.views} views, ${day.interests} interests`}>
                <div className="flex h-full w-full items-end justify-center gap-1">
                  <div
                    className="w-2.5 rounded-t-md bg-primary transition-all sm:w-3.5"
                    style={{ height: `${viewsHeight}%` }}
                  />
                  <div
                    className="w-2.5 rounded-t-md bg-[#D0A840] transition-all sm:w-3.5"
                    style={{ height: `${interestsHeight}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">{weekday}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StatusDonut({ status }: { status: PartnerDashboard['charts']['profile_status'] }) {
  const total = status.reduce((sum, item) => sum + item.value, 0)
  const colors = ['#6D28D9', '#D0A840', '#C4B5FD']
  const radius = 40
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label="Profile status distribution">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#F3F0F7" strokeWidth="10" />
          {total > 0
            ? status.map((item, index) => {
                const fraction = item.value / total
                const dash = fraction * circumference
                const element = (
                  <circle
                    key={item.label}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={colors[index % colors.length]}
                    strokeWidth="10"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="butt"
                  />
                )
                offset += dash
                return element
              })
            : null}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-serif text-2xl font-bold text-foreground">{total}</span>
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Profiles</span>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {status.map((item, index) => (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
              {item.label}
            </span>
            <span className="font-semibold text-foreground">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function UsageBar({ label, meter, hint }: { label: string; meter: UsageMeter; hint?: string }) {
  const percent = meter.unlimited ? 0 : Math.min(100, meter.percent ?? 0)
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground">
          {meter.unlimited ? `${formatNumber(meter.used)} · Unlimited` : `${formatNumber(meter.used)} / ${formatNumber(meter.limit)}`}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        {meter.unlimited ? (
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#6D28D9] via-[#A78BFA] to-[#D0A840]" />
        ) : (
          <div
            className={cn(
              'h-full rounded-full transition-all',
              meter.reached ? 'bg-[#C94A5A]' : percent > 80 ? 'bg-[#D0A840]' : 'bg-primary'
            )}
            style={{ width: `${Math.max(percent, meter.used > 0 ? 4 : 0)}%` }}
          />
        )}
      </div>
      {hint ? <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function activityIcon(action: string) {
  if (action.includes('created')) return UserPlus
  if (action.includes('published')) return CheckCircle2
  if (action.includes('locked')) return Lock
  if (action.includes('unlocked')) return Sparkles
  if (action.includes('photo')) return ImagePlus
  if (action.includes('business')) return BarChart3
  return TrendingUp
}

function ActivityItem({ activity }: { activity: PartnerActivityItem }) {
  const Icon = activityIcon(activity.action)
  return (
    <li className="relative flex gap-3 pb-4 last:pb-0">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug text-foreground">{activity.description || activity.action}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground" title={formatDateTime(activity.created_at)}>
          {timeAgo(activity.created_at)}
        </p>
      </div>
    </li>
  )
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Skeleton className="h-40 w-full rounded-3xl" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <Skeleton className="h-80 rounded-3xl xl:col-span-2" />
        <Skeleton className="h-80 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl xl:col-span-2" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    </div>
  )
}

export default function PartnerDashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['partner', 'dashboard'],
    queryFn: getPartnerDashboard,
    staleTime: 30_000,
  })

  if (isLoading) return <DashboardSkeleton />

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-foreground">We couldn't load your dashboard</h2>
        <p className="mt-2 text-sm text-muted-foreground">{(error as Error)?.message || 'Please try again.'}</p>
        <Button className="mt-5" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Retry
        </Button>
      </div>
    )
  }

  const { stats, usage, usage_summary: summary, subscription } = data
  const plan = subscription.plan

  const statCards = [
    {
      label: 'Total Profiles',
      value: formatNumber(stats.total_profiles),
      hint: `${summary.draft_profiles} draft${summary.draft_profiles === 1 ? '' : 's'}`,
      icon: Users,
      color: 'bg-primary/10 text-primary',
    },
    {
      label: 'Active Profiles',
      value: formatNumber(stats.active_profiles),
      hint: `Live on discovery`,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Locked Profiles',
      value: formatNumber(stats.locked_profiles),
      hint: `Hidden until unlocked`,
      icon: LockKeyhole,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Profile Views',
      value: formatNumber(stats.profile_views),
      hint: `${formatNumber(stats.monthly_profile_views)} this month`,
      icon: Eye,
      color: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Interests Received',
      value: formatNumber(stats.interests_received),
      hint: `${formatNumber(stats.pending_interests)} awaiting response`,
      icon: Heart,
      color: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Contact Requests',
      value: formatNumber(stats.contact_requests),
      hint: 'Enquiries this month',
      icon: Inbox,
      color: 'bg-[#FFF8E6] text-[#8A6100]',
    },
  ]

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      {/* Business hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#6D28D9]/8 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-[#D0A840]/10 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
            <BusinessLogo
              name={data.business.business_name}
              logoUrl={data.business.logo_url}
              size="lg"
              className="rounded-[1.4rem] shadow-lg ring-4 ring-[#FBF8FC]"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-2xl font-bold leading-tight text-foreground sm:text-[1.7rem]">
                  {data.business.business_name}
                </h2>
                <VerificationBadge verified={data.business.verified} status={data.business.verification_status} />
              </div>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Welcome{businessOwnerName(data) ? `, ${businessOwnerName(data)}` : ''}. Here's how families are discovering your profiles on PelliJodi.
              </p>
              <CoBrand
                logoUrl={data.business.logo_url}
                businessName={data.business.business_name}
                verified={data.business.verified}
                className="mt-3"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 sm:flex-row lg:shrink-0">
            <Link to="/partner/profiles/new">
              <Button size="sm" className="h-10">
                <PlusCircle className="h-4 w-4" /> Add New Profile
              </Button>
            </Link>
            <Link to={`/businesses/${data.business.id}`} target="_blank" rel="noreferrer">
              <Button size="sm" variant="outline" className="h-10 border-primary/25">
                View public page <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stat cards */}
      <section aria-label="Business statistics" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-border/60 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', card.color)}>
              <card.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="mt-3 font-serif text-2xl font-bold text-foreground">{card.value}</div>
            <div className="text-xs font-medium text-foreground/80">{card.label}</div>
            <div className="mt-0.5 text-[11px] text-muted-foreground">{card.hint}</div>
          </div>
        ))}
      </section>

      {/* Charts + plan usage */}
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-foreground">Discovery activity</h3>
              <p className="text-xs text-muted-foreground">Views and interests across your profiles this week</p>
            </div>
            <span className="hidden rounded-full bg-[#FBF8FC] p-2 text-primary sm:inline-flex">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="grid gap-7 lg:grid-cols-[1.5fr_1fr]">
            <DailyActivityChart daily={data.charts.daily} />
            <div className="border-t border-border/60 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <h4 className="mb-4 text-sm font-semibold text-foreground">Profile mix</h4>
              <StatusDonut status={data.charts.profile_status} />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Current plan</p>
              <h3 className="mt-1 font-serif text-xl font-bold text-foreground">{plan.name}</h3>
              <p className="text-xs text-muted-foreground">
                {plan.price_paise === 0 ? 'Free forever' : `₹${plan.price_inr.toLocaleString('en-IN')} / ${plan.duration_days ? `${plan.duration_days} days` : 'month'}`}
                {subscription.days_remaining != null ? ` · ${subscription.days_remaining} days left` : ''}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF8E6] text-[#8A6100]">
              <Sparkles className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-5 space-y-4">
            <UsageBar label="Profiles created" meter={usage.profiles} />
            <UsageBar label="Active profiles" meter={usage.active_profiles} />
            <UsageBar label="Profile views this month" meter={usage.monthly_profile_views} />
            <UsageBar label="Contact requests this month" meter={usage.monthly_contact_requests} />
          </div>
          <Link
            to="/partner/subscription"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5"
          >
            View plans & usage <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>

      {/* Top profiles + activity */}
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-foreground">Top performing profiles</h3>
              <p className="text-xs text-muted-foreground">Ranked by profile views</p>
            </div>
            <Link to="/partner/profiles" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              All profiles <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.top_profiles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-[#FBF8FC] px-4 py-10 text-center">
              <Users className="mx-auto h-8 w-8 text-primary/50" />
              <p className="mt-3 font-serif text-base font-bold text-foreground">No profiles yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                Add your first candidate profile, publish it, and start receiving genuine enquiries from members.
              </p>
              <Link to="/partner/profiles/new" className="mt-4 inline-block">
                <Button size="sm">
                  <PlusCircle className="h-4 w-4" /> Add New Profile
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {data.top_profiles.map((profile) => (
                <li key={profile.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
                    {profile.primary_photo ? (
                      <img src={profile.primary_photo.thumbnail_url || profile.primary_photo.url} alt={profile.full_name || 'Profile'} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-secondary/60 text-primary/60">
                        <User className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {profile.full_name || 'Unnamed profile'}
                      {profile.age != null ? <span className="font-normal text-muted-foreground">, {profile.age}</span> : null}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[profile.highest_education, profile.occupation, profile.city].filter(Boolean).join(' · ') || 'Details pending'}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusPill status={profile.status} locked={profile.is_locked} />
                      {profile.pending_interests > 0 ? (
                        <span className="text-[11px] font-medium text-primary">{profile.pending_interests} new enquir{profile.pending_interests === 1 ? 'y' : 'ies'}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-serif text-base font-bold text-foreground">{formatNumber(profile.profile_views)}</p>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">views</p>
                  </div>
                  <Link
                    to={`/partner/profiles/${profile.id}/edit`}
                    className="hidden shrink-0 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:text-primary sm:inline-flex"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
          <h3 className="font-serif text-lg font-bold text-foreground">Recent activity</h3>
          <p className="mb-4 text-xs text-muted-foreground">Everything happening in your partner account</p>
          {data.recent_activity.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-[#FBF8FC] p-5 text-center text-sm text-muted-foreground">
              Your account activity will appear here.
            </p>
          ) : (
            <ul className="relative">
              {data.recent_activity.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function businessOwnerName(data: PartnerDashboard): string {
  return (data.business.owner_name || '').split(' ')[0] || ''
}
