import { cn } from '@/lib/utils'
import type { UsageMeter } from '@/services/api/partner'

export function UsageBar({
  label,
  meter,
  hint,
  compact = false,
}: {
  label: string
  meter: UsageMeter
  hint?: string
  compact?: boolean
}) {
  const percent = meter.unlimited ? 0 : Math.min(100, meter.percent ?? 0)
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="shrink-0 text-muted-foreground">
          {meter.unlimited
            ? `${meter.used.toLocaleString('en-IN')} · Unlimited`
            : `${meter.used.toLocaleString('en-IN')} / ${meter.limit.toLocaleString('en-IN')}`}
        </span>
      </div>
      <div className={cn('overflow-hidden rounded-full bg-muted', compact ? 'h-1.5' : 'h-2')}>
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
      {hint ? <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
