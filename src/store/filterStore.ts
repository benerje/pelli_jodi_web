import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface FilterState {
  ageMin: number
  ageMax: number
  heightMin: number
  heightMax: number
  location: string
  education: string
  occupation: string
  community: string
  religion: string
  maritalStatus: string
  setFilter: <K extends keyof Omit<FilterState, 'setFilter' | 'reset'>> (key: K, value: FilterState[K]) => void
  reset: () => void
}

const initialState = {
  ageMin: 18,
  ageMax: 45,
  heightMin: 140,
  heightMax: 200,
  location: '',
  education: '',
  occupation: '',
  community: '',
  religion: '',
  maritalStatus: '',
}

export const useFilterStore = create<FilterState>()(
  devtools(
    (set) => ({
      ...initialState,
      setFilter: (key, value) => set({ [key]: value }, false, `setFilter:${key}`),
      reset: () => set(initialState, false, 'reset'),
    }),
    { name: 'FilterStore' }
  )
)
