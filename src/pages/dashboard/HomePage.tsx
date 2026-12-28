import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { recommendedProfiles } from '@/services/api/discovery'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { useToast } from '@/components/ui/Toast'
import { apiClient } from '@/services/api/client'
import { useSessionStore } from '@/store/sessionStore'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/Modal'
import { BusinessStoriesRow } from '@/components/business/BusinessStoriesRow'
import { sendInterest, withdrawInterestByProfile } from '@/services/api/interests'
import { toggleShortlist } from '@/services/api/shortlists'
import { createProfile, getMyProfile, getOnboardingStatus, updateProfile } from '@/services/api/profiles'
import { useQueryClient } from '@tanstack/react-query'
import { Sparkles, Heart, Eye, TrendingUp, AlertCircle } from 'lucide-react'

export default function HomePage() {
  const qc = useQueryClient()
  const toast = useToast()
  const role = useSessionStore((s) => s.role)
  const isSuperAdmin = role === 'super_admin'
  const [optimisticShortlist, setOptimisticShortlist] = useState<Record<string, boolean>>({})
  const [optimisticInterest, setOptimisticInterest] = useState<Record<string, string>>({})
  const [deletedIds, setDeletedIds] = useState<Record<string, boolean>>({})
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({})
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [bulkReason, setBulkReason] = useState('')
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [showMinDetails, setShowMinDetails] = useState(false)
  const [minSaving, setMinSaving] = useState(false)
  const [minForm, setMinForm] = useState({
    full_name: '', gender: 'male', date_of_birth: '', marital_status: 'never_married',
    loc_state: '', loc_city: '', caste: '', education: '',
  })
  const minTouchedRef = useRef(false)

  const applyProfileToMinForm = (p: any) => {
    if (!p) return
    setMinForm({
      full_name: p.full_name || '',
      gender: p.gender || 'male',
      date_of_birth: p.date_of_birth || '',
      marital_status: p.marital_status || 'never_married',
      loc_state: p.location?.state || '',
      loc_city: p.location?.city || '',
      caste: p.religion?.community || '',
      education: p.education?.highest_education || '',
    })
  }

  // Modal's onOpenChange only fires for close requests, so prefill explicitly when opening.
  const openMinDetails = () => {
    minTouchedRef.current = false
    const cached = qc.getQueryData<any>(['myProfile'])
    if (cached) applyProfileToMinForm(cached)
    setShowMinDetails(true)
    getMyProfile()
      .then((p: any) => {
        if (!minTouchedRef.current) applyProfileToMinForm(p)
      })
      .catch(() => {})
  }

  const updateMinForm = (key: keyof typeof minForm, value: string) => {
    minTouchedRef.current = true
    setMinForm((prev) => ({ ...prev, [key]: value }))
  }
  const { data, isLoading } = useQuery({
    queryKey: ['recommended'],
    queryFn: recommendedProfiles,
    refetchOnWindowFocus: false,
  })

  const { data: onboarding, isLoading: onboardingLoading } = useQuery({
    queryKey: ['onboarding-status'],
    queryFn: getOnboardingStatus,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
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
      qc.invalidateQueries({ queryKey: ['recommended'] })
    } catch (e) {
      setOptimisticInterest((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      toast.error((e as Error).message || 'Could not send interest.')
    }
  }

  const handleRevokeInterest = async (id: string) => {
    setOptimisticInterest((prev) => ({ ...prev, [id]: 'none' }))
    try {
      await withdrawInterestByProfile(id)
      toast.success('Interest revoked.')
      qc.invalidateQueries({ queryKey: ['recommended'] })
    } catch (e) {
      setOptimisticInterest((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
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
      qc.invalidateQueries({ queryKey: ['recommended'] })
    } catch (e) {
      setOptimisticShortlist((prev) => ({ ...prev, [id]: current }))
      toast.error((e as Error).message || 'Could not update shortlist.')
    }
  }

  const completion = Number(onboarding?.completion_percentage ?? 0)
  const profileStatus = String(onboarding?.status ?? '')
  const needsProfileCompletion = !isSuperAdmin && profileStatus !== 'active'

  const stats = [
    { icon: Sparkles, label: 'Recommended Matches', value: profiles.length, color: 'bg-primary/10 text-primary' },
    { icon: Heart, label: 'Interests Received', value: '—', color: 'bg-accent/10 text-accent' },
    { icon: Eye, label: 'Profile Views', value: '—', color: 'bg-secondary text-primary' },
    { icon: TrendingUp, label: 'Profile Completion', value: onboarding ? `${completion}%` : '—', color: 'bg-green-100 text-green-600' },
  ]

  return (
    <div className="px-4 pb-4 pt-4 sm:px-6 sm:pb-6 sm:pt-6 lg:px-8 lg:pb-8">
      <BusinessStoriesRow />

      <div className="mb-4">
        <h1 className="font-serif text-xl font-bold text-foreground sm:text-2xl">Recommended for you</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">Handpicked matches based on your preferences</p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3 rounded-2xl border border-border/60 bg-white px-3 py-2.5 shadow-sm">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${s.color}`}>
              <s.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="font-serif text-lg font-bold leading-tight text-foreground">{s.value}</div>
              <div className="truncate text-[11px] text-muted-foreground">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {onboardingLoading && !isSuperAdmin ? (
        <div className="mb-6 rounded-2xl border border-border/60 bg-white px-4 py-3.5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-44 animate-pulse rounded bg-muted" />
                <div className="h-5 w-10 animate-pulse rounded-full bg-muted" />
              </div>
              <div className="mt-2 h-3 w-64 max-w-full animate-pulse rounded bg-muted" />
            </div>
            <div className="h-8 w-28 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      ) : needsProfileCompletion ? (
        <div className="mb-6 rounded-2xl border border-primary/15 bg-white px-4 py-3.5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-primary" />
                <h2 className="font-serif text-base font-bold text-foreground">Fill basic details to get listed</h2>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{completion}%</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="text-[11px] text-muted-foreground">Add minimum details to get your profile listed.</p>
                <button type="button" onClick={openMinDetails} className="text-[11px] font-semibold text-primary underline underline-offset-2">Add details</button>
              </div>
            </div>
            <Button asChild size="sm" className="h-8 shrink-0 px-3 text-xs">
              <Link to="/create-profile?step=0">Complete profile</Link>
            </Button>
          </div>
        </div>
      ) : null}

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
              onRevokeInterest={() => handleRevokeInterest(p.id)}
              onShortlist={() => handleShortlist(p.id)}
              onDeleted={() => { setDeletedIds((prev) => ({ ...prev, [p.id]: true })); qc.invalidateQueries({ queryKey: ['recommended'] }) }}
              selectable={isSuperAdmin}
              selected={Boolean(selectedIds[p.id])}
              onSelectToggle={() => setSelectedIds((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
            />
          ))}
        </div>
      )}

      <Modal
        open={showMinDetails}
        onOpenChange={(open) => setShowMinDetails(open)}
        title="Add minimum details"
        description="Fill these to get your profile listed. Rest can be completed later."
        size="md"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setShowMinDetails(false)} disabled={minSaving}>Cancel</Button>
            <Button type="button" disabled={minSaving} onClick={async () => {
              if (!minForm.full_name.trim() || !minForm.date_of_birth || !minForm.loc_state.trim() || !minForm.loc_city.trim() || !minForm.caste.trim() || !minForm.education.trim()) {
                toast.error('Please fill all minimum details.')
                return
              }
              setMinSaving(true)
              try {
                const payload: any = {
                  full_name: minForm.full_name.trim(),
                  gender: minForm.gender,
                  date_of_birth: minForm.date_of_birth,
                  marital_status: minForm.marital_status,
                  location: { country: 'India', state: minForm.loc_state.trim(), city: minForm.loc_city.trim() },
                  religion: { community: minForm.caste.trim() },
                  education: { highest_education: minForm.education.trim() },
                }
                if (profileStatus === 'not_started') {
                  try {
                    await createProfile({ ...payload, profile_for: 'self', mother_tongue: '', height_cm: null })
                  } catch (createError) {
                    // A profile can already exist if onboarding status was stale or a previous
                    // attempt succeeded but its response was lost — save into it instead.
                    if (!/already exists/i.test((createError as Error).message)) throw createError
                    await updateProfile(payload)
                  }
                } else {
                  await updateProfile(payload)
                }
                toast.success('Details saved.')
                setShowMinDetails(false)
                qc.invalidateQueries({ queryKey: ['onboarding-status'] })
                qc.invalidateQueries({ queryKey: ['myProfile'] })
              } catch (e) {
                toast.error((e as Error).message || 'Could not save details.')
              } finally {
                setMinSaving(false)
              }
            }}>{minSaving ? 'Saving...' : 'Save details'}</Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">Full name *</span>
            <input value={minForm.full_name} onChange={(e) => updateMinForm('full_name', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="Your full name" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">Gender *</span>
            <select value={minForm.gender} onChange={(e) => updateMinForm('gender', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">Date of birth *</span>
            <input type="date" value={minForm.date_of_birth} onChange={(e) => updateMinForm('date_of_birth', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">Marital status *</span>
            <select value={minForm.marital_status} onChange={(e) => updateMinForm('marital_status', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
              <option value="never_married">Never Married</option>
              <option value="divorced">Divorced</option>
              <option value="widowed">Widowed</option>
              <option value="awaiting_divorce">Awaiting Divorce</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">City *</span>
            <input value={minForm.loc_city} onChange={(e) => updateMinForm('loc_city', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Hyderabad" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">State *</span>
            <input value={minForm.loc_state} onChange={(e) => updateMinForm('loc_state', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Telangana" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">Caste / Community *</span>
            <input value={minForm.caste} onChange={(e) => updateMinForm('caste', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Reddy" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-foreground">Education *</span>
            <input value={minForm.education} onChange={(e) => updateMinForm('education', e.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. B.Tech" />
          </label>
        </div>
      </Modal>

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
                  qc.invalidateQueries({ queryKey: ['recommended'] })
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
