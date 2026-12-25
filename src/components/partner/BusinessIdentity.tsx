import { BadgeCheck, Clock, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const sizeMap = {
  xs: 'h-8 w-8 text-xs rounded-lg',
  sm: 'h-10 w-10 text-sm rounded-xl',
  md: 'h-14 w-14 text-lg rounded-2xl',
  lg: 'h-20 w-20 text-2xl rounded-[1.4rem]',
  xl: 'h-28 w-28 text-4xl rounded-[2rem]',
} as const

function initials(name: string): string {
  const cleaned = (name || '').trim()
  if (!cleaned) return 'PJ'
  return cleaned
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export function BusinessLogo({
  name,
  logoUrl,
  size = 'md',
  className,
  imgClassName,
}: {
  name: string
  logoUrl?: string | null
  size?: keyof typeof sizeMap
  className?: string
  imgClassName?: string
}) {
  const base = cn(
    'flex shrink-0 items-center justify-center overflow-hidden border border-white/60 bg-white shadow-sm',
    sizeMap[size],
    className
  )
  if (logoUrl) {
    return (
      <div className={base} title={name || 'Business logo'}>
        <img
          src={logoUrl}
          alt={`${name || 'Business'} logo`}
          className={cn('h-full w-full object-contain p-1', imgClassName)}
          loading="lazy"
        />
      </div>
    )
  }
  return (
    <div
      className={cn(base, 'border-transparent bg-gradient-to-br from-[#49264F] via-[#5B2D69] to-[#6D28D9] font-serif font-bold text-white')}
      aria-label={`${name || 'Business'} default avatar`}
    >
      <span aria-hidden="true">{initials(name)}</span>
    </div>
  )
}

export function VerificationBadge({
  verified,
  status = 'unverified',
  size = 'sm',
  className,
}: {
  verified?: boolean
  status?: string
  size?: 'sm' | 'md'
  className?: string
}) {
  const state = verified || status === 'verified' ? 'verified' : status || 'unverified'
  const config =
    state === 'verified'
      ? {
          label: 'Verified business',
          icon: BadgeCheck,
          classes: 'border-[#D9B65A]/50 bg-[#FFF8E6] text-[#8A6100]',
          iconClass: 'text-[#B8860B]',
        }
      : state === 'pending'
        ? {
            label: 'Verification in review',
            icon: Clock,
            classes: 'border-sky-200 bg-sky-50 text-sky-700',
            iconClass: 'text-sky-600',
          }
        : state === 'rejected'
          ? {
              label: 'Verification declined',
              icon: XCircle,
              classes: 'border-destructive/20 bg-destructive/5 text-destructive',
              iconClass: 'text-destructive',
            }
          : {
              label: 'Unverified business',
              icon: ShieldAlert,
              classes: 'border-border bg-muted/70 text-muted-foreground',
              iconClass: 'text-muted-foreground',
            }
  const Icon = config.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold',
        size === 'md' ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]',
        config.classes,
        className
      )}
    >
      <Icon className={cn(size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5', config.iconClass)} aria-hidden="true" />
      {config.label}
    </span>
  )
}

export function VerifiedIcon({ verified, className }: { verified?: boolean; className?: string }) {
  if (verified) return <ShieldCheck className={cn('h-4 w-4 text-[#B8860B]', className)} aria-label="Verified business" />
  return <ShieldAlert className={cn('h-4 w-4 text-muted-foreground', className)} aria-label="Unverified business" />
}

export function CoBrand({
  logoUrl,
  businessName,
  verified,
  className,
  compact = false,
}: {
  logoUrl?: string | null
  businessName: string
  verified?: boolean
  className?: string
  compact?: boolean
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground', className)}>
      <BusinessLogo name={businessName} logoUrl={logoUrl} size="xs" className="h-6 w-6 rounded-md shadow-none" imgClassName="p-0.5" />
      <span className="font-semibold text-foreground">{businessName || 'PelliJodi Business'}</span>
      {verified ? <BadgeCheck className="h-3.5 w-3.5 text-[#B8860B]" aria-label="Verified" /> : null}
      {!compact ? (
        <>
          <span aria-hidden="true" className="text-border">—</span>
          <span className="inline-flex items-center gap-1">
            Powered by
            <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-4 w-auto" />
          </span>
        </>
      ) : null}
    </div>
  )
}

export function StatusPill({ status, locked }: { status: string; locked?: boolean }) {
  if (locked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
        Locked
      </span>
    )
  }
  const map: Record<string, { label: string; className: string }> = {
    active: { label: 'Published', className: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
    draft: { label: 'Draft', className: 'border-border bg-muted/70 text-muted-foreground' },
    unpublished: { label: 'Unpublished', className: 'border-slate-200 bg-slate-50 text-slate-600' },
    suspended: { label: 'Suspended', className: 'border-destructive/20 bg-destructive/5 text-destructive' },
  }
  const config = map[status] ?? map.draft
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold', config.className)}>
      {config.label}
    </span>
  )
}
