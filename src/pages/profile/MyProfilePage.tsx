import { useQuery } from '@tanstack/react-query'
import { getMyProfile } from '@/services/api/profiles'
import { User, MapPin, GraduationCap, Heart } from 'lucide-react'
import { formatHeightFeet } from '@/lib/height'

export default function MyProfilePage() {
  const { data: profile, isLoading } = useQuery({ queryKey: ['myProfile'], queryFn: getMyProfile })

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading profile...</div>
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
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">My Profile</h1>
        <p className="mt-1 text-muted-foreground">Completion: {profile.completion_percentage}%</p>
      </div>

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
