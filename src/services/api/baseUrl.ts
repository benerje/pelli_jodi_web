import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'

export const PRIMARY_API_URL =
  import.meta.env.VITE_API_URL || 'https://pellijodi-api.onrender.com/api/v1'

export const FALLBACK_API_URL =
  import.meta.env.VITE_FALLBACK_API_URL || 'https://pelli-jodi-backend.benerjed.workers.dev/api/v1'

export type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
  _transientRetry?: number
  _fallbackTried?: boolean
}

const TRANSIENT_STATUSES = new Set([502, 503, 504])
const MAX_TRANSIENT_RETRIES = 2

export function isTransientFailure(error: AxiosError): boolean {
  const status = error.response?.status
  if (status === undefined) {
    return error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
  }
  return TRANSIENT_STATUSES.has(status)
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Fall back to the secondary backend when the primary backend is unavailable,
 * and retry transient 502/503/504 or network errors on idempotent GETs.
 */
export async function tryFallbackOrRetry(
  client: AxiosInstance,
  original: RetryConfig | undefined,
  error: AxiosError
) {
  if (!original || !isTransientFailure(error)) return null

  const url = original.url ?? ''
  if (!original._fallbackTried && FALLBACK_API_URL !== (original.baseURL || PRIMARY_API_URL)) {
    original._fallbackTried = true
    original.baseURL = FALLBACK_API_URL
    return client(original)
  }

  const method = (original.method ?? 'get').toLowerCase()
  if (method === 'get' && !url.includes('/auth/refresh/')) {
    const attempt = (original._transientRetry ?? 0) + 1
    if (attempt <= MAX_TRANSIENT_RETRIES) {
      original._transientRetry = attempt
      await delay(500 * attempt)
      return client(original)
    }
  }

  return null
}
