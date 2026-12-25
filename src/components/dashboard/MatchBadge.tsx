import { cn } from '@/lib/utils'

export function MatchBadge({ score, className }: { score: number; className?: string }) {
  const color =
    score >= 90 ? 'bg-green-100 text-green-700' :
    score >= 75 ? 'bg-primary/10 text-primary' :
    'bg-muted text-muted-foreground'
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', color, className)}>
      {score}% match
    </span>
  )
}
