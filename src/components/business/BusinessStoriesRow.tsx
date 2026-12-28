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
      to={`/businesses/${business.id}/profiles`}
      title={`${business.business_name} (${verified ? 'Verified' : 'Unverified'}) · ${business.total_active_profiles} active profile${business.total_active_profiles === 1 ? '' : 's'}`}
      aria-label={`Open profiles from ${business.business_name} (${verified ? 'Verified' : 'Unverified'}, ${business.total_active_profiles} active profiles)`}
      className="group flex w-[68px] shrink-0 flex-col items-center gap-1 rounded-xl p-0.5 text-center outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:w-[74px]"
    >
      <span
        className={cn(
          'relative block rounded-full p-[2px] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-[1.04]',
          verified
            ? 'bg-[conic-gradient(from_210deg,#D0A840,#F1DB9B,#B8860B,#F1DB9B,#D0A840)] shadow-[0_3px_10px_rgba(208,168,64,0.25)]'
            : 'bg-[conic-gradient(from_210deg,#E9E3F2,#CFC7DC,#E9E3F2)]'
        )}
      >
        <span className="block rounded-full bg-white p-[2px]">
          <span className="relative block overflow-hidden rounded-full">
            <BusinessLogo
              name={business.business_name}
              logoUrl={business.logo_url}
              size="md"
              className={cn(
                'h-11 w-11 rounded-full border-0 text-sm shadow-none sm:h-12 sm:w-12',
                !verified && 'opacity-95'
              )}
              imgClassName="p-1.5"
            />
            <span
              className={cn(
                'pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset',
                verified ? 'ring-[#D0A840]/35' : 'ring-border/70'
              )}
            />
          </span>
        </span>
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border-[1.5px] border-white shadow-sm',
            verified ? 'bg-[#FFF8E6] text-[#B8860B]' : 'bg-muted text-muted-foreground'
          )}
          aria-hidden="true"
        >
          {verified ? <BadgeCheck className="h-2.5 w-2.5" /> : <ShieldAlert className="h-2.5 w-2.5" />}
        </span>
      </span>

      <span className="w-full truncate text-[11px] font-medium leading-tight text-foreground group-hover:text-primary">
        {business.business_name}
      </span>
    </Link>
  )
}

function StoriesSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden py-0.5">
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index} className="flex w-[68px] shrink-0 flex-col items-center gap-1.5 sm:w-[74px]">
          <Skeleton className="h-[52px] w-[52px] rounded-full sm:h-[56px] sm:w-[56px]" />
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
    node.scrollBy({ left: direction * Math.max(220, node.clientWidth * 0.7), behavior: 'smooth' })
  }

  const businesses = data ?? []

  return (
    <section
      aria-label="Business stories"
      className="mb-4 rounded-2xl border border-border/60 bg-white px-3.5 py-2.5 shadow-sm sm:px-4"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFF8E6] text-[#B8860B]">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <h2 className="truncate font-serif text-sm font-bold text-foreground">Business Stories</h2>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {businesses.length > 0 ? (
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Scroll business stories left"
                className="flex h-6 w-6 items-center justify-center rounded-full border border-border/70 bg-white text-muted-foreground transition hover:border-primary/40 hover:text-primary"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Scroll business stories right"
                className="flex h-6 w-6 items-center justify-center rounded-full border border-border/70 bg-white text-muted-foreground transition hover:border-primary/40 hover:text-primary"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
          <Link
            to="/businesses"
            className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold text-primary transition hover:bg-primary/5"
          >
            Explore <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <StoriesSkeleton />
      ) : isError ? (
        <p className="rounded-xl border border-dashed border-border bg-[#FBF8FC] px-3 py-2 text-center text-xs text-muted-foreground">
          Business stories are taking a moment to load. Please try again shortly.
        </p>
      ) : businesses.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border bg-[#FBF8FC] px-3 py-2">
          <p className="text-xs text-muted-foreground">
            No business stories yet — verified matrimony businesses will appear here.
          </p>
          <Link
            to="/partner/register"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            List your business <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="flex gap-2.5 overflow-x-auto scroll-smooth py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-3"
        >
          {businesses.map((business) => (
            <StoryRing key={business.id} business={business} />
          ))}
        </div>
      )}
    </section>
  )
}
