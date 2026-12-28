import { CameraOff } from 'lucide-react'
import { cn } from '@/lib/utils'

export function profileInitials(name?: string | null): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'PJ'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
}

export function NoPhotoGlass({
  name,
  label = 'Photo on request',
  size = 'md',
  showLabel = true,
  className,
}: {
  name?: string | null
  label?: string
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}) {
  const initials = profileInitials(name)
  const medallionClass =
    size === 'lg'
      ? 'h-28 w-28 text-3xl'
      : size === 'sm'
        ? 'h-16 w-16 text-lg'
        : 'h-24 w-24 text-2xl'

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#F7F3FA]',
        className
      )}
    >
      {/* Ambient luminous mesh orbs behind frosted glass */}
      <div
        className="pointer-events-none absolute -left-8 -top-8 h-40 w-40 rounded-full bg-[#C9A8EA]/55 blur-2xl transition-transform duration-500 group-hover:scale-110"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-10 -right-8 h-44 w-44 rounded-full bg-[#F2D59B]/55 blur-2xl transition-transform duration-500 group-hover:scale-110"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3C8DE]/45 blur-2xl"
        aria-hidden="true"
      />

      {/* Frosted glass veil */}
      <div
        className="pointer-events-none absolute inset-0 bg-white/30 backdrop-blur-[18px]"
        aria-hidden="true"
      />

      {/* Glassmorphic monogram medallion */}
      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <div
          className={cn(
            'flex items-center justify-center rounded-full border border-white/85 bg-white/45 p-1.5 shadow-[0_14px_34px_-10px_rgba(73,38,79,0.22),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl transition-transform duration-300 group-hover:scale-105',
            medallionClass
          )}
        >
          <div className="flex h-full w-full items-center justify-center rounded-full border border-white/70 bg-gradient-to-br from-white/75 to-white/35 font-serif font-bold tracking-wider text-[#49264F]">
            {initials}
          </div>
        </div>
        {showLabel && label ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/55 px-3 py-1 text-[10px] font-semibold tracking-wide text-[#5B3D66] shadow-[0_4px_14px_-4px_rgba(73,38,79,0.15)] backdrop-blur-md">
            <CameraOff className="h-3 w-3 opacity-80" />
            {label}
          </span>
        ) : null}
      </div>

      {/* Subtle bottom glass edge highlight */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
        aria-hidden="true"
      />
    </div>
  )
}
