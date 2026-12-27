import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, BadgeCheck, BarChart3, Inbox, Users } from 'lucide-react'
import { usePartnerStore } from '@/store/partnerStore'

const highlights = [
  { icon: Users, title: 'Manage every profile in one place', text: 'Draft, publish, lock and update profiles from your team dashboard.' },
  { icon: Inbox, title: 'Convert enquiries faster', text: 'Receive interests from genuine members and respond instantly.' },
  { icon: BarChart3, title: 'Know what is working', text: 'Track profile views, active listings and monthly plan usage.' },
  { icon: BadgeCheck, title: 'Build a trusted brand', text: 'Your business logo and story appear across PelliJodi discovery.' },
]

export function PartnerAuthShell({
  children,
  eyebrow,
  heading,
  subheading,
}: {
  children: ReactNode
  eyebrow: string
  heading: string
  subheading: string
}) {
  const partnerStatus = usePartnerStore((s) => s.status)
  const logoTo = partnerStatus === 'authenticated' ? '/partner/dashboard' : '/'

  return (
    <div className="flex min-h-screen bg-[#FBF8FC]">
      <aside className="relative hidden w-[46%] max-w-[620px] shrink-0 flex-col justify-between overflow-hidden bg-[#2A1733] px-10 py-10 text-white lg:flex xl:px-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#6D28D9]/30 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-[#D0A840]/15 blur-3xl" aria-hidden="true" />
        <div className="relative flex items-center justify-between">
          <Link
            to={logoTo}
            aria-label={partnerStatus === 'authenticated' ? 'Go to partner dashboard' : 'PelliJodi home'}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-lg"
          >
            <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-8 w-auto" />
          </Link>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F1DB9B]">
            Partner Portal
          </span>
        </div>

        <div className="relative max-w-md py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E9C97B]">{eyebrow}</p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] text-white xl:text-[2.9rem]">{heading}</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-white/70">{subheading}</p>

          <ul className="mt-9 space-y-4">
            {highlights.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-[#F1DB9B]">
                  <item.icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/60">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/50">
          <span>© {new Date().getFullYear()} PelliJodi. All rights reserved.</span>
          <Link to="/businesses" className="inline-flex items-center gap-1 font-medium text-white/70 transition hover:text-white">
            Explore businesses <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 pt-6 sm:px-8 lg:px-12">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <Link to="/login" className="text-xs font-semibold text-muted-foreground transition hover:text-primary">
            Member sign in
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-[520px]"
          >
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-10 w-auto" />
              <span className="rounded-full border border-[#D9B65A]/40 bg-[#FFF8E6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A6100]">
                Partner
              </span>
            </div>
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
