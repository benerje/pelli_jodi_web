import { useSessionStore } from '@/store/sessionStore'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { LogOut, User } from 'lucide-react'
import { logout } from '@/services/api/auth'
import { clearTokens } from '@/services/storage/tokenStorage'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { userId, clearSession } = useSessionStore()

  const handleLogout = () => {
    clearSession()
    clearTokens().catch(() => {})
    logout().catch(() => {})
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" aria-label="Go to dashboard" className="inline-flex items-center">
            <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-9 w-auto" />
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-bold text-foreground">Welcome to your dashboard</h1>
        <p className="mt-2 text-muted-foreground">User ID: {userId}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {['My Matches', 'Interests', 'Shortlist', 'Notifications', 'Membership', 'Settings'].map((item) => (
            <div key={item} className="rounded-2xl border border-border/60 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground">{item}</span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
