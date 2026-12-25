import { Navigate, Outlet } from 'react-router-dom'
import { useSessionStore } from '@/store/sessionStore'

export function ProtectedRoute() {
  const status = useSessionStore((s) => s.status)
  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}
