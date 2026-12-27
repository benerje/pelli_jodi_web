import {
  Briefcase,
  CalendarDays,
  GraduationCap,
  Heart,
  Languages,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  Sparkles,
  User,
} from 'lucide-react'
import type { BusinessProfile } from '@/services/api/businesses'
import type { PartnerProfileDetail } from '@/services/api/partner'
import { CoBrand, StatusPill } from '@/components/partner/BusinessIdentity'
import { formatHeightFeet } from '@/lib/height'
import { cn } from '@/lib/utils'

export type PreviewPhoto = { url: string; is_primary?: boolean }

export type PreviewProfileModel = {
  full_name: string
  age: number | null
  date_of_birth?: string | null
  gender: string
  height_cm: number | null
  marital_status: string
  profile_for?: string
  mother_tongue?: string
  about?: string
  country?: string
  state?: string
  city?: string
  religion?: string
  community?: string
  sub_community?: string
  gothram?: string
  raasi?: string
  star?: string
  manglik_status?: string
  highest_education?: string
  field_of_study?: string
  institution?: string
  occupation?: string
  employer?: string
  employment_type?: string
  annual_income_min?: number | null
  annual_income_max?: number | null
  family_type?: string
  family_status?: string
  father_occupation?: string
  mother_occupation?: string
  brothers?: number
  sisters?: number
  family_location?: string
  horoscope_notes?: string
  contact_number?: string
  whatsapp_number?: string
  hide_contact?: boolean
  photos: PreviewPhoto[]
  business_name?: string
  business_logo_url?: string
  business_verified?: boolean
  status?: string
  is_locked?: boolean
  visibility?: string
  verified?: boolean
}

export const MARITAL_STATUS_LABELS: Record<string, string> = {
  never_married: 'Never married',
  divorced: 'Divorced',
  widowed: 'Widowed',
  awaiting_divorce: 'Awaiting divorce',
}

export const PROFILE_FOR_LABELS: Record<string, string> = {
  self: 'Self',
  son: 'Son',
  daughter: 'Daughter',
  sibling: 'Sibling',
  relative: 'Relative',
}

export const GENDER_LABELS: Record<string, string> = { male: 'Male', female: 'Female' }

export const MANGLIK_LABELS: Record<string, string> = {
  yes: 'Manglik',
  no: 'Non-Manglik',
  dont_know: "Don't know",
  partial: 'Partially Manglik',
}

export function formatIncome(min?: number | null, max?: number | null): string {
  const fmt = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(value % 10000000 === 0 ? 0 : 1)} Cr`
    if (value >= 100000) return `₹${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)} L`
    return `₹${value.toLocaleString('en-IN')}`
  }
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)} per year`
  if (min != null) return `${fmt(min)}+ per year`
  if (max != null) return `Up to ${fmt(max)} per year`
  return ''
}

export function modelFromDetail(profile: PartnerProfileDetail): PreviewProfileModel {
  return {
    full_name: profile.full_name,
    age: profile.age,
    date_of_birth: profile.date_of_birth,
    gender: profile.gender,
    height_cm: profile.height_cm,
    marital_status: profile.marital_status,
    profile_for: profile.profile_for,
    mother_tongue: profile.mother_tongue,
    about: profile.about,
    country: profile.location?.country,
    state: profile.location?.state,
    city: profile.location?.city,
    religion: profile.religion?.religion,
    community: profile.religion?.community,
    sub_community: profile.religion?.sub_community,
    gothram: profile.religion?.gothram,
    raasi: profile.religion?.raasi,
    star: profile.religion?.star,
    manglik_status: profile.religion?.manglik_status,
    highest_education: profile.education?.highest_education,
    field_of_study: profile.education?.field_of_study,
    institution: profile.education?.institution,
    occupation: profile.occupation?.occupation,
    employer: profile.occupation?.employer,
    employment_type: profile.occupation?.employment_type,
    annual_income_min: profile.occupation?.annual_income_min,
    annual_income_max: profile.occupation?.annual_income_max,
    family_type: profile.family?.family_type,
    family_status: profile.family?.family_status,
    father_occupation: profile.family?.father_occupation,
    mother_occupation: profile.family?.mother_occupation,
    brothers: profile.family?.brothers,
    sisters: profile.family?.sisters,
    family_location: profile.family_location,
    horoscope_notes: profile.horoscope_notes,
    contact_number: profile.contact_number,
    whatsapp_number: profile.whatsapp_number,
    hide_contact: profile.hide_contact,
    photos: [...profile.photos]
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
      .map((photo) => ({ url: photo.thumbnail_url || photo.url, is_primary: photo.is_primary })),
    business_name: profile.business_name,
    business_logo_url: profile.logo_url,
    status: profile.status,
    is_locked: profile.is_locked,
    visibility: profile.visibility,
    verified: profile.verified,
  }
}

export function modelFromBusinessProfile(profile: BusinessProfile, business: { business_name: string; logo_url: string; verified: boolean }): PreviewProfileModel {
  return {
    full_name: profile.full_name,
    age: profile.age,
    gender: profile.gender,
    height_cm: profile.height_cm,
    marital_status: profile.marital_status,
    mother_tongue: profile.mother_tongue,
    about: profile.about,
    state: profile.state,
    city: profile.city,
    religion: profile.religion,
    community: profile.community,
    raasi: profile.raasi,
    star: profile.star,
    highest_education: profile.highest_education,
    field_of_study: profile.field_of_study,
    occupation: profile.occupation,
    contact_number: profile.contact?.contact_number,
    whatsapp_number: profile.contact?.whatsapp_number,
    hide_contact: profile.contact_hidden,
    photos: profile.primary_photo ? [{ url: profile.primary_photo.url, is_primary: true }] : [],
    business_name: business.business_name,
    business_logo_url: business.logo_url,
    business_verified: business.verified,
    verified: profile.verified,
  }
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value?: string | null }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-border/50 bg-[#FBF8FC] px-3 py-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  )
}

function Section({ title, children, icon: Icon }: { title: string; children: React.ReactNode; icon: typeof User }) {
  return (
    <section>
      <h4 className="mb-2.5 flex items-center gap-2 font-serif text-sm font-bold text-foreground">
        <Icon className="h-4 w-4 text-primary" aria-hidden="true" /> {title}
      </h4>
      {children}
    </section>
  )
}

export function ProfilePreview({
  profile,
  className,
  showCoBrand = true,
  adminActions,
}: {
  profile: PreviewProfileModel
  className?: string
  showCoBrand?: boolean
  adminActions?: React.ReactNode
}) {
  const photos = profile.photos ?? []
  const primary = photos.find((p) => p.is_primary) ?? photos[0]
  const name = profile.full_name?.trim() || 'Unnamed profile'
  const location = [profile.city, profile.state, profile.country && profile.country !== 'India' ? profile.country : '']
    .filter(Boolean)
    .join(', ')
  const income = formatIncome(profile.annual_income_min, profile.annual_income_max)
  const contactVisible = !profile.hide_contact
  const contactNumber = profile.contact_number
  const whatsapp = profile.whatsapp_number || profile.contact_number

  return (
    <div className={cn('overflow-hidden rounded-3xl border border-border/70 bg-white shadow-sm', className)}>
      {showCoBrand && profile.business_name ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-[#FBF8FC] px-4 py-2.5">
          <CoBrand
            logoUrl={profile.business_logo_url}
            businessName={profile.business_name}
            verified={profile.business_verified}
          />
          {profile.status ? <StatusPill status={profile.status} locked={profile.is_locked} /> : null}
        </div>
      ) : null}

      <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[220px_1fr] lg:grid-cols-[250px_1fr]">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-[#F3E8FF] via-[#FBF8FC] to-[#FFF8E6]">
            {primary ? (
              <img src={primary.url} alt={name} className="h-full w-full object-cover object-top" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/60">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/80 shadow-sm">
                  <User className="h-9 w-9" />
                </div>
                <span className="text-xs font-medium">No photo added yet</span>
              </div>
            )}
            {profile.is_locked ? (
              <span className="absolute left-3 top-3 rounded-full bg-[#2A1733]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                Locked — hidden from discovery
              </span>
            ) : profile.visibility === 'hidden' ? (
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                Hidden visibility
              </span>
            ) : null}
          </div>
          {photos.length > 1 ? (
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {photos.slice(0, 8).map((photo, index) => (
                <div key={`${photo.url}-${index}`} className="aspect-square overflow-hidden rounded-lg border border-border/60 bg-muted">
                  <img src={photo.url} alt={`${name} photo ${index + 1}`} className="h-full w-full object-cover object-top" />
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-4 rounded-2xl border border-border/60 bg-[#FBF8FC] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Contact details</p>
            {contactVisible ? (
              <div className="mt-2 space-y-2 text-sm">
                {contactNumber ? (
                  <p className="flex items-center gap-2 font-medium text-foreground">
                    <Phone className="h-3.5 w-3.5 text-primary" /> {contactNumber}
                  </p>
                ) : null}
                {whatsapp ? (
                  <p className="flex items-center gap-2 font-medium text-foreground">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-600" /> {whatsapp} <span className="text-xs font-normal text-muted-foreground">WhatsApp</span>
                  </p>
                ) : null}
                {!contactNumber && !whatsapp ? <p className="text-xs text-muted-foreground">No contact number added.</p> : null}
                <p className="pt-0.5 text-[11px] text-muted-foreground">Visible to members on PelliJodi.</p>
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Contact number is hidden from public discovery. Members can reach this profile by sending an interest.
              </p>
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-5">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-2xl font-bold text-foreground">{name}</h3>
              {profile.verified ? (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  ID verified
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {[
                profile.age != null ? `${profile.age} yrs` : '',
                profile.height_cm ? formatHeightFeet(profile.height_cm) : '',
                MARITAL_STATUS_LABELS[profile.marital_status] || profile.marital_status,
                profile.profile_for ? `Profile for ${PROFILE_FOR_LABELS[profile.profile_for] || profile.profile_for}` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {profile.about ? (
              <p className="mt-3 rounded-2xl border border-border/50 bg-[#FBF8FC] p-3.5 text-sm leading-relaxed text-foreground/80">
                {profile.about}
              </p>
            ) : null}
            {adminActions ? <div className="mt-3 flex flex-wrap gap-2">{adminActions}</div> : null}
          </header>

          <Section title="Basic details" icon={Sparkles}>
            <div className="grid gap-2 sm:grid-cols-2">
              <DetailRow icon={User} label="Gender" value={GENDER_LABELS[profile.gender] || profile.gender} />
              <DetailRow icon={CalendarDays} label="Date of birth" value={profile.date_of_birth} />
              <DetailRow icon={Ruler} label="Height" value={profile.height_cm ? formatHeightFeet(profile.height_cm) : ''} />
              <DetailRow icon={Heart} label="Marital status" value={MARITAL_STATUS_LABELS[profile.marital_status] || profile.marital_status} />
              <DetailRow icon={MapPin} label="Location" value={location} />
              <DetailRow icon={Languages} label="Mother tongue" value={profile.mother_tongue} />
            </div>
          </Section>

          {profile.highest_education || profile.occupation || income ? (
            <Section title="Education & career" icon={GraduationCap}>
              <div className="grid gap-2 sm:grid-cols-2">
                <DetailRow
                  icon={GraduationCap}
                  label="Education"
                  value={[profile.highest_education, profile.field_of_study, profile.institution].filter(Boolean).join(' · ')}
                />
                <DetailRow
                  icon={Briefcase}
                  label="Profession"
                  value={[profile.occupation, profile.employer, profile.employment_type].filter(Boolean).join(' · ')}
                />
                <DetailRow icon={Sparkles} label="Annual income" value={income} />
              </div>
            </Section>
          ) : null}

          {profile.religion || profile.community || profile.raasi || profile.star || profile.gothram || profile.manglik_status || profile.horoscope_notes ? (
            <Section title="Community & horoscope" icon={Sparkles}>
              <div className="grid gap-2 sm:grid-cols-2">
                <DetailRow icon={Sparkles} label="Religion" value={profile.religion} />
                <DetailRow icon={Sparkles} label="Caste / Community" value={[profile.community, profile.sub_community].filter(Boolean).join(' · ')} />
                <DetailRow icon={Sparkles} label="Gothram" value={profile.gothram} />
                <DetailRow icon={Sparkles} label="Raasi" value={profile.raasi} />
                <DetailRow icon={Sparkles} label="Nakshatram" value={profile.star} />
                <DetailRow icon={Sparkles} label="Manglik" value={profile.manglik_status ? MANGLIK_LABELS[profile.manglik_status] || profile.manglik_status : ''} />
              </div>
              {profile.horoscope_notes ? (
                <p className="mt-2 rounded-xl border border-border/50 bg-[#FBF8FC] px-3 py-2.5 text-sm leading-relaxed text-foreground/80">
                  {profile.horoscope_notes}
                </p>
              ) : null}
            </Section>
          ) : null}

          {profile.family_type || profile.family_status || profile.father_occupation || profile.mother_occupation || profile.family_location || profile.brothers || profile.sisters ? (
            <Section title="Family details" icon={User}>
              <div className="grid gap-2 sm:grid-cols-2">
                <DetailRow icon={User} label="Family type" value={profile.family_type} />
                <DetailRow icon={User} label="Family status" value={profile.family_status} />
                <DetailRow icon={User} label="Father's occupation" value={profile.father_occupation} />
                <DetailRow icon={User} label="Mother's occupation" value={profile.mother_occupation} />
                <DetailRow icon={User} label="Siblings" value={profile.brothers || profile.sisters ? `${profile.brothers ?? 0} brother(s), ${profile.sisters ?? 0} sister(s)` : ''} />
                <DetailRow icon={MapPin} label="Family location" value={profile.family_location} />
              </div>
            </Section>
          ) : null}
        </div>
      </div>
    </div>
  )
}
