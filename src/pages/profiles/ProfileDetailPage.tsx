import { useParams, Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, BadgeCheck, GraduationCap, Heart, MapPin, Briefcase, Users, Sparkles, Check } from 'lucide-react'
import { apiClient } from '@/services/api/client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/Toast'
import { sendInterest, withdrawInterestByProfile } from '@/services/api/interests'
import { toggleShortlist } from '@/services/api/shortlists'
import { formatHeightFeet } from '@/lib/height'
import { NoPhotoGlass } from '@/components/profile/NoPhotoGlass'
import { cn } from '@/lib/utils'
import { useState } from 'react'

async function getProfile(id: string) {
  const res = await apiClient.get(`/profiles/${id}/`)
  return res.data.data
}

export default function ProfileDetailPage() {
  const { id = '' } = useParams()
  const qc = useQueryClient()
  const toast = useToast()
  const [optimisticInterest, setOptimisticInterest] = useState<string | null>(null)
  const [optimisticShortlist, setOptimisticShortlist] = useState<boolean | null>(null)
  const { data: p, isLoading } = useQuery({ queryKey: ['profile', id], queryFn: () => getProfile(id), enabled: !!id })

  if (isLoading) return (
    <div className="px-4 pb-8 sm:px-6 lg:px-8">
      <div className="mb-4 h-4 w-20 animate-pulse rounded bg-muted" />
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm">
          <div className="aspect-[3/4] animate-pulse bg-muted" />
          <div className="space-y-3 p-4">
            <div className="h-7 w-48 animate-pulse rounded bg-muted" />
            <div className="h-4 w-36 animate-pulse rounded bg-muted" />
            <div className="flex gap-2 pt-2"><div className="h-10 flex-1 animate-pulse rounded-xl bg-muted" /><div className="h-10 w-10 animate-pulse rounded-xl bg-muted" /></div>
          </div>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
              <div className="mb-4 h-5 w-40 animate-pulse rounded bg-muted" />
              <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 4 }).map((_, j) => <div key={j} className="h-4 animate-pulse rounded bg-muted" />)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
  if (!p) return <div className="p-8 text-center text-muted-foreground">Profile not found.</div>

  const rawInterest = optimisticInterest ?? p.interest_status
  const interestStatus = typeof rawInterest === 'string' ? rawInterest : (rawInterest?.status || '')
  const interestDirection = typeof rawInterest === 'object' && rawInterest ? (rawInterest as any).direction : ''
  const interestSent = (typeof rawInterest === 'string' ? ['sent', 'pending', 'accepted'].includes(rawInterest) : false)
    || (interestDirection === 'sent' && ['pending', 'accepted'].includes(String(interestStatus)))
    || (interestDirection !== 'sent' && ['accepted'].includes(String(interestStatus)))
  const shortlisted = optimisticShortlist ?? Boolean(p.is_shortlisted ?? p.shortlisted)
  const photos = (p.photos || []).filter((x: any) => x?.url)
  const mainPhoto = photos.find((x: any) => x.is_primary)?.url || photos[0]?.url
  const city = p.city || p.location?.city
  const state = p.state || p.location?.state

  const onInterest = async () => {
    if (interestSent) {
      setOptimisticInterest('none')
      try { await withdrawInterestByProfile(id); toast.success('Interest revoked.'); qc.invalidateQueries({ queryKey: ['profile', id] }) }
      catch (e) { setOptimisticInterest(null); toast.error((e as Error).message || 'Could not revoke interest.') }
      return
    }
    setOptimisticInterest('sent')
    try { await sendInterest(id); toast.success('Interest sent.'); qc.invalidateQueries({ queryKey: ['profile', id] }) }
    catch (e) { setOptimisticInterest(null); toast.error((e as Error).message || 'Could not send interest.') }
  }
  const onShortlist = async () => {
    const next = !shortlisted
    setOptimisticShortlist(next)
    try { await toggleShortlist(id); qc.invalidateQueries({ queryKey: ['profile', id] }) }
    catch (e) { setOptimisticShortlist(null); toast.error((e as Error).message || 'Could not update shortlist.') }
  }

  const sections = [
    { title: 'Basic Details', icon: Users, rows: [
      ['Name', p.full_name], ['Age', p.age], ['Gender', p.gender], ['Date of birth', p.date_of_birth],
      ['Height', formatHeightFeet(p.height_cm)], ['Marital status', p.marital_status], ['Mother tongue', p.mother_tongue],
    ]},
    { title: 'Location', icon: MapPin, rows: [['City', city], ['State', state], ['Country', p.location?.country]] },
    { title: 'Religion & Community', icon: Sparkles, rows: [
      ['Religion', p.religion?.religion || p.religion], ['Caste / Community', p.religion?.community || p.community],
      ['Sub-community', p.religion?.sub_community || p.religion_detail?.sub_community],
      ['Gothram', p.religion?.gothram || p.religion_detail?.gothram],
      ['Raasi', p.religion?.raasi || p.religion_detail?.raasi],
      ['Star', p.religion?.star || p.religion_detail?.star],
      ['Manglik / Dosham', p.religion?.manglik_status || p.religion_detail?.manglik_status],
    ]},
    { title: 'Education & Career', icon: GraduationCap, rows: [
      ['Education', p.education_detail?.highest_education || p.education?.highest_education || p.highest_education],
      ['Field', p.education_detail?.field_of_study || p.education?.field_of_study],
      ['Institution', p.education_detail?.institution || p.education?.institution],
      ['Occupation', p.occupation_detail?.occupation || p.occupation?.occupation || p.occupation],
      ['Employment type', p.occupation_detail?.employment_type || p.occupation?.employment_type],
      ['Employer', p.occupation?.employer],
    ]},
    { title: 'Family', icon: Users, rows: [
      ['Family type', p.family?.family_type ?? p.family_detail?.family_type],
      ['Family status', p.family?.family_status ?? p.family_detail?.family_status],
      ['Father occupation', p.family?.father_occupation ?? p.family_detail?.father_occupation],
      ['Mother occupation', p.family?.mother_occupation ?? p.family_detail?.mother_occupation],
      ['Brothers', p.family?.brothers ?? p.family_detail?.brothers],
      ['Sisters', p.family?.sisters ?? p.family_detail?.sisters],
    ]},
    { title: 'Lifestyle', icon: Briefcase, rows: [
      ['Diet', p.lifestyle?.diet ?? p.lifestyle_detail?.diet],
      ['Smoking', p.lifestyle?.smoking ?? p.lifestyle_detail?.smoking],
      ['Drinking', p.lifestyle?.drinking ?? p.lifestyle_detail?.drinking],
      ['Exercise', p.lifestyle?.exercise ?? p.lifestyle_detail?.exercise],
    ]},
  ]

  return (
    <div className="px-4 pb-8 sm:px-6 lg:px-8">
      <div className="mb-4">
        <Link to="/matches" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="group overflow-hidden rounded-[1.75rem] border border-primary/10 bg-white shadow-[0_8px_28px_-12px_rgba(42,23,51,0.14)]">
          <div className="aspect-[1/1] overflow-hidden">
            {mainPhoto ? <img src={mainPhoto} alt={p.full_name} className="h-full w-full object-cover object-top" /> : <NoPhotoGlass name={p.full_name} label="Photo on request" size="lg" />}
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 font-serif text-2xl font-bold text-foreground">
              <span className="truncate">{p.full_name}</span>
              {p.age != null ? <span className="font-normal text-muted-foreground">, {p.age}</span> : null}
              {p.verified ? <BadgeCheck className="h-5 w-5 shrink-0 text-[#B8860B]" /> : null}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{[p.occupation?.occupation || p.occupation, city, state].filter(Boolean).join(' · ')}</p>
            <div className="mt-4 flex gap-2">
              <Button className={cn('flex-1', interestSent && 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100')} variant={interestSent ? 'outline' : 'default'} onClick={onInterest}>
                {interestSent ? <><Check className="h-4 w-4" /> Sent · Revoke</> : 'Send Interest'}
              </Button>
              <Button variant={shortlisted ? 'secondary' : 'outline'} onClick={onShortlist} aria-label="Shortlist">
                <Heart className={cn('h-4 w-4', shortlisted && 'fill-accent text-accent')} />
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {p.about ? (
            <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
              <h2 className="font-serif text-lg font-bold text-foreground">About</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{p.about}</p>
            </div>
          ) : null}

          {sections.map((section) => (
            <div key={section.title} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <section.icon className="h-4 w-4 text-primary" />
                <h2 className="font-serif text-lg font-bold text-foreground">{section.title}</h2>
              </div>
              <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {section.rows.map(([k, v]) => (
                  <div key={String(k)} className="flex justify-between gap-3 border-b border-border/40 py-2 last:border-0">
                    <dt className="text-sm text-muted-foreground">{k}</dt>
                    <dd className="text-sm font-medium text-foreground text-right">{v == null || v === '' ? '—' : String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
