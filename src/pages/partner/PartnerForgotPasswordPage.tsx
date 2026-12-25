import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, inputClass } from '@/components/ui/form'
import { PartnerAuthShell } from '@/components/partner/PartnerAuthShell'
import { useToast } from '@/components/ui/Toast'
import { forgotPartnerPassword, resetPartnerPassword } from '@/services/api/partner'

const requestSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your registered email or mobile number'),
})
type RequestValues = z.infer<typeof requestSchema>

const resetSchema = z
  .object({
    code: z.string().trim().min(4, 'Enter the reset code').max(12),
    new_password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirm_password: z.string().min(1, 'Re-enter your new password'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })
type ResetValues = z.infer<typeof resetSchema>

export default function PartnerForgotPasswordPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [step, setStep] = useState<'request' | 'reset'>('request')
  const [identifier, setIdentifier] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [resending, setResending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const requestForm = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: { identifier: '' },
  })

  const resetForm = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { code: '', new_password: '', confirm_password: '' },
  })

  const onRequest = async (values: RequestValues) => {
    setError(null)
    try {
      const result = await forgotPartnerPassword(values.identifier)
      setIdentifier(values.identifier.trim())
      setMessage(result.message)
      setStep('reset')
      resetForm.reset()
      toast.success('If your business account exists, a reset code has been sent.')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const onResend = async () => {
    setResending(true)
    try {
      const result = await forgotPartnerPassword(identifier)
      setMessage(result.message)
      toast.success('Reset code requested again.')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setResending(false)
    }
  }

  const onReset = async (values: ResetValues) => {
    setError(null)
    try {
      await resetPartnerPassword({
        identifier,
        code: values.code.trim(),
        new_password: values.new_password,
        confirm_password: values.confirm_password,
      })
      toast.success('Password reset. Sign in with your new password.')
      navigate('/partner/login', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <PartnerAuthShell
      eyebrow="Account recovery"
      heading="Get back to your partner dashboard securely."
      subheading="We will send a one-time reset code to the registered business email. Codes expire quickly and can only be used once."
    >
      <div className="mb-7">
        <span className="inline-flex items-center rounded-full border border-[#D9B65A]/40 bg-[#FFF8E6] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A6100]">
          Partner support
        </span>
        <h2 className="mt-4 font-serif text-3xl font-bold text-foreground">Forgot your password?</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step === 'request'
            ? 'Enter your registered business email or mobile number to request a reset code.'
            : 'Enter the code from your email and choose a new password.'}
        </p>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-xl shadow-[#49264F]/5 sm:p-7">
        {step === 'request' ? (
          <form onSubmit={requestForm.handleSubmit(onRequest)} className="space-y-4" noValidate>
            <Field label="Registered email or mobile" htmlFor="recovery-identifier" required error={requestForm.formState.errors.identifier?.message}>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="recovery-identifier"
                  {...requestForm.register('identifier')}
                  autoComplete="username"
                  className={inputClass + ' pl-10'}
                  placeholder="bureau@example.com or 9876543210"
                />
              </div>
            </Field>

            {error ? (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            ) : null}

            <Button type="submit" size="lg" className="w-full" disabled={requestForm.formState.isSubmitting}>
              {requestForm.formState.isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Send reset code <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        ) : (
          <form onSubmit={resetForm.handleSubmit(onReset)} className="space-y-4" noValidate>
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="leading-relaxed">
                {message || 'If a partner account exists for that email or phone, a reset code has been sent.'}{' '}
                <span className="font-semibold">Sent to {identifier}.</span>
              </p>
            </div>

            <Field label="Reset code" htmlFor="reset-code" required error={resetForm.formState.errors.code?.message}>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="reset-code"
                  {...resetForm.register('code')}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className={inputClass + ' pl-10 tracking-[0.2em]'}
                  placeholder="6-digit code"
                />
              </div>
            </Field>

            <Field label="New password" htmlFor="new-password" required error={resetForm.formState.errors.new_password?.message}>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="new-password"
                  {...resetForm.register('new_password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={inputClass + ' pl-10 pr-11'}
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <Field label="Confirm new password" htmlFor="confirm-new-password" required error={resetForm.formState.errors.confirm_password?.message}>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="confirm-new-password"
                  {...resetForm.register('confirm_password')}
                  type="password"
                  autoComplete="new-password"
                  className={inputClass + ' pl-10'}
                  placeholder="Re-enter new password"
                />
              </div>
            </Field>

            {error ? (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            ) : null}

            <Button type="submit" size="lg" className="w-full" disabled={resetForm.formState.isSubmitting}>
              {resetForm.formState.isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Reset password <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <button
                type="button"
                onClick={() => {
                  setStep('request')
                  setError(null)
                }}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Use a different email/phone
              </button>
              <button
                type="button"
                onClick={onResend}
                disabled={resending}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline disabled:opacity-60"
              >
                {resending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Resend code
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Remembered your password?{' '}
          <Link to="/partner/login" className="font-semibold text-primary hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </PartnerAuthShell>
  )
}
