import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react'
import { BusinessLogo } from '@/components/partner/BusinessIdentity'
import { Skeleton } from '@/components/ui/Skeleton'
import { listBusinesses, type BusinessSummary } from '@/services/api/businesses'
import { cn } from '@/lib/utils'

function StoryRing({ business }: { business: BusinessSummary }) {
  const verified = business.verified || business.verification_status === 'verified'
  return (
    <Link
      to={`/businesses/${business.id}`}
      className="group flex w-[92px] shrink-0 flex-col items-center gap-2 rounded-2xl p-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:w-[104px]"
      aria-label={`View ${business.business_name} business profile and ${business.total_active_profiles} active profiles`}
    >
      <span
        className={cn(
          'relative block rounded-full p-[3px] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.04]',
          verified
            ? 'bg-[conic-gradient(from_210deg,#D0A840,#F1DB9B,#B8860B,#F1DB9B,#D0A840)] shadow-[0_6px_18px_rgba(208,168,64,0.28)]'
            : 'bg-[conic-gradient(from_210deg,#E9E3F2,#CFC7DC,#E9E3F2)]'
        )}
      >
        <span className="block rounded-full bg-white p-1">
          <span className="relative block overflow-hidden rounded-full">
            <BusinessLogo
              name={business.business_name}
              logoUrl={business.logo_url}
              size="lg"
              className={cn(
                'h-[68px] w-[68px] rounded-full border-0 shadow-none sm:h-[78px] sm:w-[78px]',
                !verified && 'opacity-90'
              )}
              imgClassName="p-2"
            />
            <span
              className={cn(
                'pointer-events-none absolute inset-0 rounded-full ring-2 ring-inset transition-colors',
                verified ? 'ring-[#D0A840]/35' : 'ring-border'
              )}
            />
          </span>
        </span>
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm',
            verified ? 'bg-[#FFF8E6] text-[#B8860B]' : 'bg-muted text-muted-foreground'
          )}
          title={verified ? 'Verified business' : 'Unverified business'}
        >
          {verified ? <BadgeCheck className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
        </span>
      </span>

      <span className="w-full">
        <span className="block truncate text-xs font-semibold text-foreground group-hover:text-primary">
          {business.business_name}
        </span>
        <span
          className={cn(
            'mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium',
            verified ? 'text-[#8A6100]' : 'text-muted-foreground'
          )}
        >
          {verified ? <BadgeCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
          {verified ? 'Verified' : 'Unverified'}
        </span>
        <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
          {business.total_active_profiles} active profile{business.total_active_profiles === 1 ? '' : 's'}
        </span>
      </span>
    </Link>
  )
}

function StoriesSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="flex w-[92px] shrink-0 flex-col items-center gap-2 sm:w-[104px]">
          <Skeleton className="h-[82px] w-[82px] rounded-full sm:h-[92px] sm:w-[92px]" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-2.5 w-12" />
        </div>
      ))}
    </div>
  )
}

export function BusinessStoriesRow() {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const { data, isLoading, isError } = useQuery({
    queryKey: ['businesses', 'stories'],
    queryFn: () => listBusinesses({ limit: 30 }),
    staleTime: 60_000,
  })

  const scrollBy = (direction: 1 | -1) => {
    const node = scrollerRef.current
    if (!node) return
    node.scrollBy({ left: direction * Math.max(260, node.clientWidth * 0.7), behavior: 'smooth' })
  }

  const businesses = data ?? []

  return (
    <section
      aria-label="Business stories"
      className="mb-7 overflow-hidden rounded-3xl border border-border/60 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF8E6] text-[#B8860B]">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="truncate font-serif text-lg font-bold text-foreground sm:text-xl">Business Stories</h2>
          </div>
          <p className="mt-1 pl-10 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Explore verified matrimony businesses and their curated profiles.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Scroll business stories left"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-white text-muted-foreground transition hover:border-primary/40 hover:text-primary"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Scroll business stories right"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-white text-muted-foreground transition hover:border-primary/40 hover:text-primary"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Link
            to="/businesses"
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-primary transition hover:bg-primary/5"
          >
            Explore <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <StoriesSkeleton />
      ) : isError ? (
        <p className="rounded-2xl border border-dashed border-border bg-[#FBF8FC] px-4 py-5 text-center text-sm text-muted-foreground">
          Business stories are taking a moment to load. Please try again shortly.
        </p>
      ) : businesses.length === 0 ? (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-border bg-[#FBF8FC] px-4 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-serif text-sm font-bold text-foreground">No business stories yet</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Verified matrimony businesses will appear here as soon as they publish profiles.
            </p>
          </div>
          <Link
            to="/partner/register"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 px-3.5 py-2 text-xs font-semibold text-primary transition hover:bg-primary/5"
          >
            List your business <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="flex gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
        >
          {businesses.map((business) => (
            <StoryRing key={business.id} business={business} />
          ))}
        </div>
      )}
    </section>
  )
}
