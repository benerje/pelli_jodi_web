import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { discoverProfiles } from '@/services/api/discovery'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { sendInterest } from '@/services/api/interests'
import { toggleShortlist } from '@/services/api/shortlists'
import { useQueryClient } from '@tanstack/react-query'
import { SlidersHorizontal, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/Toast'

export default function MatchesPage() {
  const qc = useQueryClient()
  const toast = useToast()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [ageMin, setAgeMin] = useState(21)
  const [ageMax, setAgeMax] = useState(35)
  const [optimisticShortlist, setOptimisticShortlist] = useState<Record<string, boolean>>({})

  const { data, isLoading } = useQuery({
    queryKey: ['discover', ageMin, ageMax],
    queryFn: () => discoverProfiles({ min_age: ageMin, max_age: ageMax, page_size: 24 }),
  })

  const apiProfiles = data?.data ?? []
  const profiles = apiProfiles.map((p: any) => ({
    ...p,
    is_shortlisted: optimisticShortlist[p.id] ?? Boolean(p.is_shortlisted ?? p.shortlisted),
  }))

  const handleInterest = async (id: string) => {
    try {
      await sendInterest(id)
      qc.invalidateQueries({ queryKey: ['discover'] })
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
      qc.invalidateQueries({ queryKey: ['discover'] })
    } catch (e) {
      setOptimisticShortlist((prev) => ({ ...prev, [id]: current }))
      toast.error((e as Error).message || 'Could not update shortlist.')
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">Discover Matches</h1>
          <p className="mt-1 text-muted-foreground">Browse profiles that match your preferences</p>
        </div>
        <Button variant="outline" onClick={() => setFiltersOpen(!filtersOpen)}>
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </Button>
      </div>

      {filtersOpen && (
        <div className="mb-6 rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Min Age</label>
              <input type="number" value={ageMin} onChange={(e) => setAgeMin(Number(e.target.value))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Max Age</label>
              <input type="number" value={ageMax} onChange={(e) => setAgeMax(Number(e.target.value))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm" />
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="rounded-3xl border border-border/60 bg-white p-12 text-center">
          <Search className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">No profiles found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {profiles.map((p) => (
            <ProfileCard key={p.id} profile={p} onInterest={() => handleInterest(p.id)} onShortlist={() => handleShortlist(p.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
