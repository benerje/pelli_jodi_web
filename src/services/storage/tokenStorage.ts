const ACCESS_KEY = 'pellijodi_access_token'
const REFRESH_KEY = 'pellijodi_refresh_token'

export async function getAccessToken(): Promise<string | null> {
  return localStorage.getItem(ACCESS_KEY)
}
export async function getRefreshToken(): Promise<string | null> {
  return localStorage.getItem(REFRESH_KEY)
}
export async function saveTokens(tokens: { accessToken: string; refreshToken: string }): Promise<void> {
  localStorage.setItem(ACCESS_KEY, tokens.accessToken)
  localStorage.setItem(REFRESH_KEY, tokens.refreshToken)
}
export async function clearTokens(): Promise<void> {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}
