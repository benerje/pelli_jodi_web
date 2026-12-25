const ACCESS_KEY = 'pellijodi_partner_access_token'
const REFRESH_KEY = 'pellijodi_partner_refresh_token'

export async function getPartnerAccessToken(): Promise<string | null> {
  return localStorage.getItem(ACCESS_KEY)
}
export async function getPartnerRefreshToken(): Promise<string | null> {
  return localStorage.getItem(REFRESH_KEY)
}
export async function savePartnerTokens(tokens: { access: string; refresh: string }): Promise<void> {
  localStorage.setItem(ACCESS_KEY, tokens.access)
  localStorage.setItem(REFRESH_KEY, tokens.refresh)
}
export async function clearPartnerTokens(): Promise<void> {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}
export function hasPartnerAccessToken(): boolean {
  return Boolean(localStorage.getItem(ACCESS_KEY))
}
