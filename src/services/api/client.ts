import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from '@/services/storage/tokenStorage'
import { useSessionStore } from '@/store/sessionStore'

const API_URL = import.meta.env.VITE_API_URL || 'https://pelli-jodi-backend.benerjed.workers.dev/api/v1'

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean; _transientRetry?: number }

const TRANSIENT_STATUSES = new Set([502, 503, 504])
const MAX_TRANSIENT_RETRIES = 2

function isTransientFailure(error: AxiosError): boolean {
  const status = error.response?.status
  if (status === undefined) {
    return error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
  }
  return TRANSIENT_STATUSES.has(status)
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined
    const url = original?.url ?? ''
    const method = (original?.method ?? 'get').toLowerCase()

    // Cloudflare Workers can transiently return 502/503/504 (or drop the request entirely, which
    // browsers surface as a network error / CORS failure). Retrying idempotent GETs hides that.
    if (original && method === 'get' && !url.includes('/auth/refresh/') && isTransientFailure(error)) {
      const attempt = (original._transientRetry ?? 0) + 1
      if (attempt <= MAX_TRANSIENT_RETRIES) {
        original._transientRetry = attempt
        await delay(500 * attempt)
        return apiClient(original)
      }
    }

    const canRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !url.includes('/auth/refresh/') &&
      !url.includes('/auth/login/')

    if (canRefresh) {
      original._retry = true
      const refreshToken = await getRefreshToken()
      if (refreshToken) {
        try {
          const res = await apiClient.post('/auth/refresh/', { refresh: refreshToken })
          const tokens = res.data.data as { access: string; refresh: string }
          await saveTokens({ accessToken: tokens.access, refreshToken: tokens.refresh })
          if (original.headers) original.headers.Authorization = `Bearer ${tokens.access}`
          return apiClient(original)
        } catch {
          await clearTokens()
          useSessionStore.getState().clearSession()
        }
      }
    }

    const payload = error.response?.data as { error?: { message?: string } } | undefined
    const status = error.response?.status
    const transientMessage =
      status === undefined || status >= 500
        ? 'The server is temporarily busy. Please try again.'
        : error.message || 'Something went wrong. Please try again.'
    const message = payload?.error?.message || transientMessage
    return Promise.reject(new Error(message))
  }
)
