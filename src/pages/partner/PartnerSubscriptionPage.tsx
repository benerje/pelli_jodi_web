import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BadgeCheck,
  Check,
  CreditCard,
  Crown,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { UsageBar } from '@/components/partner/UsageBar'
import {
  changePartnerPlan,
  getPartnerPlans,
  type PartnerPlan,
} from '@/services/api/partner'
import { formatDate, formatINR, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

function limitLabel(value: number | null | undefined): string {
  if (value == null || value < 0) return 'Unlimited'
  return formatNumber(value)
}

function PlanIcon({ code }: { code: string }) {
  if (code === 'enterprise') return <Crown className="h-5 w-5" />
  if (code === 'premium') return <Sparkles className="h-5 w-5" />
  if (code === 'basic') return <Zap className="h-5 w-5" />
  return <ShieldCheck className="h-5 w-5" />
}

function PlansSkeleton() {
  return (
    <div className="mx-auto max-w-[1300px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Skeleton className="h-40 w-full rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-[420px] rounded-3xl" />
        ))}
      </div>
    </div>
  )
}

export default function PartnerSubscriptionPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [targetPlan, setTargetPlan] = useState<PartnerPlan | null>(null)

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['partner', 'plans'],
    queryFn: getPartnerPlans,
    staleTime: 30_000,
  })

  const confirmChange = async () => {
    if (!targetPlan) return
    const plan = targetPlan
    await changePartnerPlan(plan.code)
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['partner', 'plans'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['partner', 'business'] }),
    ])
    setTargetPlan(null)
    toast.success(`Your subscription is now on the ${plan.name} plan.`)
  }

  if (isLoading) return <PlansSkeleton />

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-foreground">We couldn't load subscription plans</h2>
        <p className="mt-2 text-sm text-muted-foreground">{(error as Error)?.message || 'Please try again.'}</p>
        <Button className="mt-5" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Retry
        </Button>
      </div>
    )
  }

  const { plans, current, usage, usage_summary: summary } = data
  const currentPlan = current.plan
  const isPaid = currentPlan.price_paise > 0
  const targetIsPaid = (targetPlan?.price_paise ?? 0) > 0
  const targetDirection =
    targetPlan && targetPlan.sort_order > currentPlan.sort_order ? 'Upgrade' : 'Switch plan'

  return (
    <div className="mx-auto max-w-[1300px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#6D28D9]/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#2A1733] text-[#F1DB9B] shadow-lg">
              <CreditCard className="h-7 w-7" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Current subscription
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">{currentPlan.name}</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D9B65A]/50 bg-[#FFF8E6] px-2.5 py-1 text-[11px] font-bold text-[#8A6100]">
                  <BadgeCheck className="h-3.5 w-3.5" /> Active
                </span>
                {isPaid ? (
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary">
                    {formatINR(currentPlan.price_inr)} / month
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {currentPlan.description}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Started {formatDate(current.started_at)}
                {current.expires_at
                  ? ` · ${current.days_remaining ?? 0} days remaining (renews/expires ${formatDate(current.expires_at)})`
                  : ' · No expiry on the Free plan'}
              </p>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-md">
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] px-3 py-2.5 text-center">
              <p className="font-serif text-xl font-bold text-foreground">{formatNumber(summary.total_profiles)}</p>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Profiles</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] px-3 py-2.5 text-center">
              <p className="font-serif text-xl font-bold text-foreground">{formatNumber(summary.active_profiles)}</p>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Active</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] px-3 py-2.5 text-center">
              <p className="font-serif text-xl font-bold text-foreground">
                {formatNumber(summary.monthly_profile_views)}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Views / mo</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] px-3 py-2.5 text-center">
              <p className="font-serif text-xl font-bold text-foreground">
                {formatNumber(summary.monthly_contact_requests)}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Requests / mo</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-foreground">Plan usage this month</h3>
              <p className="text-xs text-muted-foreground">
                Limits are applied live from your {currentPlan.name} plan in our catalogue.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <UsageBar label="Profiles created" meter={usage.profiles} />
            <UsageBar label="Active (published) profiles" meter={usage.active_profiles} />
            <UsageBar label="Profile views this month" meter={usage.monthly_profile_views} />
            <UsageBar label="Contact requests this month" meter={usage.monthly_contact_requests} />
          </div>
          <p className="mt-5 rounded-2xl border border-border/60 bg-[#FBF8FC] px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground">
            Reached a limit? Unpublish or delete profiles to free up capacity, or move to a plan with higher limits.
            Published profiles beyond a plan limit stay in your catalogue and can be published once capacity is
            available.
          </p>
        </section>

        <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="font-serif text-lg font-bold text-foreground">What's included in {currentPlan.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">Every limit below comes from the live plan catalogue.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Profiles</p>
              <p className="mt-1 font-serif text-lg font-bold text-foreground">
                {limitLabel(currentPlan.limits.max_profiles)}
              </p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Active profiles</p>
              <p className="mt-1 font-serif text-lg font-bold text-foreground">
                {limitLabel(currentPlan.limits.max_active_profiles)}
              </p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Views / month</p>
              <p className="mt-1 font-serif text-lg font-bold text-foreground">
                {limitLabel(currentPlan.limits.monthly_profile_views)}
              </p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Contact requests</p>
              <p className="mt-1 font-serif text-lg font-bold text-foreground">
                {limitLabel(currentPlan.limits.monthly_contact_requests)}
              </p>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {(currentPlan.features ?? []).map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm text-foreground/80">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                {feature}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-label="Available subscription plans">
        <div className="mb-4">
          <h3 className="font-serif text-xl font-bold text-foreground">Choose the right plan for your business</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Plan limits are configured by PelliJodi and applied immediately after a successful change.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlan.id || plan.code === currentPlan.code
            const paid = plan.price_paise > 0
            const highlighted = plan.code === 'premium'
            return (
              <article
                key={plan.id}
                className={cn(
                  'relative flex flex-col rounded-3xl border bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg',
                  isCurrent
                    ? 'border-primary ring-2 ring-primary/15'
                    : highlighted
                      ? 'border-[#D9B65A]/60'
                      : 'border-border/60'
                )}
              >
                {isCurrent ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-md">
                    Current plan
                  </span>
                ) : highlighted ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#FFF8E6] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#8A6100] ring-1 ring-[#D9B65A]/50">
                    Most popular
                  </span>
                ) : null}

                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      highlighted
                        ? 'bg-[#FFF8E6] text-[#8A6100]'
                        : isCurrent
                          ? 'bg-primary text-white'
                          : 'bg-secondary text-primary'
                    )}
                  >
                    <PlanIcon code={plan.code} />
                  </span>
                  <h4 className="font-serif text-lg font-bold text-foreground">{plan.name}</h4>
                </div>

                <div className="mt-4">
                  <span className="font-serif text-3xl font-bold text-foreground">
                    {paid ? formatINR(plan.price_inr) : 'Free'}
                  </span>
                  {paid ? <span className="ml-1 text-xs font-medium text-muted-foreground">/ month</span> : null}
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {paid ? 'Billed monthly · 30 days' : 'Free forever · no billing'}
                  </p>
                </div>

                <p className="mt-3 min-h-[3rem] text-xs leading-relaxed text-muted-foreground">{plan.description}</p>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-border/60 bg-[#FBF8FC] p-3 text-[11px]">
                  <div>
                    <p className="text-muted-foreground">Profiles</p>
                    <p className="mt-0.5 font-semibold text-foreground">{limitLabel(plan.limits.max_profiles)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Active</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {limitLabel(plan.limits.max_active_profiles)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Views / mo</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {limitLabel(plan.limits.monthly_profile_views)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Requests / mo</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {limitLabel(plan.limits.monthly_contact_requests)}
                    </p>
                  </div>
                </div>

                <ul className="mt-4 flex-1 space-y-2">
                  {(plan.features ?? []).map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/80">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  type="button"
                  variant={isCurrent ? 'outline' : highlighted ? 'default' : 'outline'}
                  className={cn(
                    'mt-5 h-10 w-full',
                    isCurrent && 'border-primary/30',
                    !isCurrent && !highlighted && 'border-primary/30'
                  )}
                  disabled={isCurrent}
                  onClick={() => setTargetPlan(plan)}
                >
                  {isCurrent ? (
                    'Your current plan'
                  ) : paid ? (
                    <>Upgrade to {plan.name}</>
                  ) : (
                    <>Switch to {plan.name}</>
                  )}
                </Button>
                {paid ? (
                  <p className="mt-2 text-center text-[10px] leading-relaxed text-muted-foreground">
                    Paid activation requires online payment to be configured.
                  </p>
                ) : null}
              </article>
            )
          })}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(targetPlan)}
        onOpenChange={(open) => {
          if (!open) setTargetPlan(null)
        }}
        title={targetPlan ? `${targetDirection} to ${targetPlan.name}?` : 'Change plan?'}
        description={
          targetPlan
            ? targetIsPaid
              ? `You are choosing the ${targetPlan.name} plan at ${formatINR(targetPlan.price_inr)} / month. Your current ${currentPlan.name} plan stays active until the change succeeds.`
              : `You are switching to the ${targetPlan.name} plan. If your current usage exceeds the ${targetPlan.name} limits, the change will be blocked with details so you can adjust first.`
            : ''
        }
        note={
          targetPlan && targetPlan.limits
            ? `${limitLabel(targetPlan.limits.max_profiles)} profiles · ${limitLabel(targetPlan.limits.max_active_profiles)} active · ${limitLabel(targetPlan.limits.monthly_profile_views)} views / month · ${limitLabel(targetPlan.limits.monthly_contact_requests)} contact requests / month`
            : undefined
        }
        confirmLabel="Confirm plan change"
        cancelLabel="Keep current plan"
        variant="default"
        onConfirm={confirmChange}
        onError={(err) => toast.error((err as Error).message || 'Could not change your plan. Please try again.')}
      />
    </div>
  )
}
