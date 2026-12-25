import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

type Theme = 'light' | 'dark' | 'system'

interface UIState {
  theme: Theme
  mobileMenuOpen: boolean
  searchDrawerOpen: boolean
  setTheme: (theme: Theme) => void
  toggleMobileMenu: () => void
  setMobileMenuOpen: (open: boolean) => void
  setSearchDrawerOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>()(
  devtools(
    persist(
      (set) => ({
        theme: 'light',
        mobileMenuOpen: false,
        searchDrawerOpen: false,
        setTheme: (theme) => set({ theme }, false, 'setTheme'),
        toggleMobileMenu: () => set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen }), false, 'toggleMobileMenu'),
        setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }, false, 'setMobileMenuOpen'),
        setSearchDrawerOpen: (open) => set({ searchDrawerOpen: open }, false, 'setSearchDrawerOpen'),
      }),
      { name: 'pellijodi-ui' }
    ),
    { name: 'UIStore' }
  )
)

// Selectors for performance (avoid re-renders)
export const useTheme = () => useUIStore((s) => s.theme)
export const useMobileMenuOpen = () => useUIStore((s) => s.mobileMenuOpen)
export const useSearchDrawerOpen = () => useUIStore((s) => s.searchDrawerOpen)
export { useShallow }
