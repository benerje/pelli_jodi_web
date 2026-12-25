import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { usePartnerStore } from '@/store/partnerStore'
import { clearPartnerTokens, hasPartnerAccessToken } from '@/services/storage/partnerTokenStorage'

export function PartnerProtectedRoute() {
  const status = usePartnerStore((s) => s.status)
  const clearPartner = usePartnerStore((s) => s.clearPartner)
  const location = useLocation()
  const hasToken = typeof window !== 'undefined' && hasPartnerAccessToken()

  useEffect(() => {
    if (status === 'authenticated' && !hasToken) {
      clearPartner()
      clearPartnerTokens().catch(() => {})
    }
  }, [status, hasToken, clearPartner])

  if (status !== 'authenticated' || !hasToken) {
    return <Navigate to="/partner/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
