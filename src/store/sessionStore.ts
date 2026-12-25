import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SessionState {
  status: 'loading' | 'authenticated' | 'unauthenticated'
  userId: string | null
  profileId: string | null
  profileComplete: boolean
  setSession: (s: { userId: string; profileId: string | null; profileComplete: boolean }) => void
  clearSession: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      status: 'unauthenticated',
      userId: null,
      profileId: null,
      profileComplete: false,
      setSession: ({ userId, profileId, profileComplete }) =>
        set({ status: 'authenticated', userId, profileId, profileComplete }),
      clearSession: () =>
        set({ status: 'unauthenticated', userId: null, profileId: null, profileComplete: false }),
    }),
    { name: 'pellijodi-session' }
  )
)
