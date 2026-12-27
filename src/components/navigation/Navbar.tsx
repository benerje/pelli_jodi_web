import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, X, LogIn, UserPlus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/Modal'
import { useSessionStore } from '@/store/sessionStore'
import { usePartnerStore } from '@/store/partnerStore'

const navLinks = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Success Stories', href: '#success' },
  { label: 'About', href: '#about' },
]

const faqs = [
  { q: 'How does PelliJodi work?', a: 'Create your profile, browse matches, send interests, and connect. Our smart matching helps you find compatible partners faster.' },
  { q: 'Is my profile information safe?', a: 'Yes. We use secure storage, privacy controls, and verification. You control what others see.' },
  { q: 'Can I use PelliJodi for free?', a: 'Yes, you can create a profile and explore basic matches for free. Upgrade for unlimited features.' },
  { q: 'How are matches recommended?', a: 'Based on your preferences, community, location, education, and partner expectations.' },
  { q: 'Can I hide my profile?', a: 'Yes, you can control profile visibility from your settings at any time.' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState(false)
  const navigate = useNavigate()
  const memberStatus = useSessionStore((s) => s.status)
  const partnerStatus = usePartnerStore((s) => s.status)
  const isMember = memberStatus === 'authenticated'
  const isPartner = partnerStatus === 'authenticated'
  const logoTo = isMember ? '/dashboard' : isPartner ? '/partner/dashboard' : '/'
  const logoLabel = isMember ? 'Go to member dashboard' : isPartner ? 'Go to partner dashboard' : 'PelliJodi home'

  return (
    <>
      <header className="sticky top-0 z-50 w-full">
        <div className="glass border-b border-border/60">
          <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link to={logoTo} aria-label={logoLabel} className="flex items-center translate-y-1.5 lg:translate-y-0">
              <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-8 w-auto sm:h-10 lg:h-12" />
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => setFaqOpen(true)}
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                FAQ
              </button>
              <Link
                to="/partner/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Partner Login
              </Link>
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                <LogIn className="h-4 w-4" /> Log in
              </Button>
              <Button variant="gold" size="sm" onClick={() => navigate('/register')}>
                <UserPlus className="h-4 w-4" /> Create Profile
              </Button>
            </div>

            <button
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="glass border-b border-border/60 lg:hidden"
            >
              <div className="flex flex-col gap-1 px-4 py-4">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-primary/5"
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setFaqOpen(true)
                  }}
                  className="rounded-xl px-4 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-primary/5"
                >
                  FAQ
                </button>
                <Link
                  to="/partner/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
                >
                  Partner Login
                </Link>
                <div className="mt-2 flex flex-col gap-2 border-t border-border/60 pt-3">
                  <Button variant="outline" className="w-full" onClick={() => { setOpen(false); navigate('/login') }}><LogIn className="h-4 w-4" /> Log in</Button>
                  <Button variant="gold" className="w-full" onClick={() => { setOpen(false); navigate('/register') }}><UserPlus className="h-4 w-4" /> Create Profile</Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <Modal
        open={faqOpen}
        onOpenChange={setFaqOpen}
        title="Frequently Asked Questions"
        description="Quick answers about PelliJodi."
        size="lg"
      >
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-border/60 bg-white p-4 shadow-sm transition-all open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-foreground">
                {f.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Modal>
    </>
  )
}
