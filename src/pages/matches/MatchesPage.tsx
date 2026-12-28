import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { discoverProfiles } from '@/services/api/discovery'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { sendInterest, withdrawInterestByProfile } from '@/services/api/interests'
import { toggleShortlist } from '@/services/api/shortlists'
import { useQueryClient } from '@tanstack/react-query'
import { SlidersHorizontal, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/Toast'
import { apiClient } from '@/services/api/client'
import { useSessionStore } from '@/store/sessionStore'
import { Modal } from '@/components/ui/Modal'

export default function MatchesPage() {
  const qc = useQueryClient()
  const toast = useToast()
  const role = useSessionStore((s) => s.role)
  const isSuperAdmin = role === 'super_admin'
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [ageMin, setAgeMin] = useState(21)
  const [ageMax, setAgeMax] = useState(35)
  const [optimisticShortlist, setOptimisticShortlist] = useState<Record<string, boolean>>({})
  const [optimisticInterest, setOptimisticInterest] = useState<Record<string, string>>({})
  const [deletedIds, setDeletedIds] = useState<Record<string, boolean>>({})
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({})
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [bulkReason, setBulkReason] = useState('')
  const [bulkDeleting, setBulkDeleting] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['discover', ageMin, ageMax],
    queryFn: () => discoverProfiles({ min_age: ageMin, max_age: ageMax, page_size: 24 }),
  })

  const apiProfiles = data?.data ?? []
  const profiles = apiProfiles
    .filter((p: any) => !deletedIds[p.id])
    .map((p: any) => ({
      ...p,
      is_shortlisted: optimisticShortlist[p.id] ?? Boolean(p.is_shortlisted ?? p.shortlisted),
      interest_status: optimisticInterest[p.id] ?? p.interest_status,
    }))

  const handleInterest = async (id: string) => {
    if (optimisticInterest[id] === 'sent') return
    setOptimisticInterest((prev) => ({ ...prev, [id]: 'sent' }))
    try {
      await sendInterest(id)
      toast.success('Interest sent.')
      qc.invalidateQueries({ queryKey: ['discover'] })
    } catch (e) {
      setOptimisticInterest((prev) => { const next = { ...prev }; delete next[id]; return next })
      toast.error((e as Error).message || 'Could not send interest.')
    }
  }

  const handleRevokeInterest = async (id: string) => {
    setOptimisticInterest((prev) => ({ ...prev, [id]: 'none' }))
    try {
      await withdrawInterestByProfile(id)
      toast.success('Interest revoked.')
      qc.invalidateQueries({ queryKey: ['discover'] })
    } catch (e) {
      setOptimisticInterest((prev) => { const next = { ...prev }; delete next[id]; return next })
      toast.error((e as Error).message || 'Could not revoke interest.')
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

      {isSuperAdmin && profiles.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-3 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-foreground">
              <input
                type="checkbox"
                checked={profiles.length > 0 && profiles.every((p: any) => selectedIds[p.id])}
                onChange={(e) => {
                  const checked = e.target.checked
                  setSelectedIds((prev) => {
                    const next = { ...prev }
                    for (const p of profiles as any[]) next[p.id] = checked
                    return next
                  })
                }}
                className="h-4 w-4 rounded border-border accent-[#5B2D6E]"
              />
              Select all
            </label>
            <span className="text-muted-foreground">
              {profiles.filter((p: any) => selectedIds[p.id]).length} selected
            </span>
          </div>
          <Button
            size="sm"
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={!profiles.some((p: any) => selectedIds[p.id])}
            onClick={() => setBulkDeleteOpen(true)}
          >
            Delete selected
          </Button>
        </div>
      ) : null}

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
            <ProfileCard
              key={p.id}
              profile={p}
              onInterest={() => handleInterest(p.id)}
              onRevokeInterest={() => handleRevokeInterest(p.id)}
              onShortlist={() => handleShortlist(p.id)}
              onDeleted={() => { setDeletedIds((prev) => ({ ...prev, [p.id]: true })); qc.invalidateQueries({ queryKey: ['discover'] }) }}
              selectable={isSuperAdmin}
              selected={Boolean(selectedIds[p.id])}
              onSelectToggle={() => setSelectedIds((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
            />
          ))}
        </div>
      )}

      <Modal
        open={bulkDeleteOpen}
        onOpenChange={(open) => { if (!bulkDeleting) { setBulkDeleteOpen(open); if (!open) setBulkReason('') } }}
        title="Delete selected profiles"
        description={`Delete ${profiles.filter((p: any) => selectedIds[p.id]).length} selected profile(s)? This cannot be undone.`}
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setBulkDeleteOpen(false)} disabled={bulkDeleting}>Cancel</Button>
            <Button
              type="button"
              disabled={bulkDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => {
                const ids = profiles.filter((p: any) => selectedIds[p.id]).map((p: any) => p.id)
                const reason = bulkReason.trim()
                if (ids.length === 0) { toast.error('Select at least one profile.'); return }
                if (reason.length < 3) { toast.error('Enter a reason (at least 3 characters).'); return }
                setBulkDeleting(true)
                try {
                  const res = await apiClient.post('/admin/profiles/delete-bulk/', { profile_ids: ids, reason })
                  const deletedIdsRes: string[] = res?.data?.data?.deleted_ids ?? ids
                  const deletedCount = Number(res?.data?.data?.deleted_count ?? deletedIdsRes.length)
                  setDeletedIds((prev) => {
                    const next = { ...prev }
                    for (const id of deletedIdsRes) next[id] = true
                    return next
                  })
                  setSelectedIds((prev) => {
                    const next = { ...prev }
                    for (const id of ids) next[id] = false
                    return next
                  })
                  setBulkDeleteOpen(false)
                  setBulkReason('')
                  qc.invalidateQueries({ queryKey: ['discover'] })
                  toast.success(`Deleted ${deletedCount} profile(s).`)
                } catch (e) {
                  toast.error((e as Error).message || 'Could not delete selected profiles.')
                } finally {
                  setBulkDeleting(false)
                }
              }}
            >
              {bulkDeleting ? 'Deleting...' : 'Delete selected'}
            </Button>
          </>
        }
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Reason</label>
          <textarea
            value={bulkReason}
            onChange={(e) => setBulkReason(e.target.value)}
            placeholder="Reason for deleting selected profiles"
            className="min-h-[110px] w-full rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </Modal>
    </div>
  )
}
