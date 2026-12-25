import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastVariant = 'success' | 'error' | 'info'

type ToastInput = {
  title?: string
  description: string
  variant?: ToastVariant
  duration?: number
}

type ToastItem = ToastInput & { id: number; title?: string }

type ToastApi = {
  toast: (input: ToastInput) => number
  success: (description: string, title?: string) => number
  error: (description: string, title?: string) => number
  info: (description: string, title?: string) => number
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}

const styles: Record<ToastVariant, string> = {
  success: 'border-emerald-200 bg-white text-foreground',
  error: 'border-destructive/30 bg-white text-foreground',
  info: 'border-border bg-white text-foreground',
}

const iconWrap: Record<ToastVariant, string> = {
  success: 'bg-emerald-50 text-emerald-600',
  error: 'bg-destructive/10 text-destructive',
  info: 'bg-primary/10 text-primary',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      counter.current += 1
      const id = counter.current
      const item: ToastItem = { ...input, id, variant: input.variant ?? 'info' }
      setToasts((current) => [...current.slice(-3), item])
      const duration = input.duration ?? (item.variant === 'error' ? 6000 : 4000)
      const timer = setTimeout(() => dismiss(id), duration)
      timers.current.set(id, timer)
      return id
    },
    [dismiss]
  )

  const api = useMemo<ToastApi>(
    () => ({
      toast,
      dismiss,
      success: (description, title) => toast({ description, title, variant: 'success' }),
      error: (description, title) => toast({ description, title, variant: 'error' }),
      info: (description, title) => toast({ description, title, variant: 'info' }),
    }),
    [toast, dismiss]
  )

  const titles: Record<ToastVariant, string> = {
    success: 'Success',
    error: 'Something went wrong',
    info: 'Notice',
  }

  const icons: Record<ToastVariant, ReactNode> = {
    success: <CheckCircle2 className="h-5 w-5" />,
    error: <AlertCircle className="h-5 w-5" />,
    info: <Info className="h-5 w-5" />,
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-5 sm:top-5 sm:w-[380px]"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const variant = item.variant ?? 'info'
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                role={variant === 'error' ? 'alert' : 'status'}
                className={cn(
                  'pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-xl shadow-black/10',
                  styles[variant]
                )}
              >
                <span className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', iconWrap[variant])}>
                  {icons[variant]}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm font-semibold text-foreground">{item.title ?? titles[variant]}</p>
                  <p className="mt-0.5 break-words text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
