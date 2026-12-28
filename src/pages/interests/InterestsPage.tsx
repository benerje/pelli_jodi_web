import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getReceivedInterests, getSentInterests, respondInterest } from '@/services/api/interests'
import { getShortlists, toggleShortlist } from '@/services/api/shortlists'
import { Heart, CheckCircle2, XCircle, Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/Toast'

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  declined: 'bg-muted text-muted-foreground border-border',
  withdrawn: 'bg-muted text-muted-foreground border-border',
}

export default function InterestsPage() {
  const qc = useQueryClient()
  const toast = useToast()
  const [tab, setTab] = useState<'received' | 'sent' | 'shortlisted'>('received')

  const { data: received } = useQuery({ queryKey: ['interests', 'received'], queryFn: () => getReceivedInterests() })
  const { data: sent } = useQuery({ queryKey: ['interests', 'sent'], queryFn: () => getSentInterests() })
  const { data: shortlistedData } = useQuery({ queryKey: ['shortlists'], queryFn: () => getShortlists() })

  const respond = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'accept' | 'decline' | 'withdraw' }) => respondInterest(id, action as any),
    onSuccess: (_res, vars) => {
      toast.success(
        vars.action === 'accept' ? 'Interest accepted.' : vars.action === 'decline' ? 'Interest declined.' : 'Interest withdrawn.'
      )
      qc.invalidateQueries({ queryKey: ['interests'] })
      qc.invalidateQueries({ queryKey: ['recommended'] })
      qc.invalidateQueries({ queryKey: ['discover'] })
    },
    onError: (e) => toast.error((e as Error).message || 'Could not update interest.'),
  })
  const removeShortlist = useMutation({
    mutationFn: (profileId: string) => toggleShortlist(profileId),
    onSuccess: () => {
      toast.success('Removed from shortlist.')
      qc.invalidateQueries({ queryKey: ['shortlists'] })
      qc.invalidateQueries({ queryKey: ['recommended'] })
      qc.invalidateQueries({ queryKey: ['discover'] })
    },
    onError: (e) => toast.error((e as Error).message || 'Could not update shortlist.'),
  })

  const receivedItems = received?.data ?? []
  const sentItems = sent?.data ?? []
  const shortlistedItems = shortlistedData?.data ?? []

  const statusBadge = (status: string) => (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_STYLES[status] || 'border-border bg-muted text-muted-foreground'}`}>
      {status}
    </span>
  )

  const personLink = (profile: any, name?: string) =>
    profile?.id ? (
      <Link to={`/profiles/${profile.id}`} className="font-medium text-foreground hover:text-primary">
        {profile.full_name || name || 'Profile'}
      </Link>
    ) : (
      <span className="font-medium text-foreground">{profile?.full_name || name || 'Profile'}</span>
    )

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">Interests</h1>
        <p className="mt-1 text-muted-foreground">Manage your sent and received interests</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setTab('received')}
          className={`rounded-full px-5 py-2 text-sm font-medium transition ${tab === 'received' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
        >
          Received ({receivedItems.length})
        </button>
        <button
          onClick={() => setTab('sent')}
          className={`rounded-full px-5 py-2 text-sm font-medium transition ${tab === 'sent' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
        >
          Sent ({sentItems.length})
        </button>
        <button
          onClick={() => setTab('shortlisted')}
          className={`rounded-full px-5 py-2 text-sm font-medium transition ${tab === 'shortlisted' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
        >
          Shortlisted ({shortlistedItems.length})
        </button>
      </div>

      {tab === 'received' && (
        <div className="space-y-3">
          {receivedItems.length === 0 ? (
            <div className="rounded-3xl border border-border/60 bg-white p-12 text-center">
              <Heart className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">No received interests yet.</p>
            </div>
          ) : (
            receivedItems.map((it) => (
              <div key={it.id} className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {personLink(it.profile)}
                    {statusBadge(it.status)}
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {[it.profile?.age ? `${it.profile.age} yrs` : null, it.profile?.occupation, it.profile?.city].filter(Boolean).join(' · ') || new Date(it.created_at).toLocaleDateString()}
                  </div>
                  {it.message && <p className="mt-1 text-sm text-muted-foreground">{it.message}</p>}
                </div>
                {it.status === 'pending' && (
                  <div className="flex w-full shrink-0 gap-2 sm:w-auto">
                    <Button size="sm" className="flex-1 sm:flex-none" disabled={respond.isPending} onClick={() => respond.mutate({ id: it.id, action: 'accept' })}>
                      <CheckCircle2 className="h-4 w-4" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 sm:flex-none" disabled={respond.isPending} onClick={() => respond.mutate({ id: it.id, action: 'decline' })}>
                      <XCircle className="h-4 w-4" /> Decline
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'sent' && (
        <div className="space-y-3">
          {sentItems.length === 0 ? (
            <div className="rounded-3xl border border-border/60 bg-white p-12 text-center">
              <Heart className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">No sent interests yet.</p>
            </div>
          ) : (
            sentItems.map((it) => (
              <div key={it.id} className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {personLink(it.profile)}
                    {statusBadge(it.status)}
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    Sent on {new Date(it.created_at).toLocaleDateString()}
                  </div>
                </div>
                {it.status === 'pending' && (
                  <Button size="sm" variant="outline" className="shrink-0" disabled={respond.isPending} onClick={() => respond.mutate({ id: it.id, action: 'withdraw' as any })}>
                    Withdraw
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'shortlisted' && (
        <div className="space-y-3">
          {shortlistedItems.length === 0 ? (
            <div className="rounded-3xl border border-border/60 bg-white p-12 text-center">
              <Bookmark className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">No shortlisted profiles yet.</p>
            </div>
          ) : (
            shortlistedItems.map((it: any) => {
              const profile = it.profile || it
              const profileId = profile.id || it.profile_id
              return (
                <div key={it.id || profileId} className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <Link to={profileId ? `/profiles/${profileId}` : '#'} className="font-medium text-foreground hover:text-primary">
                      {profile.full_name || 'Profile'}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {[profile.age ? `${profile.age} yrs` : null, profile.city || profile.location?.city, profile.occupation?.occupation || profile.occupation].filter(Boolean).join(' · ') || 'Saved profile'}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {profileId ? <Button asChild size="sm" variant="outline"><Link to={`/profiles/${profileId}`}>View</Link></Button> : null}
                    {profileId ? <Button size="sm" variant="ghost" disabled={removeShortlist.isPending} onClick={() => removeShortlist.mutate(profileId)}>Remove</Button> : null}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
