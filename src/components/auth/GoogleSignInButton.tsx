import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { googleLogin } from '@/services/api/auth'
import { useSessionStore } from '@/store/sessionStore'

type GoogleTokenResponse = {
  access_token?: string
  error?: string
  error_description?: string
}

type GoogleTokenClient = {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string
            scope: string
            callback: (response: GoogleTokenResponse) => void
            error_callback?: (error: { type?: string; message?: string }) => void
          }) => GoogleTokenClient
        }
      }
    }
  }
}

const GOOGLE_GSI_SRC = 'https://accounts.google.com/gsi/client'

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_GSI_SRC}"]`)
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In.')), {
        once: true,
      })
    })
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = GOOGLE_GSI_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Sign-In.'))
    document.head.appendChild(script)
  })
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

const DEFAULT_GOOGLE_CLIENT_ID =
  '806152714439-hhpopl766vvvu6h2mfr1m35ohss4tkm7.apps.googleusercontent.com'

export function GoogleSignInButton({
  label = 'Continue with Google',
  onError,
}: {
  label?: string
  onError?: (message: string | null) => void
}) {
  const navigate = useNavigate()
  const setSession = useSessionStore((s) => s.setSession)
  const [loading, setLoading] = useState(false)
  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim()

  useEffect(() => {
    if (clientId) {
      loadGoogleScript().catch(() => {})
    }
  }, [clientId])

  const handleClick = async () => {
    onError?.(null)
    if (!clientId) {
      onError?.('Google Sign-In is not configured yet (missing VITE_GOOGLE_CLIENT_ID).')
      return
    }
    setLoading(true)
    try {
      await loadGoogleScript()
      const oauth2 = window.google?.accounts?.oauth2
      if (!oauth2) {
        throw new Error('Google Sign-In could not initialize.')
      }
      const tokenClient = oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (response) => {
          if (response.error || !response.access_token) {
            setLoading(false)
            onError?.(response.error_description || 'Google Sign-In was cancelled.')
            return
          }
          try {
            const result = await googleLogin({ accessToken: response.access_token })
            setSession({
              userId: result.userId,
              profileId: result.profileId,
              profileComplete: result.profileComplete,
              role: result.role,
            })
            navigate('/dashboard')
          } catch (err) {
            onError?.((err as Error).message)
          } finally {
            setLoading(false)
          }
        },
        error_callback: () => {
          setLoading(false)
          onError?.('Google Sign-In popup was closed or blocked.')
        },
      })
      tokenClient.requestAccessToken({ prompt: 'select_account' })
    } catch (err) {
      setLoading(false)
      onError?.((err as Error).message)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-white px-5 text-sm font-medium text-foreground shadow-sm transition hover:bg-background disabled:opacity-60"
    >
      {loading ? <Loader2 className="h-4.5 w-4.5 animate-spin text-primary" /> : <GoogleMark />}
      <span>{label}</span>
    </button>
  )
}
