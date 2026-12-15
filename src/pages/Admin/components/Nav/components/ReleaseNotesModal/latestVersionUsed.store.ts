import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface LatestVersionUsedState {
  version?: string
  setVersion: (version: string) => void
}

export const useLatestVersionUsed = create<LatestVersionUsedState>()(
  persist(
    set => ({
      setVersion: (version: string) => set({ version }),
    }),
    {
      name: 'latest-version-used-store',
      partialize: s => ({ version: s.version }),
    },
  ),
)
