import { apiClient } from './client'
import { saveTokens, clearTokens, getRefreshToken } from '@/services/storage/tokenStorage'

export type AuthUser = { id: string; mobile_number: string | null; email: string | null; role?: string; is_staff?: boolean }

export type AuthResult = {
  userId: string
  profileComplete: boolean
  profileId: string | null
  role: string | null
  user: AuthUser
}

export async function login(identifier: string, password: string): Promise<AuthResult> {
  const res = await apiClient.post('/auth/login/', { identifier, password })
  const data = res.data.data
  await saveTokens({ accessToken: data.access, refreshToken: data.refresh })
  return {
    userId: data.user.id,
    profileComplete: data.profile?.status === 'active',
    profileId: data.profile?.id ?? null,
    role: data.user?.role ?? null,
    user: data.user,
  }
}

export async function googleLogin(input: { idToken?: string; accessToken?: string }): Promise<AuthResult> {
  const res = await apiClient.post('/auth/google/', {
    id_token: input.idToken,
    access_token: input.accessToken,
  })
  const data = res.data.data
  await saveTokens({ accessToken: data.access, refreshToken: data.refresh })
  return {
    userId: data.user.id,
    profileComplete: data.profile?.status === 'active',
    profileId: data.profile?.id ?? null,
    role: data.user?.role ?? null,
    user: data.user,
  }
}

export async function register(input: { fullName: string; email: string; mobileNumber?: string; password: string }): Promise<AuthResult> {
  const res = await apiClient.post('/auth/register/', {
    full_name: input.fullName,
    email: input.email,
    mobile_number: input.mobileNumber || undefined,
    password: input.password,
  })
  const data = res.data.data
  await saveTokens({ accessToken: data.access, refreshToken: data.refresh })
  return {
    userId: data.user.id,
    profileComplete: data.profile?.status === 'active',
    profileId: data.profile?.id ?? null,
    role: data.user?.role ?? null,
    user: data.user,
  }
}

export async function forgotPassword(identifier: string): Promise<{ message: string; expiresIn: number; resendIn: number }> {
  const res = await apiClient.post('/auth/forgot-password/', { identifier })
  return {
    message: res.data.data.message,
    expiresIn: res.data.data.expires_in,
    resendIn: res.data.data.resend_in,
  }
}

export async function resetPassword(identifier: string, code: string, newPassword: string): Promise<void> {
  await apiClient.post('/auth/reset-password/', { identifier, code, new_password: newPassword })
}

export async function logout(): Promise<void> {
  const refreshToken = await getRefreshToken()
  if (refreshToken) {
    // Fire-and-forget: don't block UI on server logout
    apiClient.post('/auth/logout/', { refresh: refreshToken }).catch(() => {})
  }
  await clearTokens()
}

export async function fetchMe() {
  const res = await apiClient.get('/auth/me/')
  return res.data.data
}
