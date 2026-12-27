import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { recommendedProfiles } from '@/services/api/discovery'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { useToast } from '@/components/ui/Toast'
import { BusinessStoriesRow } from '@/components/business/BusinessStoriesRow'
import { sendInterest } from '@/services/api/interests'
import { toggleShortlist } from '@/services/api/shortlists'
import { useQueryClient } from '@tanstack/react-query'
import { Sparkles, Heart, Eye, TrendingUp } from 'lucide-react'

export default function HomePage() {
  const qc = useQueryClient()
  const toast = useToast()
  const [optimisticShortlist, setOptimisticShortlist] = useState<Record<string, boolean>>({})
  const { data, isLoading } = useQuery({
    queryKey: ['recommended'],
    queryFn: recommendedProfiles,
  })

  const apiProfiles = data?.data ?? []
  const profiles = apiProfiles.map((p: any) => ({
    ...p,
    is_shortlisted: optimisticShortlist[p.id] ?? Boolean(p.is_shortlisted ?? p.shortlisted),
  }))

  const handleInterest = async (id: string) => {
    try {
      await sendInterest(id)
      qc.invalidateQueries({ queryKey: ['recommended'] })
      toast.success('Interest sent.')
    } catch (e) {
      toast.error((e as Error).message || 'Could not send interest.')
    }
  }
  const handleShortlist = async (id: string) => {
    const item: any = apiProfiles.find((p: any) => p.id === id)
    const current = Boolean(optimisticShortlist[id] ?? item?.is_shortlisted ?? item?.shortlisted)
    const next = !current
    setOptimisticShortlist((prev) => ({ ...prev, [id]: next }))
    try {
      const res = await toggleShortlist(id)
      const confirmed = typeof res?.shortlisted === 'boolean' ? res.shortlisted : next
      setOptimisticShortlist((prev) => ({ ...prev, [id]: confirmed }))
      qc.invalidateQueries({ queryKey: ['recommended'] })
    } catch (e) {
      setOptimisticShortlist((prev) => ({ ...prev, [id]: current }))
      toast.error((e as Error).message || 'Could not update shortlist.')
    }
  }

  const stats = [
    { icon: Sparkles, label: 'Recommended Matches', value: profiles.length, color: 'bg-primary/10 text-primary' },
    { icon: Heart, label: 'Interests Received', value: '—', color: 'bg-accent/10 text-accent' },
    { icon: Eye, label: 'Profile Views', value: '—', color: 'bg-secondary text-primary' },
    { icon: TrendingUp, label: 'Profile Completion', value: '—', color: 'bg-green-100 text-green-600' },
  ]

  return (
    <div className="px-4 pb-4 sm:px-6 sm:pb-6 lg:px-8 lg:pb-8">
      <BusinessStoriesRow />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">Recommended for you</h1>
          <p className="mt-1 text-sm text-muted-foreground">Handpicked matches based on your preferences</p>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border/60 bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-3 font-serif text-2xl font-bold text-foreground">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="rounded-3xl border border-border/60 bg-white p-12 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">No matches yet. Complete your profile to get better recommendations.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {profiles.map((p) => (
            <ProfileCard
              key={p.id}
              profile={p}
              onInterest={() => handleInterest(p.id)}
              onShortlist={() => handleShortlist(p.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
