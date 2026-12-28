import axios, { type AxiosError } from 'axios'
import {
  clearPartnerTokens,
  getPartnerAccessToken,
  getPartnerRefreshToken,
  savePartnerTokens,
} from '@/services/storage/partnerTokenStorage'
import { usePartnerStore } from '@/store/partnerStore'
import { PRIMARY_API_URL, type RetryConfig, tryFallbackOrRetry } from './baseUrl'

export class ApiError extends Error {
  code?: string
  status?: number
  details?: Record<string, unknown>

  constructor(message: string, options?: { code?: string; status?: number; details?: Record<string, unknown> }) {
    super(message)
    this.name = 'ApiError'
    this.code = options?.code
    this.status = options?.status
    this.details = options?.details
  }
}

type ApiErrorBody = {
  error?: { code?: string; message?: string; details?: Record<string, unknown> }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (axios.isAxiosError(error)) {
    const response = error.response
    const body = response?.data as ApiErrorBody | undefined
    const detail = body?.error
    const fallback =
      response?.status === undefined || response.status >= 500
        ? 'The server is temporarily busy. Please try again.'
        : error.message || 'Something went wrong. Please try again.'
    return new ApiError(detail?.message || fallback, {
      code: detail?.code,
      status: response?.status,
      details: detail?.details,
    })
  }
  if (error instanceof Error) return new ApiError(error.message)
  return new ApiError('Something went wrong. Please try again.')
}

export const partnerClient = axios.create({
  baseURL: PRIMARY_API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

partnerClient.interceptors.request.use(async (config) => {
  const token = await getPartnerAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const NO_REFRESH_PATHS = [
  '/partner/auth/refresh/',
  '/partner/auth/login/',
  '/partner/auth/register/',
  '/partner/auth/forgot-password/',
  '/partner/auth/reset-password/',
]

async function clearPartnerSession() {
  await clearPartnerTokens()
  usePartnerStore.getState().clearPartner()
}

partnerClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined
    const url = original?.url ?? ''
    const status = error.response?.status
    const isAuthEntry = NO_REFRESH_PATHS.some((path) => url.includes(path))

    const retried = await tryFallbackOrRetry(partnerClient, original, error)
    if (retried) return retried

    if (status === 401 && !isAuthEntry) {
      const refreshToken = await getPartnerRefreshToken()
      if (original && !original._retry && refreshToken) {
        original._retry = true
        try {
          const res = await partnerClient.post('/partner/auth/refresh/', { refresh: refreshToken })
          const tokens = res.data.data as { access: string; refresh: string }
          await savePartnerTokens({ access: tokens.access, refresh: tokens.refresh })
          if (original.headers) original.headers.Authorization = `Bearer ${tokens.access}`
          return partnerClient(original)
        } catch {
          await clearPartnerSession()
        }
      } else {
        await clearPartnerSession()
      }
    }

    throw toApiError(error)
  }
)
