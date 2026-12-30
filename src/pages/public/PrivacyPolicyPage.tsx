import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, Lock, Eye, Database, UserCheck, Mail } from 'lucide-react'

const SECTIONS = [
  {
    icon: Database,
    title: '1. Information We Collect',
    body: [
      'When you register on PelliJodi, we collect the information you provide to create and verify your matrimonial profile, including your full name, email address, phone number, date of birth, gender, height, marital status, mother tongue, location, education, occupation, family details, and horoscope/Kundali details (if provided).',
      'We also store photos and identity verification documents you upload, as well as partner business details if you register as a marriage bureau or matchmaker.',
    ],
  },
  {
    icon: UserCheck,
    title: '2. How We Use Your Information',
    body: [
      'We use your information to create and display your profile to compatible matches, calculate compatibility and horoscope (Guna Milan) scores, deliver interest requests and private messages, and verify profile authenticity.',
      'Your email address or phone number may be used for account security, password resets, and important service notifications.',
    ],
  },
  {
    icon: Eye,
    title: '3. Privacy Controls & Sharing',
    body: [
      'You control what other members see. Private photos and contact details are only shared according to your privacy settings or when you accept an interest from another member.',
      'We never sell your personal information to third parties. Data is shared only with trusted infrastructure providers needed to operate PelliJodi (such as cloud database, object storage, and transactional email delivery).',
    ],
  },
  {
    icon: Lock,
    title: '4. Data Security & Retention',
    body: [
      'Passwords are securely hashed, sessions are protected with signed tokens, and media files are served over encrypted HTTPS connections.',
      'We retain your profile data while your account is active. You may update your details or request account deletion at any time from your account settings or by contacting support.',
    ],
  },
  {
    icon: ShieldCheck,
    title: '5. Your Rights',
    body: [
      'You have the right to access, correct, or delete your personal information, hide or deactivate your profile, and withdraw consent for optional profile fields.',
    ],
  },
  {
    icon: Mail,
    title: '6. Contact Us',
    body: [
      'If you have questions about this Privacy Policy or how your data is handled, please reach out to us at admin@pellijodi.in.',
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-3.5 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Privacy Policy
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl">
            Your Privacy Matters at PelliJodi
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Last updated: December 30, 2026
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            PelliJodi is committed to protecting the privacy and trust of individuals and families
            using our matrimonial platform. This policy explains what information we collect, how
            we use it, and the controls you have over your data.
          </p>

          <div className="mt-8 space-y-6">
            {SECTIONS.map((section) => (
              <section
                key={section.title}
                className="rounded-2xl bg-background/50 p-5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <section.icon className="h-4 w-4" />
                  </div>
                  <h2 className="font-serif text-lg font-bold text-foreground">
                    {section.title}
                  </h2>
                </div>
                <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                  {section.body.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
