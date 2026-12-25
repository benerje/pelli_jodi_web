import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-muted', className)} aria-hidden="true" />
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-3xl border border-border/60 bg-white p-4 shadow-sm', className)}>
      <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      <div className="mt-4 space-y-2.5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-9 flex-1 rounded-full" />
          <Skeleton className="h-9 w-10 rounded-full" />
        </div>
      </div>
    </div>
  )
}
