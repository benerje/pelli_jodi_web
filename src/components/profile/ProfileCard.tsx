import { Heart, MapPin, GraduationCap, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function ProfileCard({ profile, onInterest, onShortlist }: {
  profile: any
  onInterest?: () => void
  onShortlist?: () => void
}) {
  const photo = profile.photos?.[0]?.thumbnail_url || profile.photos?.[0]?.url
  return (
    <div className="group overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[3/4] overflow-hidden">
        {photo ? (
          <img src={photo} alt={profile.full_name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/40 to-accent/10">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/80 shadow-md">
              <User className="h-12 w-12 text-primary/60" />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        {profile.match_score != null && (
          <div className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-primary backdrop-blur">
            {profile.match_score}% match
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <div className="font-serif text-xl font-bold">{profile.full_name}, {profile.age}</div>
          <div className="text-xs opacity-90">{profile.occupation?.occupation || ''} · {profile.location?.city || ''}</div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" />{profile.education?.highest_education || '—'}</span>
          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{profile.location?.city || '—'}</span>
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" className="flex-1" onClick={onInterest}>
            Send Interest
          </Button>
          <Button size="sm" variant="outline" className="px-3" onClick={onShortlist}>
            <Heart className={cn('h-4 w-4', profile.shortlisted && 'fill-accent text-accent')} />
          </Button>
        </div>
      </div>
    </div>
  )
}

