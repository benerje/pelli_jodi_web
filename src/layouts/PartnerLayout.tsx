import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Building2,
  ChevronDown,
  CreditCard,
  ExternalLink,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  Users,
  X,
} from 'lucide-react'
import { BusinessLogo, VerificationBadge } from '@/components/partner/BusinessIdentity'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown'
import { getPartnerBusiness, logoutPartner } from '@/services/api/partner'
import { clearPartnerTokens, getPartnerRefreshToken } from '@/services/storage/partnerTokenStorage'
import { usePartnerStore } from '@/store/partnerStore'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/partner/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/partner/profiles', label: 'My Profiles', icon: Users },
  { to: '/partner/profiles/new', label: 'Add New Profile', icon: PlusCircle },
  { to: '/partner/interests', label: 'Interests & Enquiries', icon: Heart },
  { to: '/partner/business', label: 'Business Profile', icon: Building2 },
  { to: '/partner/subscription', label: 'Subscription / Plans', icon: CreditCard },
  { to: '/partner/settings', label: 'Settings', icon: Settings },
]

const bottomNav = [
  { to: '/partner/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/partner/profiles', label: 'Profiles', icon: Users },
  { to: '/partner/profiles/new', label: 'Add', icon: PlusCircle, primary: true },
  { to: '/partner/interests', label: 'Enquiries', icon: Heart },
  { to: '/partner/business', label: 'Business', icon: Building2 },
]

function titleFor(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/partner/dashboard') return { title: 'Partner Dashboard', subtitle: 'Your business at a glance' }
  if (pathname === '/partner/profiles/new') return { title: 'Add New Profile', subtitle: 'Create a matrimony profile in guided steps' }
  if (/^\/partner\/profiles\/[^/]+\/edit\/?$/.test(pathname)) return { title: 'Edit Profile', subtitle: 'Keep this profile accurate and up to date' }
  if (pathname.startsWith('/partner/profiles')) return { title: 'My Profiles', subtitle: 'Publish, lock and manage your profile catalogue' }
  if (pathname.startsWith('/partner/interests')) return { title: 'Interests & Enquiries', subtitle: 'Members who want to connect with your profiles' }
  if (pathname.startsWith('/partner/business')) return { title: 'Business Profile', subtitle: 'Branding and contact details shown on PelliJodi' }
  if (pathname.startsWith('/partner/subscription')) return { title: 'Subscription & Plans', subtitle: 'Your plan limits and usage this month' }
  if (pathname.startsWith('/partner/settings')) return { title: 'Settings', subtitle: 'Account, password and security' }
  return { title: 'Partner Portal', subtitle: 'Manage your matrimony business' }
}

function isRouteActive(pathname: string, to: string): boolean {
  if (to === '/partner/dashboard') return pathname === '/partner/dashboard'
  if (to === '/partner/profiles') {
    return pathname.startsWith('/partner/profiles') && pathname !== '/partner/profiles/new'
  }
  if (to === '/partner/profiles/new') {
    return pathname === '/partner/profiles/new' || /^\/partner\/profiles\/[^/]+\/edit\/?$/.test(pathname)
  }
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function PartnerLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const partner = usePartnerStore((s) => s.partner)
  const setPartner = usePartnerStore((s) => s.setPartner)
  const clearPartner = usePartnerStore((s) => s.clearPartner)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const { data: business } = useQuery({
    queryKey: ['partner', 'business'],
    queryFn: getPartnerBusiness,
    staleTime: 60_000,
  })

  // Keep the persisted store in sync with the latest business branding from the API.
  useEffect(() => {
    if (business) setPartner(business)
  }, [business, setPartner])

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  const handleLogout = async () => {
    try {
      const refresh = await getPartnerRefreshToken()
      if (refresh) {
        // Best effort: still clear this device even if the session has already expired.
        apiLogout(refresh)
      }
    } catch {
      // ignore network failures while signing out locally
    }
    await clearPartnerTokens()
    clearPartner()
    queryClient.clear()
    navigate('/partner/login', { replace: true })
  }

  const apiLogout = (refresh: string) => {
    logoutPartner(refresh).catch(() => {})
  }

  const { title, subtitle } = titleFor(location.pathname)
  const logoSrc = business?.logo_url ?? partner?.logo_url ?? ''
  const businessName = partner?.business_name ?? 'Your business'
  const planName = business?.subscription?.plan?.name ?? partner?.subscription?.plan?.name

  return (
    <div className="flex min-h-screen bg-[#FBF8FC]">
      {/* Desktop sidebar */}
      <aside className="hidden w-[268px] shrink-0 flex-col border-r border-border/60 bg-white lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-border/60 px-5">
          <Link to="/partner/dashboard" className="inline-flex items-center">
            <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-9 w-auto" />
          </Link>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
            Partner
          </span>
        </div>

        <div className="px-4 pt-4">
          <div className="rounded-2xl border border-border/70 bg-gradient-to-b from-[#FBF8FC] to-white p-3.5">
            <div className="flex items-center gap-3">
              <BusinessLogo name={businessName} logoUrl={logoSrc} size="md" className="shadow-md" />
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-bold leading-tight text-foreground" title={businessName}>
                  {businessName}
                </p>
                {planName ? <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">{planName} plan</p> : null}
              </div>
            </div>
            <VerificationBadge
              verified={partner?.verified}
              status={partner?.verification_status}
              className="mt-3"
            />
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Partner portal navigation">
          {navItems.map((item) => {
            const active = isRouteActive(location.pathname, item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-border/60 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" /> Logout
          </button>
          <p className="mt-2 px-3.5 text-[11px] leading-relaxed text-muted-foreground/80">
            Manage your business on PelliJodi Partner Portal.
          </p>
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Partner navigation">
          <div className="absolute inset-0 bg-[#1d1424]/50 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)} />
          <div className="absolute left-0 top-0 flex h-full w-[300px] max-w-[86vw] flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-border/60 px-4">
              <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-9 w-auto" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-border/60 px-4 py-4">
              <div className="flex items-center gap-3">
                <BusinessLogo name={businessName} logoUrl={logoSrc} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-serif text-sm font-bold text-foreground">{businessName}</p>
                  <p className="truncate text-xs text-muted-foreground">{partner?.email}</p>
                  <VerificationBadge verified={partner?.verified} status={partner?.verification_status} className="mt-1.5" />
                </div>
              </div>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Partner navigation mobile">
              {navItems.map((item) => {
                const active = isRouteActive(location.pathname, item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors',
                      active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <div className="border-t border-border/60 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-destructive hover:bg-destructive/5"
              >
                <LogOut className="h-5 w-5" /> Logout
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/60 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-serif text-base font-bold text-foreground sm:text-lg">{title}</h1>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">{subtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {partner?.id ? (
              <Link
                to={`/businesses/${partner.id}`}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 rounded-full border border-border/70 bg-white px-3.5 py-2 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:text-primary sm:inline-flex"
              >
                Public page <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            ) : null}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full border border-border/70 bg-white py-1 pl-1 pr-2.5 text-left transition hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  aria-label="Open account menu"
                >
                  <BusinessLogo name={businessName} logoUrl={logoSrc} size="xs" className="rounded-full" />
                  <span className="hidden max-w-[130px] truncate text-xs font-semibold text-foreground sm:block">{businessName}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>
                  <span className="block truncate normal-case tracking-normal text-foreground">{businessName}</span>
                  <span className="block truncate text-[11px] font-normal text-muted-foreground">{partner?.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate('/partner/business')}>
                  <Building2 className="h-4 w-4" /> Business Profile
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/partner/subscription')}>
                  <CreditCard className="h-4 w-4" /> Subscription
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/partner/settings')}>
                  <Settings className="h-4 w-4" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem danger onSelect={handleLogout}>
                  <LogOut className="h-4 w-4" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 pb-24 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex h-[68px] items-end justify-around border-t border-border/60 bg-white/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
        aria-label="Quick navigation"
      >
        {bottomNav.map((item) => {
          const active = isRouteActive(location.pathname, item.to)
          if (item.primary) {
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-label="Add new profile"
                className="-mt-6 flex flex-col items-center gap-1 text-[10px] font-semibold text-primary"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-white">
                  <item.icon className="h-6 w-6" />
                </span>
                {item.label}
              </Link>
            )
          }
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-w-[56px] flex-col items-center gap-1 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition-colors',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

export default PartnerLayout
