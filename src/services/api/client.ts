import axios, { type AxiosError } from 'axios'
import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from '@/services/storage/tokenStorage'
import { useSessionStore } from '@/store/sessionStore'
import { PRIMARY_API_URL, type RetryConfig, tryFallbackOrRetry } from './baseUrl'

export const apiClient = axios.create({
  baseURL: PRIMARY_API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined
    const url = original?.url ?? ''

    const retried = await tryFallbackOrRetry(apiClient, original, error)
    if (retried) return retried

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
