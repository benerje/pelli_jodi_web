import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Field, inputClass } from '@/components/ui/form'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { BusinessLogo, VerificationBadge } from '@/components/partner/BusinessIdentity'
import {
  changePartnerPassword,
  getPartnerSettings,
  logoutPartnerAll,
  updatePartnerSettings,
} from '@/services/api/partner'
import { clearPartnerTokens } from '@/services/storage/partnerTokenStorage'
import { usePartnerStore } from '@/store/partnerStore'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const digitsOnly = (value: string) => value.replace(/\D/g, '')
const validMobile = (value: string) => {
  const digits = digitsOnly(value)
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
  return /^[6-9]\d{9}$/.test(local)
}

const accountSchema = z.object({
  owner_name: z.string().trim().max(120, 'Owner name is too long'),
  email: z.string().trim().email('Enter a valid email address').max(254),
  mobile: z.string().trim().refine(validMobile, 'Enter a valid 10-digit Indian mobile number'),
})

const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    new_password: z.string().min(8, 'New password must be at least 8 characters').max(128),
    confirm_password: z.string().min(1, 'Re-enter your new password'),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    message: 'New passwords do not match',
    path: ['confirm_password'],
  })
  .refine((values) => values.new_password !== values.current_password, {
    message: 'Choose a new password that is different from your current one',
    path: ['new_password'],
  })

type AccountValues = z.infer<typeof accountSchema>
type PasswordValues = z.infer<typeof passwordSchema>

function SettingsSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Skeleton className="h-36 w-full rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-5">
          <Skeleton className="h-72 w-full rounded-3xl" />
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
    </div>
  )
}

export default function PartnerSettingsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const updatePartner = usePartnerStore((state) => state.updatePartner)
  const clearPartner = usePartnerStore((state) => state.clearPartner)

  const [accountError, setAccountError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [showPasswords, setShowPasswords] = useState(false)
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false)
  const [loggingOutAll, setLoggingOutAll] = useState(false)

  const { data: account, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['partner', 'settings'],
    queryFn: getPartnerSettings,
    staleTime: 30_000,
  })

  const accountForm = useForm<AccountValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: { owner_name: '', email: '', mobile: '' },
  })

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: '', new_password: '', confirm_password: '' },
  })

  const resetAccountForm = accountForm.reset
  useEffect(() => {
    if (account) {
      resetAccountForm({
        owner_name: account.owner_name || '',
        email: account.email || '',
        mobile: account.mobile || '',
      })
    }
  }, [account, resetAccountForm])

  const onSaveAccount = async (values: AccountValues) => {
    setAccountError(null)
    try {
      const updated = await updatePartnerSettings(values)
      updatePartner(updated)
      resetAccountForm({
        owner_name: updated.owner_name || '',
        email: updated.email || '',
        mobile: updated.mobile || '',
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['partner', 'settings'] }),
        queryClient.invalidateQueries({ queryKey: ['partner', 'business'] }),
        queryClient.invalidateQueries({ queryKey: ['partner', 'dashboard'] }),
      ])
      toast.success('Account details updated. Use these details the next time you sign in.')
    } catch (err) {
      const message = (err as Error).message || 'Could not update account details.'
      setAccountError(message)
      toast.error(message)
    }
  }

  const onChangePassword = async (values: PasswordValues) => {
    setPasswordError(null)
    try {
      await changePartnerPassword(values)
      passwordForm.reset()
      toast.success('Password changed. Other devices have been signed out.')
    } catch (err) {
      const message = (err as Error).message || 'Could not change your password.'
      setPasswordError(message)
      toast.error(message)
    }
  }

  const handleLogoutAll = async () => {
    setLoggingOutAll(true)
    try {
      await logoutPartnerAll()
    } catch {
      // Even if the server session already expired, sign this device out locally.
    } finally {
      setLoggingOutAll(false)
      await clearPartnerTokens()
      clearPartner()
      queryClient.clear()
      setConfirmLogoutAll(false)
      toast.success('Signed out from all devices.')
      navigate('/partner/login', { replace: true })
    }
  }

  if (isLoading) return <SettingsSkeleton />

  if (isError || !account) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-serif text-xl font-bold text-foreground">We couldn't load your settings</h2>
        <p className="mt-2 text-sm text-muted-foreground">{(error as Error)?.message || 'Please try again.'}</p>
        <Button className="mt-5" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <section className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <BusinessLogo
            name={account.business_name}
            logoUrl={account.logo_url}
            size="lg"
            className="rounded-2xl shadow-md ring-4 ring-[#FBF8FC]"
            imgClassName="p-2.5"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-serif text-xl font-bold text-foreground sm:text-2xl">
                {account.business_name}
              </h2>
              <VerificationBadge verified={account.verified} status={account.verification_status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {account.owner_name ? `${account.owner_name} · ` : ''}
              {account.business_type_label}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Partner since {formatDate(account.created_at)}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs sm:shrink-0">
          <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Sign-in email</p>
            <p className="mt-0.5 max-w-[180px] truncate font-medium text-foreground">{account.email}</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-[#FBF8FC] px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Mobile</p>
            <p className="mt-0.5 font-medium text-foreground">{account.mobile}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <form
            onSubmit={accountForm.handleSubmit(onSaveAccount)}
            className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
            noValidate
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <User className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">Account details</h3>
                <p className="text-xs text-muted-foreground">
                  Used to sign in to the partner portal and receive account notifications
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Owner / contact name"
                htmlFor="settings-owner-name"
                error={accountForm.formState.errors.owner_name?.message}
                className="sm:col-span-2"
              >
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="settings-owner-name"
                    {...accountForm.register('owner_name')}
                    className={inputClass + ' pl-10'}
                    autoComplete="name"
                    placeholder="Your full name"
                  />
                </div>
              </Field>
              <Field label="Sign-in email" htmlFor="settings-email" required error={accountForm.formState.errors.email?.message}>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="settings-email"
                    {...accountForm.register('email')}
                    type="email"
                    className={inputClass + ' pl-10'}
                    autoComplete="email"
                  />
                </div>
              </Field>
              <Field label="Sign-in mobile" htmlFor="settings-mobile" required error={accountForm.formState.errors.mobile?.message}>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="settings-mobile"
                    {...accountForm.register('mobile')}
                    type="tel"
                    inputMode="numeric"
                    className={inputClass + ' pl-10'}
                    autoComplete="tel"
                  />
                </div>
              </Field>
            </div>

            <p className="mt-4 rounded-2xl border border-border/60 bg-[#FBF8FC] px-3.5 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
              Changing your sign-in email or mobile takes effect immediately. The email and mobile must not belong to
              another partner account.
            </p>

            {accountError ? (
              <div role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {accountError}
              </div>
            ) : null}

            <div className="mt-5 flex justify-end">
              <Button
                type="submit"
                className="h-11 w-full sm:w-auto"
                disabled={accountForm.formState.isSubmitting || !accountForm.formState.isDirty}
              >
                {accountForm.formState.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save account details
              </Button>
            </div>
          </form>

          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
            noValidate
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground">Change password</h3>
                  <p className="text-xs text-muted-foreground">
                    Use at least 8 characters. Other signed-in devices will be signed out.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswords((value) => !value)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
              >
                {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showPasswords ? 'Hide passwords' : 'Show passwords'}
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Current password"
                htmlFor="settings-current-password"
                required
                error={passwordForm.formState.errors.current_password?.message}
                className="sm:col-span-2"
              >
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="settings-current-password"
                    {...passwordForm.register('current_password')}
                    type={showPasswords ? 'text' : 'password'}
                    className={inputClass + ' pl-10'}
                    autoComplete="current-password"
                  />
                </div>
              </Field>
              <Field label="New password" htmlFor="settings-new-password" required error={passwordForm.formState.errors.new_password?.message}>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="settings-new-password"
                    {...passwordForm.register('new_password')}
                    type={showPasswords ? 'text' : 'password'}
                    className={inputClass + ' pl-10'}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                  />
                </div>
              </Field>
              <Field
                label="Confirm new password"
                htmlFor="settings-confirm-password"
                required
                error={passwordForm.formState.errors.confirm_password?.message}
              >
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="settings-confirm-password"
                    {...passwordForm.register('confirm_password')}
                    type={showPasswords ? 'text' : 'password'}
                    className={inputClass + ' pl-10'}
                    autoComplete="new-password"
                    placeholder="Re-enter new password"
                  />
                </div>
              </Field>
            </div>

            {passwordError ? (
              <div role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {passwordError}
              </div>
            ) : null}

            <div className="mt-5 flex justify-end">
              <Button
                type="submit"
                className="h-11 w-full sm:w-auto"
                disabled={passwordForm.formState.isSubmitting}
              >
                {passwordForm.formState.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                Update password
              </Button>
            </div>
          </form>
        </div>

        <aside className="space-y-5">
          <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">Account security</h3>
                <p className="text-xs text-muted-foreground">Keep your partner portal protected</p>
              </div>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Your partner session is separate from member sign-ins on PelliJodi.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Changing your password signs out every other device but keeps this one signed in.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Locked profiles are hidden from discovery and cannot receive new interest requests.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                Contact numbers stay hidden from public discovery unless you explicitly choose to show them.
              </li>
            </ul>
          </section>

          <section className="rounded-3xl border border-destructive/20 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <LogOut className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">Sign out everywhere</h3>
                <p className="text-xs text-muted-foreground">Ends every active partner session</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Use this if you signed in on a shared computer or suspect someone else has access to your account. You
              will need to sign in again on all devices.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 h-11 w-full border-destructive/30 text-destructive hover:border-destructive/50 hover:bg-destructive/5"
              onClick={() => setConfirmLogoutAll(true)}
            >
              <LogOut className="h-4 w-4" /> Sign out from all devices
            </Button>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmLogoutAll}
        onOpenChange={(open) => {
          if (!loggingOutAll) setConfirmLogoutAll(open)
        }}
        title="Sign out from all devices?"
        description="Every active partner portal session, including this one, will be ended immediately. Members and your public business page are not affected."
        confirmLabel="Sign out everywhere"
        onConfirm={handleLogoutAll}
      />
    </div>
  )
}
