import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Mail, ArrowRight, Loader2, CheckCircle2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { forgotPassword, resetPassword } from '@/services/api/auth'

const requestSchema = z.object({
  identifier: z.string().min(3, 'Enter your email or phone number'),
})
const resetSchema = z.object({
  code: z.string().min(4, 'Enter the reset code'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type RequestValues = z.infer<typeof requestSchema>
type ResetValues = z.infer<typeof resetSchema>

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request')
  const [identifier, setIdentifier] = useState('')
  const [info, setInfo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const requestForm = useForm<RequestValues>({ resolver: zodResolver(requestSchema) })
  const resetForm = useForm<ResetValues>({ resolver: zodResolver(resetSchema) })

  const onRequest = async (values: RequestValues) => {
    setError(null)
    try {
      const res = await forgotPassword(values.identifier)
      setIdentifier(values.identifier)
      setInfo(res.message || 'A reset code has been sent.')
      setStep('reset')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const onReset = async (values: ResetValues) => {
    setError(null)
    try {
      await resetPassword(identifier, values.code, values.newPassword)
      setStep('done')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const inputClass = 'h-12 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="absolute left-4 top-4 sm:left-6 sm:top-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="mx-auto h-16 w-auto" />
          <h1 className="mt-4 font-serif text-3xl font-bold text-foreground">Reset password</h1>
          <p className="mt-2 text-muted-foreground">
            {step === 'request' && 'Enter your email or phone to receive a reset code'}
            {step === 'reset' && 'Enter the code and your new password'}
            {step === 'done' && 'Your password has been reset'}
          </p>
        </div>

        <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-lg sm:p-8">
          {error && (
            <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={requestForm.handleSubmit(onRequest)} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Email or phone</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    {...requestForm.register('identifier')}
                    type="text"
                    placeholder="you@example.com or 9876543210"
                    className={inputClass}
                  />
                </div>
                {requestForm.formState.errors.identifier && (
                  <p className="mt-1 text-xs text-destructive">{requestForm.formState.errors.identifier.message}</p>
                )}
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={requestForm.formState.isSubmitting}>
                {requestForm.formState.isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Send Reset Code <ArrowRight className="h-5 w-5" /></>}
              </Button>
            </form>
          )}

          {step === 'reset' && (
            <>
              {info && <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">{info}</div>}
              <form onSubmit={resetForm.handleSubmit(onReset)} className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Reset code</label>
                  <input
                    {...resetForm.register('code')}
                    type="text"
                    placeholder="6-digit code"
                    className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  {resetForm.formState.errors.code && <p className="mt-1 text-xs text-destructive">{resetForm.formState.errors.code.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">New password</label>
                  <input
                    {...resetForm.register('newPassword')}
                    type="password"
                    placeholder="At least 8 characters"
                    className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  {resetForm.formState.errors.newPassword && <p className="mt-1 text-xs text-destructive">{resetForm.formState.errors.newPassword.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Confirm password</label>
                  <input
                    {...resetForm.register('confirmPassword')}
                    type="password"
                    placeholder="Re-enter password"
                    className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  {resetForm.formState.errors.confirmPassword && <p className="mt-1 text-xs text-destructive">{resetForm.formState.errors.confirmPassword.message}</p>}
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={resetForm.formState.isSubmitting}>
                  {resetForm.formState.isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Reset Password <ArrowRight className="h-5 w-5" /></>}
                </Button>
              </form>
            </>
          )}

          {step === 'done' && (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
              <p className="mt-4 text-sm text-muted-foreground">Your password has been reset. You can now sign in.</p>
              <Button className="mt-6 w-full" onClick={() => navigate('/login')}>Go to Login</Button>
            </div>
          )}

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <Link to="/login" className="text-primary hover:underline">Back to login</Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
