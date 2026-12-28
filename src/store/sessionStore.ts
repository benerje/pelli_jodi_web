import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SessionState {
  status: 'loading' | 'authenticated' | 'unauthenticated'
  userId: string | null
  profileId: string | null
  profileComplete: boolean
  role: string | null
  setSession: (s: { userId: string; profileId: string | null; profileComplete: boolean; role?: string | null }) => void
  setRole: (role: string | null) => void
  clearSession: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      status: 'unauthenticated',
      userId: null,
      profileId: null,
      profileComplete: false,
      role: null,
      setSession: ({ userId, profileId, profileComplete, role = null }) =>
        set({ status: 'authenticated', userId, profileId, profileComplete, role }),
      setRole: (role) => set({ role }),
      clearSession: () =>
        set({ status: 'unauthenticated', userId: null, profileId: null, profileComplete: false, role: null }),
    }),
    { name: 'pellijodi-session' }
  )
)
