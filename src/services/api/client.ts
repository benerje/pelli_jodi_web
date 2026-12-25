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

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean }

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined
    const url = original?.url ?? ''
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
    const message = payload?.error?.message || error.message || 'Something went wrong. Please try again.'
    return Promise.reject(new Error(message))
  }
)
