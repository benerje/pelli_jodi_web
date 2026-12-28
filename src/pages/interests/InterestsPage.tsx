import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getReceivedInterests, getSentInterests, respondInterest } from '@/services/api/interests'
import { getShortlists, toggleShortlist } from '@/services/api/shortlists'
import { Heart, CheckCircle2, XCircle, Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'


export default function InterestsPage() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'received' | 'sent' | 'shortlisted'>('received')

  const { data: received } = useQuery({ queryKey: ['interests', 'received'], queryFn: () => getReceivedInterests() })
  const { data: sent } = useQuery({ queryKey: ['interests', 'sent'], queryFn: () => getSentInterests() })
  const { data: shortlistedData } = useQuery({ queryKey: ['shortlists'], queryFn: () => getShortlists() })

  const respond = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'accept' | 'decline' | 'withdraw' }) => respondInterest(id, action as any),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['interests'] }) },
  })
  const removeShortlist = useMutation({
    mutationFn: (profileId: string) => toggleShortlist(profileId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['shortlists'] }); qc.invalidateQueries({ queryKey: ['recommended'] }); qc.invalidateQueries({ queryKey: ['discover'] }) },
  })

  const receivedItems = received?.data ?? []
  const sentItems = sent?.data ?? []
  const shortlistedItems = shortlistedData?.data ?? []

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
              <div key={it.id} className="flex items-center justify-between rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
                <div>
                  <div className="font-medium text-foreground">{it.profile?.full_name || 'Profile'}</div>
                  <div className="text-xs text-muted-foreground">{it.status} · {new Date(it.created_at).toLocaleDateString()}</div>
                  {it.message && <p className="mt-1 text-sm text-muted-foreground">{it.message}</p>}
                </div>
                {it.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => respond.mutate({ id: it.id, action: 'accept' })}>
                      <CheckCircle2 className="h-4 w-4" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => respond.mutate({ id: it.id, action: 'decline' })}>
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
              <div key={it.id} className="flex items-center justify-between rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
                <div>
                  <div className="font-medium text-foreground">{it.profile?.full_name || 'Profile'}</div>
                  <div className="text-xs text-muted-foreground">{it.status} · {new Date(it.created_at).toLocaleDateString()}</div>
                </div>
                {it.status === 'pending' && (
                  <Button size="sm" variant="outline" onClick={() => respond.mutate({ id: it.id, action: 'withdraw' as any })}>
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
                <div key={it.id || profileId} className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
                  <div className="min-w-0">
                    <Link to={profileId ? `/profiles/${profileId}` : '#'} className="font-medium text-foreground hover:text-primary">
                      {profile.full_name || 'Profile'}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {[profile.age ? `${profile.age} yrs` : null, profile.city || profile.location?.city, profile.occupation?.occupation || profile.occupation].filter(Boolean).join(' · ') || 'Saved profile'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {profileId ? <Button asChild size="sm" variant="outline"><Link to={`/profiles/${profileId}`}>View</Link></Button> : null}
                    {profileId ? <Button size="sm" variant="ghost" onClick={() => removeShortlist.mutate(profileId)}>Remove</Button> : null}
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
