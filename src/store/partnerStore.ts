import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PartnerAccount } from '@/services/api/partner'

type PartnerSessionState = {
  status: 'authenticated' | 'unauthenticated'
  partner: PartnerAccount | null
  setPartner: (partner: PartnerAccount) => void
  updatePartner: (patch: Partial<PartnerAccount>) => void
  clearPartner: () => void
}

export const usePartnerStore = create<PartnerSessionState>()(
  persist(
    (set) => ({
      status: 'unauthenticated',
      partner: null,
      setPartner: (partner) => set({ status: 'authenticated', partner }),
      updatePartner: (patch) =>
        set((state) => ({ partner: state.partner ? { ...state.partner, ...patch } : state.partner })),
      clearPartner: () => set({ status: 'unauthenticated', partner: null }),
    }),
    { name: 'pellijodi-partner-session' }
  )
)
