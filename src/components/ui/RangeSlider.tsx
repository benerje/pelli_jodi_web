import { cn } from '@/lib/utils'

const thumbClasses = [
  'pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent outline-none',
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:active:cursor-grabbing',
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-sm',
].join(' ')

export function RangeSlider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue = (v) => String(v),
  className,
}: {
  label: string
  min: number
  max: number
  step?: number
  value: [number, number]
  onChange: (next: [number, number]) => void
  formatValue?: (val: number) => string
  className?: string
}) {
  const low = Math.max(min, Math.min(value[0], value[1]))
  const high = Math.min(max, Math.max(value[0], value[1]))
  const span = Math.max(1, max - min)
  const leftPct = ((low - min) / span) * 100
  const rightPct = ((high - min) / span) * 100
  const lowOnTop = low > min + span / 2

  return (
    <div className={cn('flex flex-col justify-center', className)}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <span className="text-[11px] font-semibold text-foreground">
          {formatValue(low)} – {formatValue(high)}
        </span>
      </div>

      <div className="relative flex h-5 items-center">
        <div className="relative h-1.5 w-full rounded-full bg-secondary">
          <div
            className="absolute h-full rounded-full bg-primary"
            style={{ left: `${leftPct}%`, width: `${Math.max(0, rightPct - leftPct)}%` }}
          />
        </div>

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          aria-label={`${label} minimum`}
          onChange={(e) => {
            const nextLow = Math.min(Number(e.target.value), high)
            onChange([nextLow, high])
          }}
          className={cn(thumbClasses, lowOnTop ? 'z-20' : 'z-10')}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          aria-label={`${label} maximum`}
          onChange={(e) => {
            const nextHigh = Math.max(Number(e.target.value), low)
            onChange([low, nextHigh])
          }}
          className={cn(thumbClasses, lowOnTop ? 'z-10' : 'z-20')}
        />
      </div>
    </div>
  )
}
