import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getMyProfile, getOnboardingStatus, updateProfile } from '@/services/api/profiles'
import { User, MapPin, GraduationCap, Heart, AlertCircle } from 'lucide-react'
import { formatHeightFeet } from '@/lib/height'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/Modal'

export default function MyProfilePage() {
  const { data: profile, isLoading } = useQuery({ queryKey: ['myProfile'], queryFn: getMyProfile })
  const { isLoading: onboardingLoading } = useQuery({ queryKey: ['onboarding-status'], queryFn: getOnboardingStatus, staleTime: 30_000 })
  const [showMinDetails, setShowMinDetails] = useState(false)
  const [minSaving, setMinSaving] = useState(false)
  const [minForm, setMinForm] = useState({ full_name: '', gender: 'male', date_of_birth: '', marital_status: 'never_married', loc_state: '', loc_city: '', caste: '', education: '' })

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="h-8 w-40 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-4 w-28 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-9 w-28 animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm">
            <div className="aspect-[3/4] animate-pulse bg-muted" />
            <div className="space-y-3 p-5">
              <div className="h-6 w-40 animate-pulse rounded bg-muted" />
              <div className="h-4 w-32 animate-pulse rounded bg-muted" />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
                <div className="mb-4 h-5 w-36 animate-pulse rounded bg-muted" />
                <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 4 }).map((_, j) => <div key={j} className="h-4 animate-pulse rounded bg-muted" />)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
  if (!profile) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">No profile yet.</p>
        <a href="/create-profile" className="mt-4 inline-block text-primary underline">Create profile</a>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">My Profile</h1>
          <p className="mt-1 text-muted-foreground">Completion: {profile.completion_percentage}%</p>
        </div>
        <Button asChild size="sm"><Link to="/create-profile?step=0">Edit profile</Link></Button>
      </div>

      {onboardingLoading ? (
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
      ) : profile.status !== 'active' ? (
        <div className="mb-6 rounded-2xl border border-primary/15 bg-white px-4 py-3.5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-primary" />
                <h2 className="font-serif text-base font-bold text-foreground">Fill basic details to get listed</h2>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{profile.completion_percentage}%</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="text-[11px] text-muted-foreground">Add minimum details to get your profile listed.</p>
                <button type="button" onClick={() => setShowMinDetails(true)} className="text-[11px] font-semibold text-primary underline underline-offset-2">Add details</button>
              </div>
            </div>
            <Button asChild size="sm" className="h-8 shrink-0 px-3 text-xs"><Link to="/create-profile?step=0">Complete profile</Link></Button>
          </div>
        </div>
      ) : null}

      <Modal open={showMinDetails} onOpenChange={(open) => {
        setShowMinDetails(open)
        if (open) {
          setMinForm({ full_name: profile?.full_name || '', gender: profile?.gender || 'male', date_of_birth: profile?.date_of_birth || '', marital_status: profile?.marital_status || 'never_married', loc_state: profile?.location?.state || '', loc_city: profile?.location?.city || '', caste: profile?.religion?.community || '', education: profile?.education?.highest_education || '' })
          getMyProfile().then((p: any) => {
            if (!p) return
            setMinForm({ full_name: p.full_name || '', gender: p.gender || 'male', date_of_birth: p.date_of_birth || '', marital_status: p.marital_status || 'never_married', loc_state: p.location?.state || '', loc_city: p.location?.city || '', caste: p.religion?.community || '', education: p.education?.highest_education || '' })
          }).catch(() => {})
        }
      }} title="Add minimum details" description="Fill these to get your profile listed. Rest can be completed later." size="md" footer={<><Button type="button" variant="ghost" onClick={() => setShowMinDetails(false)} disabled={minSaving}>Cancel</Button><Button type="button" disabled={minSaving} onClick={async () => {
        if (!minForm.full_name.trim() || !minForm.date_of_birth || !minForm.loc_state.trim() || !minForm.loc_city.trim() || !minForm.caste.trim() || !minForm.education.trim()) { alert('Please fill all minimum details.'); return }
        setMinSaving(true)
        try {
          await updateProfile({ full_name: minForm.full_name.trim(), gender: minForm.gender, date_of_birth: minForm.date_of_birth, marital_status: minForm.marital_status, location: { country: 'India', state: minForm.loc_state.trim(), city: minForm.loc_city.trim() }, religion: { community: minForm.caste.trim() }, education: { highest_education: minForm.education.trim() } })
          setShowMinDetails(false)
          window.location.reload()
        } catch (e) { alert((e as Error).message || 'Could not save details.') } finally { setMinSaving(false) }
      }}>{minSaving ? 'Saving...' : 'Save details'}</Button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">Full name *</span><input value={minForm.full_name} onChange={(e) => setMinForm((p) => ({ ...p, full_name: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">Gender *</span><select value={minForm.gender} onChange={(e) => setMinForm((p) => ({ ...p, gender: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"><option value="male">Male</option><option value="female">Female</option></select></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">Date of birth *</span><input type="date" value={minForm.date_of_birth} onChange={(e) => setMinForm((p) => ({ ...p, date_of_birth: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">Marital status *</span><select value={minForm.marital_status} onChange={(e) => setMinForm((p) => ({ ...p, marital_status: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"><option value="never_married">Never Married</option><option value="divorced">Divorced</option><option value="widowed">Widowed</option><option value="awaiting_divorce">Awaiting Divorce</option></select></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">City *</span><input value={minForm.loc_city} onChange={(e) => setMinForm((p) => ({ ...p, loc_city: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">State *</span><input value={minForm.loc_state} onChange={(e) => setMinForm((p) => ({ ...p, loc_state: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">Caste / Community *</span><input value={minForm.caste} onChange={(e) => setMinForm((p) => ({ ...p, caste: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-foreground">Education *</span><input value={minForm.education} onChange={(e) => setMinForm((p) => ({ ...p, education: e.target.value }))} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. B.Tech" /></label>
        </div>
      </Modal>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="overflow-hidden rounded-3xl border border-border/60 bg-white shadow-sm">
            <div className="aspect-[3/4] bg-muted">
              {profile.photos?.[0]?.url ? (
                <img src={profile.photos[0].url} alt={profile.full_name} className="h-full w-full object-cover object-top" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <User className="h-16 w-16" />
                </div>
              )}
            </div>
            <div className="p-5">
              <div className="font-serif text-xl font-bold text-foreground">{profile.full_name}, {profile.age}</div>
              <div className="text-sm text-muted-foreground">{profile.occupation?.occupation} · {profile.location?.city}</div>
              <div className="mt-3 flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${profile.verified ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>
                  {profile.verified ? 'Verified' : 'Not verified'}
                </span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{profile.status}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {[
            { title: 'Personal', icon: User, rows: [
              ['Full name', profile.full_name],
              ['Gender', profile.gender],
              ['Date of birth', profile.date_of_birth],
              ['Height', profile.height_cm ? formatHeightFeet(profile.height_cm) : '—'],
              ['Marital status', profile.marital_status],
              ['Mother tongue', profile.mother_tongue],
            ]},
            { title: 'Religion & Community', icon: Heart, rows: [
              ['Religion', profile.religion?.religion],
              ['Community', profile.religion?.community],
              ['Sub-community', profile.religion?.sub_community],
              ['Gothram', profile.religion?.gothram],
              ['Star', profile.religion?.star],
              ['Manglik', profile.religion?.manglik_status],
            ]},
            { title: 'Education & Career', icon: GraduationCap, rows: [
              ['Education', profile.education?.highest_education],
              ['Field', profile.education?.field_of_study],
              ['Institution', profile.education?.institution],
              ['Occupation', profile.occupation?.occupation],
              ['Employer', profile.occupation?.employer],
              ['Employment type', profile.occupation?.employment_type],
            ]},
            { title: 'Family', icon: User, rows: [
              ['Family type', profile.family?.family_type],
              ['Family status', profile.family?.family_status],
              ['Father occupation', profile.family?.father_occupation],
              ['Mother occupation', profile.family?.mother_occupation],
              ['Brothers', profile.family?.brothers],
              ['Sisters', profile.family?.sisters],
            ]},
            { title: 'Location', icon: MapPin, rows: [
              ['Country', profile.location?.country],
              ['State', profile.location?.state],
              ['City', profile.location?.city],
            ]},
          ].map((section) => (
            <div key={section.title} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <section.icon className="h-5 w-5 text-primary" />
                <h2 className="font-serif text-lg font-bold text-foreground">{section.title}</h2>
              </div>
              <dl className="grid gap-2 sm:grid-cols-2">
                {section.rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2 border-b border-border/40 py-2 last:border-0">
                    <dt className="text-sm text-muted-foreground">{k}</dt>
                    <dd className="text-sm font-medium text-foreground">{v ?? '—'}</dd>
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
