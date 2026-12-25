import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, LogIn, UserPlus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'

const navLinks = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Success Stories', href: '#success' },
  { label: 'About', href: '#about' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass border-b border-border/60">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center">
            <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-12 w-auto" />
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
  )
}
