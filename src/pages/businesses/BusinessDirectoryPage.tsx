import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react'
import { BusinessLogo, VerificationBadge } from '@/components/partner/BusinessIdentity'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/Skeleton'
import { inputClass } from '@/components/ui/form'
import { listBusinesses } from '@/services/api/businesses'

function DirectorySkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <Skeleton className="h-16 w-16 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-4/5" />
          <div className="mt-5 flex items-center justify-between">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function BusinessDirectoryPage() {
  const [search, setSearch] = useState('')
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['businesses', 'directory', search.trim()],
    queryFn: () => listBusinesses({ limit: 60, query: search.trim() || undefined }),
    staleTime: 60_000,
  })
  const businesses = data ?? []

  return (
    <div className="min-h-screen bg-[#FBF8FC]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs font-medium text-muted-foreground">
          <Link to="/" className="transition hover:text-primary">
            Home
          </Link>
          <span className="mx-2 text-border">/</span>
          <span className="text-foreground">Businesses</span>
        </nav>

        <section className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#6D28D9]/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#D0A840]/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B65A]/40 bg-[#FFF8E6] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A6100]">
                <Sparkles className="h-3.5 w-3.5" /> Business Discovery
              </span>
              <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-foreground sm:text-4xl">
                Discover matrimony businesses on PelliJodi
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Explore trusted marriage bureaus, matchmaking agencies and independent matchmakers. Open a business
                story to browse only the profiles that business has published.
              </p>

              <div className="relative mt-6 max-w-xl">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search businesses by name"
                  aria-label="Search businesses by name"
                  className={inputClass + ' h-12 rounded-full border-border/80 bg-white pl-11 pr-4 shadow-sm'}
                />
              </div>
            </div>

            <div className="rounded-3xl border border-primary/15 bg-[#FBF8FC] p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-serif text-base font-bold text-foreground">Are you a matrimony business?</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    List your bureau with a verified brand page and profile catalogue.
                  </p>
                </div>
              </div>
              <Link
                to="/partner/register"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90"
              >
                Become a Partner <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                Already listed?{' '}
                <Link to="/partner/login" className="font-semibold text-primary hover:underline">
                  Partner sign in
                </Link>
              </p>
            </div>
          </div>
        </section>

        <div className="mt-8 mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">Partner businesses</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLoading
                ? 'Loading businesses…'
                : `${businesses.length} business${businesses.length === 1 ? '' : 'es'} with active profiles`}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <BadgeCheck className="h-3.5 w-3.5 text-[#B8860B]" /> Verified badge shown where applicable
          </span>
        </div>

        {isLoading ? (
          <DirectorySkeleton />
        ) : isError ? (
          <div className="rounded-3xl border border-border/60 bg-white px-6 py-14 text-center shadow-sm">
            <RefreshCw className="mx-auto h-8 w-8 text-destructive/70" />
            <h3 className="mt-3 font-serif text-lg font-bold text-foreground">We couldn't load businesses</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Check your connection and try again.
            </p>
            <Button className="mt-5" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={isFetching ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} /> Retry
            </Button>
          </div>
        ) : businesses.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-serif text-lg font-bold text-foreground">
              {search.trim() ? `No businesses match “${search.trim()}”` : 'No business stories published yet'}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {search.trim()
                ? 'Try a shorter name or clear the search to see every partner business.'
                : 'Businesses appear here once they publish their first active profile on PelliJodi.'}
            </p>
            {search.trim() ? (
              <Button variant="outline" className="mt-5" onClick={() => setSearch('')}>
                Clear search
              </Button>
            ) : (
              <Link to="/partner/register" className="mt-5 inline-block">
                <Button>List your business</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((business) => {
              const verified = business.verified || business.verification_status === 'verified'
              return (
                <Link
                  key={business.id}
                  to={`/businesses/${business.id}`}
                  className="group flex flex-col rounded-3xl border border-border/60 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl"
                >
                  <div className="flex items-start gap-4">
                    <BusinessLogo
                      name={business.business_name}
                      logoUrl={business.logo_url}
                      size="md"
                      className="shadow-md ring-4 ring-[#FBF8FC]"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-serif text-lg font-bold leading-snug text-foreground transition group-hover:text-primary">
                        {business.business_name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-muted-foreground">{business.business_type_label}</p>
                      <div className="mt-2">
                        <VerificationBadge
                          verified={verified}
                          status={business.verification_status}
                          className={verified ? '' : 'opacity-90'}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-2 min-h-[2.6rem] text-sm leading-relaxed text-muted-foreground">
                    {business.business_description ||
                      `${business.business_name} publishes curated matrimony profiles on PelliJodi.`}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                    {business.business_location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {business.business_location}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      {verified ? (
                        <BadgeCheck className="h-3.5 w-3.5 text-[#B8860B]" />
                      ) : (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      )}
                      {verified ? 'Verified business' : 'Unverified business'}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF8FC] px-3 py-1.5 text-xs font-semibold text-foreground">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      {business.total_active_profiles} active profile{business.total_active_profiles === 1 ? '' : 's'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      View business <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
