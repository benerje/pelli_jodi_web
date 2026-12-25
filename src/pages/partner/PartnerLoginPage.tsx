import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PartnerAuthShell } from '@/components/partner/PartnerAuthShell'
import { useToast } from '@/components/ui/Toast'
import { loginPartner } from '@/services/api/partner'
import { savePartnerTokens } from '@/services/storage/partnerTokenStorage'
import { usePartnerStore } from '@/store/partnerStore'

const schema = z.object({
  identifier: z.string().trim().min(3, 'Enter your registered email or mobile number'),
  password: z.string().min(1, 'Enter your password'),
  rememberMe: z.boolean(),
})

type FormValues = z.infer<typeof schema>

export default function PartnerLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const setPartner = usePartnerStore((s) => s.setPartner)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: '', password: '', rememberMe: true },
  })

  const onSubmit = async (values: FormValues) => {
    setError(null)
    try {
      const result = await loginPartner(values.identifier, values.password, values.rememberMe)
      await savePartnerTokens({ access: result.access, refresh: result.refresh })
      setPartner(result.partner)
      toast.success(`Welcome back, ${result.partner.business_name}.`)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from.startsWith('/partner') ? from : '/partner/dashboard', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <PartnerAuthShell
      eyebrow="Partner sign in"
      heading="Your matrimony business, beautifully managed."
      subheading="Sign in to publish profiles, respond to genuine enquiries and track how members discover your business."
    >
      <div className="mb-7">
        <span className="inline-flex items-center rounded-full border border-[#D9B65A]/40 bg-[#FFF8E6] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A6100]">
          Business Partner
        </span>
        <h2 className="mt-4 font-serif text-3xl font-bold text-foreground">Partner sign in</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Access your dashboard to manage profiles and enquiries.
        </p>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-xl shadow-[#49264F]/5 sm:p-7">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="partner-identifier" className="mb-1.5 block text-sm font-medium text-foreground">
              Email or mobile number
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="partner-identifier"
                {...register('identifier')}
                type="text"
                autoComplete="username"
                placeholder="bureau@example.com or 9876543210"
                className="h-12 w-full rounded-xl border border-border bg-white pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {errors.identifier ? <p className="mt-1 text-xs font-medium text-destructive">{errors.identifier.message}</p> : null}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="partner-password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <Link to="/partner/forgot-password" className="text-xs font-semibold text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="partner-password"
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="h-12 w-full rounded-xl border border-border bg-white pl-10 pr-12 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password ? <p className="mt-1 text-xs font-medium text-destructive">{errors.password.message}</p> : null}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
            <input
              type="checkbox"
              {...register('rememberMe')}
              className="h-4 w-4 rounded border-border accent-[#6D28D9]"
            />
            Keep me signed in on this device
          </label>

          {error ? (
            <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                Sign in to Partner Portal <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 rounded-2xl bg-[#FBF8FC] px-4 py-3.5 text-center text-sm text-muted-foreground">
          New to PelliJodi Partners?{' '}
          <Link to="/partner/register" className="font-semibold text-primary hover:underline">
            Register your business
          </Link>
        </div>
      </div>

      <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
        Looking for your matchmaking account?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Member sign in
        </Link>
      </p>
    </PartnerAuthShell>
  )
}
