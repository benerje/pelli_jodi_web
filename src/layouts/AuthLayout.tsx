import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Home, Sparkles, Heart, MessageCircle, User, Menu, X, LogOut, HelpCircle, Bell } from 'lucide-react'
import { useSessionStore } from '@/store/sessionStore'
import { logout } from '@/services/api/auth'
import { clearTokens } from '@/services/storage/tokenStorage'

const tabs = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/matches', label: 'Matches', icon: Sparkles },
  { to: '/interests', label: 'Interests', icon: Heart },
  { to: '/chats', label: 'Chats', icon: MessageCircle },
  { to: '/profile', label: 'Profile', icon: User },
]

export function AuthLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const clearSession = useSessionStore((s) => s.clearSession)

  const handleLogout = () => {
    clearSession()
    clearTokens().catch(() => {})
    logout().catch(() => {})
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border/60 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-border/60 px-6">
          <Link to="/dashboard" aria-label="Go to dashboard" className="inline-flex items-center">
            <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-9 w-auto" />
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <t.icon className="h-5 w-5" />
              {t.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border/60 p-4">
          <NavLink
            to="/help"
            className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <HelpCircle className="h-5 w-5" /> Help & Support
          </NavLink>
          <button
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
          >
            <LogOut className="h-5 w-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-border/60 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Link to="/dashboard" aria-label="Go to dashboard" className="inline-flex items-center">
          <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-8 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          <button className="relative flex h-9 w-9 items-center justify-center rounded-full text-foreground">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent" />
          </button>
          <button onClick={() => setSidebarOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-full text-foreground">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-border/60 px-4">
              <Link to="/dashboard" aria-label="Go to dashboard" onClick={() => setSidebarOpen(false)} className="inline-flex items-center">
                <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-8 w-auto" />
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1 p-4">
              {tabs.map((t) => (
                <NavLink
                  key={t.to}
                  to={t.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`
                  }
                >
                  <t.icon className="h-5 w-5" />
                  {t.label}
                </NavLink>
              ))}
            </nav>
            <div className="border-t border-border/60 p-4">
              <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground hover:text-destructive">
                <LogOut className="h-5 w-5" /> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right column: top header + content */}
      <div className="flex min-w-0 flex-1 flex-col">
      {/* Top header (desktop) */}
      <div className="hidden lg:flex lg:h-16 lg:items-center lg:justify-between lg:border-b lg:border-border/60 lg:bg-white lg:px-8">
        <div>
          <h2 className="font-serif text-lg font-bold text-foreground">Welcome back</h2>
          <p className="text-xs text-muted-foreground">Find your perfect match today</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="relative flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
          </button>
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-border/60 bg-white px-2 py-1.5 transition hover:shadow-sm"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-xs font-bold text-white">
                U
              </div>
              <span className="text-sm font-medium text-foreground">Account</span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-12 w-48 rounded-2xl border border-border/60 bg-white p-2 shadow-xl">
                <button onClick={() => { setMenuOpen(false); navigate('/profile') }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-muted">
                  <User className="h-4 w-4" /> My Profile
                </button>
                <button onClick={() => { setMenuOpen(false); handleLogout() }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-destructive hover:bg-destructive/5">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pt-14 lg:pt-16 pb-16 lg:pb-0">
        <Outlet />
      </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-border/60 bg-white/95 backdrop-blur lg:hidden">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-xs font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <t.icon className="h-5 w-5" />
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
